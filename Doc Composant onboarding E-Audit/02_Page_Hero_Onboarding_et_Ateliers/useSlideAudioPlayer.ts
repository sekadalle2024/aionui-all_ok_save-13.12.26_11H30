import { useCallback, useEffect, useRef, useState } from 'react';
import { useGeminiLive } from '../contexts/GeminiLiveContext';
import { registerSlideAudioElement, unregisterSlideAudioElement } from '../utils/audioTap';

export interface SlideAudioTrack {
  id: string;
  title: string;
  audioUrl: string;
  speechText: string;
  targetDurationSec: number;
}

interface UseSlideAudioPlayerOptions {
  track: SlideAudioTrack | null;
  enabled: boolean;
  autoAdvance: boolean;
  onEnded?: () => void;
}

export interface SlideAudioPlayerState {
  isPlaying: boolean;
  isPaused: boolean;
  isMuted: boolean;
  autoplayBlocked: boolean;
  currentTime: number;
  duration: number;
  progressPercent: number;
  sourceMode: 'wav' | 'speech' | 'idle';
  togglePlayPause: () => void;
  restart: () => void;
  toggleMute: () => void;
  seekPercent: (percent: number) => void;
}

const wavAvailabilityCache = new Map<string, boolean>();

function estimateSpeechDurationSec(text: string, fallbackSec: number): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words === 0) return fallbackSec;
  return Math.max(8, Math.round(words / 2.5));
}

export function useSlideAudioPlayer({
  track,
  enabled,
  autoAdvance,
  onEnded,
}: UseSlideAudioPlayerOptions): SlideAudioPlayerState {
  const { liveEnabled } = useGeminiLive();
  const effectiveEnabled = enabled && !liveEnabled;
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(track?.targetDurationSec ?? 30);
  const [sourceMode, setSourceMode] = useState<'wav' | 'speech' | 'idle'>('idle');

  // Conserve un unique élément HTMLAudioElement par lecteur pour préserver
  // l'autorisation de lecture navigateur d'une slide à la suivante.
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const speechStartMsRef = useRef<number>(0);
  const speechAccumulatedSecRef = useRef<number>(0);
  const isMutedRef = useRef(isMuted);
  const autoAdvanceRef = useRef(autoAdvance);
  const onEndedRef = useRef(onEnded);
  const activeRunIdRef = useRef(0);

  isMutedRef.current = isMuted;
  autoAdvanceRef.current = autoAdvance;
  onEndedRef.current = onEnded;

  const getOrCreateAudioEl = useCallback(() => {
    if (!audioElRef.current && typeof Audio !== 'undefined') {
      audioElRef.current = new Audio();
      audioElRef.current.preload = 'auto';
      audioElRef.current.crossOrigin = 'anonymous';
      registerSlideAudioElement(audioElRef.current);
    }
    return audioElRef.current;
  }, []);

  const stopAllPlayback = useCallback(() => {
    activeRunIdRef.current++;

    if (audioElRef.current) {
      audioElRef.current.onended = null;
      audioElRef.current.ontimeupdate = null;
      audioElRef.current.onloadedmetadata = null;
      audioElRef.current.onerror = null;
      audioElRef.current.pause();
    }

    if (speechTimerRef.current !== null) {
      window.clearInterval(speechTimerRef.current);
      speechTimerRef.current = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech cancel errors
      }
    }

    speechAccumulatedSecRef.current = 0;
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentTime(0);
  }, []);

  const startSpeechFallback = useCallback(
    (activeTrack: SlideAudioTrack, runId: number, userInitiated: boolean) => {
      const estDuration = estimateSpeechDurationSec(
        activeTrack.speechText,
        activeTrack.targetDurationSec
      );
      setSourceMode('speech');
      setDuration(estDuration);
      setCurrentTime(0);
      speechAccumulatedSecRef.current = 0;

      const hasSpeechApi =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined';

      const finishSpeech = () => {
        if (activeRunIdRef.current !== runId) return;
        if (speechTimerRef.current !== null) {
          window.clearInterval(speechTimerRef.current);
          speechTimerRef.current = null;
        }
        setCurrentTime(estDuration);
        setIsPlaying(false);
        setIsPaused(false);
        if (autoAdvanceRef.current) {
          onEndedRef.current?.();
        }
      };

      const startTimer = () => {
        speechStartMsRef.current = Date.now();
        if (speechTimerRef.current !== null) {
          window.clearInterval(speechTimerRef.current);
        }
        speechTimerRef.current = window.setInterval(() => {
          if (activeRunIdRef.current !== runId) return;
          const elapsed =
            speechAccumulatedSecRef.current + (Date.now() - speechStartMsRef.current) / 1000;
          setCurrentTime(Math.min(estDuration, elapsed));
          if (!hasSpeechApi && elapsed >= estDuration) {
            finishSpeech();
          }
        }, 150);
      };

      if (!hasSpeechApi) {
        if (!userInitiated) {
          setAutoplayBlocked(true);
          setIsPlaying(false);
          return;
        }
        setAutoplayBlocked(false);
        setIsPlaying(true);
        setIsPaused(false);
        startTimer();
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(activeTrack.speechText);
        utterance.lang = 'fr-FR';
        utterance.rate = 1.02;
        utterance.volume = isMutedRef.current ? 0 : 1;

        const voices = window.speechSynthesis.getVoices();
        const frVoice =
          voices.find((v) => v.lang.toLowerCase().startsWith('fr') && v.localService) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
        if (frVoice) {
          utterance.voice = frVoice;
        }

        let started = false;
        utterance.onstart = () => {
          if (activeRunIdRef.current !== runId) return;
          started = true;
          setAutoplayBlocked(false);
          setIsPlaying(true);
          setIsPaused(false);
          startTimer();
        };

        utterance.onend = () => {
          finishSpeech();
        };

        utterance.onerror = (evt) => {
          if (activeRunIdRef.current !== runId) return;
          if (evt.error === 'not-allowed' && !userInitiated) {
            setAutoplayBlocked(true);
            setIsPlaying(false);
            if (speechTimerRef.current !== null) {
              window.clearInterval(speechTimerRef.current);
              speechTimerRef.current = null;
            }
          } else {
            setAutoplayBlocked(false);
            setIsPlaying(true);
            startTimer();
          }
        };

        window.speechSynthesis.speak(utterance);

        window.setTimeout(() => {
          if (activeRunIdRef.current !== runId) return;
          const isBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
          if (!started && !isBusy && !userInitiated) {
            window.speechSynthesis.cancel();
            setAutoplayBlocked(true);
            setIsPlaying(false);
          } else if (!started && userInitiated) {
            started = true;
            setAutoplayBlocked(false);
            setIsPlaying(true);
            startTimer();
          }
        }, 650);
      } catch {
        if (userInitiated) {
          setAutoplayBlocked(false);
          setIsPlaying(true);
          startTimer();
        } else {
          setAutoplayBlocked(true);
          setIsPlaying(false);
        }
      }
    },
    []
  );

  const startTrack = useCallback(
    (activeTrack: SlideAudioTrack, userInitiated: boolean) => {
      stopAllPlayback();
      const runId = activeRunIdRef.current;
      const fallbackDur = estimateSpeechDurationSec(
        activeTrack.speechText,
        activeTrack.targetDurationSec
      );
      setDuration(fallbackDur);

      const cachedStatus = wavAvailabilityCache.get(activeTrack.audioUrl);
      const audio = cachedStatus === false ? null : getOrCreateAudioEl();

      if (audio) {
        setSourceMode('wav');
        audio.muted = isMutedRef.current;

        audio.onloadedmetadata = () => {
          if (activeRunIdRef.current !== runId) return;
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            wavAvailabilityCache.set(activeTrack.audioUrl, true);
            setDuration(audio.duration);
          }
        };

        audio.ontimeupdate = () => {
          if (activeRunIdRef.current !== runId) return;
          setCurrentTime(audio.currentTime);
        };

        audio.onended = () => {
          if (activeRunIdRef.current !== runId) return;
          setIsPlaying(false);
          setIsPaused(false);
          setCurrentTime(audio.duration || fallbackDur);
          if (autoAdvanceRef.current) {
            onEndedRef.current?.();
          }
        };

        audio.onerror = () => {
          if (activeRunIdRef.current !== runId) return;
          wavAvailabilityCache.set(activeTrack.audioUrl, false);
          startSpeechFallback(activeTrack, runId, userInitiated);
        };

        audio.src = activeTrack.audioUrl;
        audio.currentTime = 0;

        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              if (activeRunIdRef.current !== runId) return;
              wavAvailabilityCache.set(activeTrack.audioUrl, true);
              setAutoplayBlocked(false);
              setIsPlaying(true);
              setIsPaused(false);
            })
            .catch((err) => {
              if (activeRunIdRef.current !== runId) return;
              const name = err instanceof DOMException ? err.name : '';
              if (name === 'NotSupportedError') {
                wavAvailabilityCache.set(activeTrack.audioUrl, false);
                startSpeechFallback(activeTrack, runId, userInitiated);
                return;
              }
              if (name === 'NotAllowedError') {
                setAutoplayBlocked(true);
                setIsPlaying(false);
                setIsPaused(false);
                return;
              }
              // AbortError lors d'un changement rapide de piste : ne bascule pas vers la voix navigateur
              if (name === 'AbortError') {
                return;
              }
              setAutoplayBlocked(true);
              setIsPlaying(false);
              setIsPaused(false);
            });
        }
      } else {
        startSpeechFallback(activeTrack, runId, userInitiated);
      }
    },
    [getOrCreateAudioEl, startSpeechFallback, stopAllPlayback]
  );

  useEffect(() => {
    if (!effectiveEnabled || !track) {
      stopAllPlayback();
      setSourceMode('idle');
      setAutoplayBlocked(false);
      return;
    }

    startTrack(track, false);
    return () => {
      stopAllPlayback();
    };
  }, [effectiveEnabled, track?.id, track?.audioUrl, startTrack, stopAllPlayback]);

  useEffect(() => {
    return () => {
      if (audioElRef.current) {
        unregisterSlideAudioElement(audioElRef.current);
        audioElRef.current.pause();
        audioElRef.current.src = '';
        audioElRef.current = null;
      }
    };
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!effectiveEnabled || !track) return;

    if (autoplayBlocked || (!isPlaying && !isPaused)) {
      startTrack(track, true);
      return;
    }

    if (sourceMode === 'wav' && audioElRef.current) {
      if (isPlaying) {
        audioElRef.current.pause();
        setIsPlaying(false);
        setIsPaused(true);
      } else {
        audioElRef.current
          .play()
          .then(() => {
            setAutoplayBlocked(false);
            setIsPlaying(true);
            setIsPaused(false);
          })
          .catch(() => {
            setAutoplayBlocked(true);
          });
      }
      return;
    }

    if (sourceMode === 'speech') {
      if (isPlaying) {
        speechAccumulatedSecRef.current += (Date.now() - speechStartMsRef.current) / 1000;
        if (speechTimerRef.current !== null) {
          window.clearInterval(speechTimerRef.current);
          speechTimerRef.current = null;
        }
        if ('speechSynthesis' in window) {
          try {
            window.speechSynthesis.pause();
          } catch {
            // Ignore
          }
        }
        setIsPlaying(false);
        setIsPaused(true);
      } else if (isPaused) {
        if ('speechSynthesis' in window && window.speechSynthesis.paused) {
          try {
            window.speechSynthesis.resume();
          } catch {
            // Ignore
          }
        }
        speechStartMsRef.current = Date.now();
        const runId = activeRunIdRef.current;
        const estDur = duration;
        speechTimerRef.current = window.setInterval(() => {
          if (activeRunIdRef.current !== runId) return;
          const elapsed =
            speechAccumulatedSecRef.current + (Date.now() - speechStartMsRef.current) / 1000;
          setCurrentTime(Math.min(estDur, elapsed));
        }, 150);
        setIsPlaying(true);
        setIsPaused(false);
      }
    }
  }, [autoplayBlocked, duration, effectiveEnabled, isPaused, isPlaying, sourceMode, startTrack, track]);

  const restart = useCallback(() => {
    if (!effectiveEnabled || !track) return;
    startTrack(track, true);
  }, [effectiveEnabled, startTrack, track]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (audioElRef.current) {
        audioElRef.current.muted = next;
      }
      if (next && sourceMode === 'speech' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      return next;
    });
  }, [sourceMode]);

  const seekPercent = useCallback(
    (percent: number) => {
      const clamped = Math.max(0, Math.min(100, percent));
      if (sourceMode === 'wav' && audioElRef.current && duration > 0) {
        const targetTime = (clamped / 100) * duration;
        audioElRef.current.currentTime = targetTime;
        setCurrentTime(targetTime);
      }
    },
    [duration, sourceMode]
  );

  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return {
    isPlaying,
    isPaused,
    isMuted,
    autoplayBlocked,
    currentTime,
    duration,
    progressPercent,
    sourceMode,
    togglePlayPause,
    restart,
    toggleMute,
    seekPercent,
  };
}
