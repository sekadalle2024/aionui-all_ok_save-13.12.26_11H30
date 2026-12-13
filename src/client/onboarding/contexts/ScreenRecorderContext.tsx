import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import RecordRTC from 'recordrtc';
import { domToCanvas } from 'modern-screenshot';
import {
  connectAudioElementToDestination,
  getRegisteredAudioElements,
  subscribeToAudioElements,
} from '../utils/audioTap';
import {
  buildVideoMetadata,
  clearAllRecordedVideos,
  deleteRecordedVideo,
  listRecordedVideos,
  RecordedVideoItem,
  RecordingCaptureMode,
  saveRecordedVideo,
} from '../utils/videoStorage';

export type RecorderStatus = 'idle' | 'recording' | 'paused' | 'saving';

export interface RecordingTargetMeta {
  section: string;
  linkedName: string;
}

export type SwitchKey =
  | 'elearning'
  | 'autoSlide'
  | 'fullscreenAuto'
  | 'fullscreenManual'
  | 'screenRecorder'
  | 'geminiLive';

export interface SwitchConfig {
  defaultEnabled: boolean;
  visible: boolean;
}

export type SwitchSettingsMap = Record<SwitchKey, SwitchConfig>;

export const DEFAULT_SWITCH_SETTINGS: SwitchSettingsMap = {
  elearning: { defaultEnabled: false, visible: true },
  autoSlide: { defaultEnabled: false, visible: true },
  fullscreenAuto: { defaultEnabled: false, visible: true },
  fullscreenManual: { defaultEnabled: false, visible: true },
  screenRecorder: { defaultEnabled: false, visible: true },
  geminiLive: { defaultEnabled: false, visible: true },
};

const SWITCH_SETTINGS_STORAGE_KEY = 'eaudit_onb_switch_settings_v3';

function loadSwitchSettings(): SwitchSettingsMap {
  try {
    const raw = window.localStorage.getItem(SWITCH_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SWITCH_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SwitchSettingsMap>;
    const merged: SwitchSettingsMap = { ...DEFAULT_SWITCH_SETTINGS };
    (Object.keys(DEFAULT_SWITCH_SETTINGS) as SwitchKey[]).forEach((key) => {
      const item = parsed?.[key];
      if (item && typeof item === 'object') {
        merged[key] = {
          defaultEnabled:
            typeof item.defaultEnabled === 'boolean'
              ? item.defaultEnabled
              : DEFAULT_SWITCH_SETTINGS[key].defaultEnabled,
          visible:
            typeof item.visible === 'boolean'
              ? item.visible
              : DEFAULT_SWITCH_SETTINGS[key].visible,
        };
      }
    });
    return merged;
  } catch {
    return DEFAULT_SWITCH_SETTINGS;
  }
}

interface ScreenRecorderContextValue {
  recorderEnabled: boolean;
  setRecorderEnabled: (enabled: boolean) => void;
  toggleRecorderEnabled: () => void;

  fullscreenAuto: boolean;
  setFullscreenAuto: (auto: boolean) => void;
  toggleFullscreenAuto: () => void;

  isFullscreen: boolean;
  setIsFullscreen: (fs: boolean) => void;
  toggleFullscreenManual: () => void;
  applyAutoFullscreenForView: () => void;
  registerFullscreenHost: (el: HTMLElement | null) => void;
  registerCaptureTarget: (el: HTMLElement | null) => void;

  switchSettings: SwitchSettingsMap;
  settingsModalOpen: boolean;
  setSettingsModalOpen: (open: boolean) => void;
  updateSwitchSetting: (key: SwitchKey, patch: Partial<SwitchConfig>) => void;
  setAllSwitchSettings: (next: SwitchSettingsMap) => void;
  resetSwitchSettings: () => void;

  status: RecorderStatus;
  captureMode: RecordingCaptureMode;
  elapsedSec: number;
  currentMeta: RecordingTargetMeta;
  recorderNotice: string | null;
  clearNotice: () => void;

  videos: RecordedVideoItem[];
  libraryOpen: boolean;
  setLibraryOpen: (open: boolean) => void;
  lastSavedVideo: RecordedVideoItem | null;

  updateRecordingContext: (section: string, linkedName: string) => void;
  startStudioRecording: (customMeta?: RecordingTargetMeta) => Promise<void>;
  startDisplayRecording: (customMeta?: RecordingTargetMeta) => Promise<void>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopAndSaveRecording: (customMeta?: RecordingTargetMeta) => Promise<RecordedVideoItem | null>;
  deleteVideo: (id: string) => Promise<void>;
  clearLibrary: () => Promise<void>;
}

const ScreenRecorderContext = createContext<ScreenRecorderContextValue | null>(null);

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return 'video/webm';
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4',
    'video/webm',
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // Ignore probe error
    }
  }
  return 'video/webm';
}

export function ScreenRecorderProvider({ children }: { children: ReactNode }) {
  const [switchSettings, setSwitchSettings] = useState<SwitchSettingsMap>(() => loadSwitchSettings());
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // Activés par défaut selon la demande utilisateur & les réglages sauvegardés
  const [recorderEnabled, setRecorderEnabledState] = useState(
    () => loadSwitchSettings().screenRecorder.defaultEnabled
  );
  const [fullscreenAuto, setFullscreenAutoState] = useState(
    () => loadSwitchSettings().fullscreenAuto.defaultEnabled
  );
  const [isFullscreen, setIsFullscreenState] = useState(() => {
    const initial = loadSwitchSettings();
    return initial.fullscreenAuto.defaultEnabled || initial.fullscreenManual.defaultEnabled;
  });

  const [status, setStatus] = useState<RecorderStatus>('idle');
  const [captureMode, setCaptureMode] = useState<RecordingCaptureMode>('studio');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [currentMeta, setCurrentMeta] = useState<RecordingTargetMeta>({
    section: 'Page Hero',
    linkedName: 'E-audit Pro',
  });
  const [recorderNotice, setRecorderNotice] = useState<string | null>(null);
  const [videos, setVideos] = useState<RecordedVideoItem[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [lastSavedVideo, setLastSavedVideo] = useState<RecordedVideoItem | null>(null);

  const recorderRef = useRef<RecordRTC | null>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  const displayStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const studioCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const studioSnapshotRef = useRef<HTMLCanvasElement | null>(null);
  const studioDrawTimerRef = useRef<number | null>(null);
  const studioSnapRunningRef = useRef(false);
  const studioLoopActiveRef = useRef(false);
  const timerIntervalRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const statusRef = useRef<RecorderStatus>('idle');
  const captureModeRef = useRef<RecordingCaptureMode>('studio');
  const recordingMetaRef = useRef<RecordingTargetMeta>({
    section: 'Page Hero',
    linkedName: 'E-audit Pro',
  });
  const currentMetaRef = useRef<RecordingTargetMeta>(currentMeta);
  const recorderEnabledRef = useRef(recorderEnabled);
  const fullscreenHostRef = useRef<HTMLElement | null>(null);
  const captureTargetRef = useRef<HTMLElement | null>(null);
  const nativeFsActiveRef = useRef(false);
  const autoStartAttemptedRef = useRef(false);
  const isStoppingRef = useRef(false);
  const isFullscreenRef = useRef(isFullscreen);

  statusRef.current = status;
  captureModeRef.current = captureMode;
  currentMetaRef.current = currentMeta;
  recorderEnabledRef.current = recorderEnabled;
  isFullscreenRef.current = isFullscreen;

  // Charger les vidéos déjà enregistrées depuis IndexedDB
  useEffect(() => {
    listRecordedVideos()
      .then((items) => setVideos(items))
      .catch(() => {
        // Ignore IndexedDB load failure
      });
  }, []);

  // Débloquer Web Audio dès la première interaction utilisateur
  useEffect(() => {
    const unlockAudio = () => {
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      if (audioCtxRef.current && audioDestRef.current) {
        getRegisteredAudioElements().forEach((el) => {
          if (audioCtxRef.current && audioDestRef.current) {
            connectAudioElementToDestination(el, audioCtxRef.current, audioDestRef.current);
          }
        });
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  // Brancher tout nouvel élément <audio> sur la destination du recorder
  useEffect(() => {
    return subscribeToAudioElements((el) => {
      if (audioCtxRef.current && audioDestRef.current) {
        connectAudioElementToDestination(el, audioCtxRef.current, audioDestRef.current);
      }
    });
  }, []);

  // Synchroniser l'état natif fullscreenchange (Escape ou F11/bouton natif)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onFsChange = () => {
      const hasNative = Boolean(
        document.fullscreenElement ||
          (document as unknown as { webkitFullscreenElement?: Element | null }).webkitFullscreenElement
      );
      if (hasNative) {
        nativeFsActiveRef.current = true;
        isFullscreenRef.current = true;
        setIsFullscreenState(true);
      } else if (nativeFsActiveRef.current) {
        nativeFsActiveRef.current = false;
        isFullscreenRef.current = false;
        setIsFullscreenState(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  const ensureAudioDestinationStream = useCallback((extraDisplayStream?: MediaStream) => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!audioDestRef.current) {
      audioDestRef.current = ctx.createMediaStreamDestination();
      // Maintenir un signal audio continu silencieux pour garantir un flux YouTube valide même entre deux slides
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.value = 0.00001;
      osc.connect(gain);
      gain.connect(audioDestRef.current);
      osc.start();
    }
    const dest = audioDestRef.current;

    getRegisteredAudioElements().forEach((el) => {
      connectAudioElementToDestination(el, ctx, dest);
    });

    if (extraDisplayStream && extraDisplayStream.getAudioTracks().length > 0) {
      try {
        const displayAudioSrc = ctx.createMediaStreamSource(
          new MediaStream(extraDisplayStream.getAudioTracks())
        );
        displayAudioSrc.connect(dest);
      } catch {
        // Ignore duplicate audio source errors
      }
    }

    return dest.stream;
  }, []);

  const cleanupCaptureResources = useCallback(() => {
    studioLoopActiveRef.current = false;
    studioSnapRunningRef.current = false;

    if (studioDrawTimerRef.current !== null) {
      window.clearInterval(studioDrawTimerRef.current);
      studioDrawTimerRef.current = null;
    }
    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (displayStreamRef.current) {
      displayStreamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // Ignore
        }
      });
      displayStreamRef.current = null;
    }

    if (activeStreamRef.current) {
      activeStreamRef.current.getVideoTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // Ignore
        }
      });
      activeStreamRef.current = null;
    }
  }, []);

  const stopAndSaveRecording = useCallback(
    async (customMeta?: RecordingTargetMeta): Promise<RecordedVideoItem | null> => {
      if (isStoppingRef.current) return null;
      const rec = recorderRef.current;
      if (!rec || (statusRef.current !== 'recording' && statusRef.current !== 'paused')) {
        cleanupCaptureResources();
        setStatus('idle');
        setElapsedSec(0);
        elapsedRef.current = 0;
        return null;
      }

      isStoppingRef.current = true;
      setStatus('saving');
      const finalDuration = Math.max(1, elapsedRef.current);
      const targetMeta = customMeta ?? recordingMetaRef.current;
      const modeUsed = captureModeRef.current;
      const mimeType = pickSupportedMimeType();

      try {
        const blob = await new Promise<Blob>((resolve) => {
          rec.stopRecording(() => {
            try {
              const outBlob = rec.getBlob();
              resolve(outBlob);
            } catch {
              resolve(new Blob([], { type: mimeType }));
            }
          });
        });

        try {
          rec.destroy();
        } catch {
          // Ignore destroy errors
        }
        recorderRef.current = null;
        cleanupCaptureResources();

        setStatus('idle');
        setElapsedSec(0);
        elapsedRef.current = 0;

        if (blob.size < 2048 || finalDuration < 2) {
          return null;
        }

        const item = buildVideoMetadata({
          section: targetMeta.section,
          linkedName: targetMeta.linkedName,
          durationSec: finalDuration,
          mimeType: blob.type || mimeType,
          captureMode: modeUsed,
          blob,
        });

        await saveRecordedVideo(item);
        const refreshed = await listRecordedVideos();
        setVideos(refreshed);
        setLastSavedVideo(item);
        setRecorderNotice(
          `Vidéo classée dans "${item.section}" · ${item.linkedName} (${item.dateLabel} ${item.timeLabel})`
        );
        return item;
      } finally {
        isStoppingRef.current = false;
      }
    },
    [cleanupCaptureResources]
  );

  const startElapsedClock = useCallback(() => {
    elapsedRef.current = 0;
    setElapsedSec(0);
    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
    }
    timerIntervalRef.current = window.setInterval(() => {
      if (statusRef.current === 'recording') {
        elapsedRef.current += 1;
        setElapsedSec(elapsedRef.current);
      }
    }, 1000);
  }, []);

  const startStudioRecording = useCallback(
    async (customMeta?: RecordingTargetMeta) => {
      if (statusRef.current === 'recording' || statusRef.current === 'saving') {
        await stopAndSaveRecording();
      }
      if (typeof document === 'undefined' || typeof HTMLCanvasElement === 'undefined') return;

      const meta = customMeta ?? currentMetaRef.current;
      recordingMetaRef.current = meta;
      setCaptureMode('studio');
      captureModeRef.current = 'studio';
      setRecorderNotice(null);

      // Canvas HD 16:9 YouTube (1280x720 fluide pour capture DOM temps réel)
      const canvas = studioCanvasRef.current ?? document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      studioCanvasRef.current = canvas;

      const ctx2d = canvas.getContext('2d');
      if (!ctx2d) return;

      // Dessin initial immédiat afin d'avoir un flux vidéo valide avant le premier snapshot
      ctx2d.fillStyle = '#141414';
      ctx2d.fillRect(0, 0, canvas.width, canvas.height);
      ctx2d.fillStyle = '#f5f5f5';
      ctx2d.font = 'bold 28px sans-serif';
      ctx2d.fillText(`${meta.section} — ${meta.linkedName}`, 56, 84);

      const renderCurrentFrame = () => {
        if (!ctx2d) return;
        const snap = studioSnapshotRef.current;
        const rawTarget =
          captureTargetRef.current && document.contains(captureTargetRef.current)
            ? captureTargetRef.current
            : document.body;
        const isDark =
          document.documentElement.classList.contains('theme-dark') ||
          Boolean(
            rawTarget.closest('[role="dialog"]:not(.theme-light-overlay)') ||
              (rawTarget.matches('[role="dialog"]') && !rawTarget.classList.contains('theme-light-overlay'))
          );
        ctx2d.fillStyle = isDark ? '#141414' : '#F1F5F9';
        ctx2d.fillRect(0, 0, canvas.width, canvas.height);

        if (snap && snap.width > 0 && snap.height > 0) {
          const scale = Math.min(canvas.width / snap.width, canvas.height / snap.height);
          const drawW = snap.width * scale;
          const drawH = snap.height * scale;
          const offsetX = (canvas.width - drawW) / 2;
          const offsetY = (canvas.height - drawH) / 2;
          ctx2d.drawImage(snap, offsetX, offsetY, drawW, drawH);
        }
      };

      studioLoopActiveRef.current = true;
      const captureDomSnapshot = async () => {
        if (!studioLoopActiveRef.current || studioSnapRunningRef.current) return;
        if (statusRef.current !== 'recording') return;
        studioSnapRunningRef.current = true;
        try {
          const rawTarget =
            captureTargetRef.current && document.contains(captureTargetRef.current)
              ? captureTargetRef.current
              : document.body;
          const rect = rawTarget.getBoundingClientRect();
          const targetW = Math.max(Math.round(rect.width || window.innerWidth), 320);
          const visibleH = Math.max(Math.round(rect.height || window.innerHeight), 240);
          const scrollH = Math.max(rawTarget.scrollHeight || visibleH, visibleH);
          const targetH = scrollH <= visibleH * 1.3 ? scrollH : visibleH;

          const snapCanvas = await domToCanvas(rawTarget, {
            width: targetW,
            height: targetH,
            scale: 1,
            filter: (node) => {
              if (node instanceof HTMLElement && node.dataset.recorderIgnore === 'true') {
                return false;
              }
              return true;
            },
          });
          studioSnapshotRef.current = snapCanvas;
        } catch {
          // Conserver la dernière frame valide en cas d'erreur transitoire
        } finally {
          studioSnapRunningRef.current = false;
        }
      };

      // Rafraîchir le canvas composite à 15 fps + snapshots DOM espacés pour zéro ralentissement UI
      renderCurrentFrame();
      studioDrawTimerRef.current = window.setInterval(() => {
        if (!studioLoopActiveRef.current) return;
        renderCurrentFrame();
        void captureDomSnapshot();
      }, 280);

      const videoStream = canvas.captureStream(15);
      const audioStream = ensureAudioDestinationStream();
      const combined = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...audioStream.getAudioTracks(),
      ]);
      activeStreamRef.current = combined;

      const mimeType = pickSupportedMimeType();
      const rec = new RecordRTC(combined, {
        type: 'video',
        mimeType: mimeType as unknown as 'video/webm',
        videoBitsPerSecond: 2_500_000,
        audioBitsPerSecond: 128_000,
        disableLogs: true,
      });

      rec.startRecording();
      recorderRef.current = rec;
      setStatus('recording');
      statusRef.current = 'recording';
      startElapsedClock();
      void captureDomSnapshot();
    },
    [ensureAudioDestinationStream, startElapsedClock, stopAndSaveRecording]
  );

  const startDisplayRecording = useCallback(
    async (customMeta?: RecordingTargetMeta) => {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getDisplayMedia !== 'function'
      ) {
        setRecorderNotice(
          'Capture écran OS non supportée ici — mode Capture Studio actif.'
        );
        await startStudioRecording(customMeta);
        return;
      }

      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: {
            frameRate: { ideal: 30, max: 30 },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: true,
        });

        if (statusRef.current === 'recording' || statusRef.current === 'paused') {
          await stopAndSaveRecording();
        }

        const meta = customMeta ?? currentMetaRef.current;
        recordingMetaRef.current = meta;
        displayStreamRef.current = displayStream;
        setCaptureMode('display');
        captureModeRef.current = 'display';
        setRecorderNotice(null);

        const audioStream = ensureAudioDestinationStream(displayStream);
        const combined = new MediaStream([
          ...displayStream.getVideoTracks(),
          ...audioStream.getAudioTracks(),
        ]);
        activeStreamRef.current = combined;

        const mimeType = pickSupportedMimeType();
        const rec = new RecordRTC(combined, {
          type: 'video',
          mimeType: mimeType as unknown as 'video/webm',
          videoBitsPerSecond: 4_000_000,
          audioBitsPerSecond: 128_000,
          disableLogs: true,
        });

        const videoTrack = displayStream.getVideoTracks()[0];
        if (videoTrack) {
          videoTrack.onended = () => {
            void stopAndSaveRecording();
          };
        }

        rec.startRecording();
        recorderRef.current = rec;
        setStatus('recording');
        statusRef.current = 'recording';
        startElapsedClock();
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.toLowerCase().includes('cancel') || msg.toLowerCase().includes('denied')) {
          setRecorderNotice(
            'Partage écran annulé ou bloqué par le navigateur — mode Capture Studio maintenu.'
          );
        } else {
          setRecorderNotice(
            'Capture OS bloquée dans cet aperçu — bascule automatique en Capture Studio HD.'
          );
        }
        if (statusRef.current === 'idle' && recorderEnabledRef.current) {
          await startStudioRecording(customMeta);
        }
      }
    },
    [ensureAudioDestinationStream, startElapsedClock, startStudioRecording, stopAndSaveRecording]
  );

  // Démarrage automatique par défaut du Screen Recorder
  useEffect(() => {
    if (!recorderEnabled || autoStartAttemptedRef.current) return;
    autoStartAttemptedRef.current = true;
    const timer = window.setTimeout(() => {
      if (recorderEnabledRef.current && statusRef.current === 'idle') {
        void startStudioRecording(currentMetaRef.current);
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [recorderEnabled, startStudioRecording]);

  const setRecorderEnabled = useCallback(
    (enabled: boolean) => {
      setRecorderEnabledState(enabled);
      recorderEnabledRef.current = enabled;
      if (enabled) {
        if (statusRef.current === 'idle') {
          void startStudioRecording(currentMetaRef.current);
        }
      } else {
        if (statusRef.current === 'recording' || statusRef.current === 'paused') {
          void stopAndSaveRecording();
        }
      }
    },
    [startStudioRecording, stopAndSaveRecording]
  );

  const toggleRecorderEnabled = useCallback(() => {
    setRecorderEnabled(!recorderEnabledRef.current);
  }, [setRecorderEnabled]);

  const pauseRecording = useCallback(() => {
    const rec = recorderRef.current;
    if (!rec || statusRef.current !== 'recording') return;
    try {
      rec.pauseRecording();
      setStatus('paused');
      statusRef.current = 'paused';
    } catch {
      // Ignore pause errors
    }
  }, []);

  const resumeRecording = useCallback(() => {
    const rec = recorderRef.current;
    if (!rec || statusRef.current !== 'paused') return;
    try {
      rec.resumeRecording();
      setStatus('recording');
      statusRef.current = 'recording';
    } catch {
      // Ignore resume errors
    }
  }, []);

  const updateRecordingContext = useCallback(
    (section: string, linkedName: string) => {
      const prev = currentMetaRef.current;
      if (prev.section === section && prev.linkedName === linkedName) return;

      const nextMeta = { section, linkedName };
      setCurrentMeta(nextMeta);
      currentMetaRef.current = nextMeta;

      const shouldAutoSplit =
        recorderEnabledRef.current &&
        captureModeRef.current === 'studio' &&
        statusRef.current === 'recording' &&
        elapsedRef.current >= 4 &&
        (prev.section !== section || (section === 'Logiciels' && prev.linkedName !== linkedName));

      if (shouldAutoSplit) {
        void stopAndSaveRecording(prev).then(() => {
          if (recorderEnabledRef.current && statusRef.current === 'idle') {
            void startStudioRecording(nextMeta);
          }
        });
      } else if (statusRef.current === 'recording') {
        recordingMetaRef.current = nextMeta;
      }
    },
    [startStudioRecording, stopAndSaveRecording]
  );

  const enterNativeFullscreenSync = useCallback(() => {
    if (typeof document === 'undefined') return;
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    const host = (fullscreenHostRef.current ?? docEl) as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };

    const tryRequest = (target: HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void }) => {
      if (typeof target.requestFullscreen === 'function') {
        target
          .requestFullscreen()
          .then(() => {
            nativeFsActiveRef.current = true;
          })
          .catch(() => {
            if (target !== docEl && typeof docEl.requestFullscreen === 'function') {
              docEl
                .requestFullscreen()
                .then(() => {
                  nativeFsActiveRef.current = true;
                })
                .catch(() => {
                  nativeFsActiveRef.current = false;
                });
            } else {
              nativeFsActiveRef.current = false;
            }
          });
      } else if (typeof target.webkitRequestFullscreen === 'function') {
        try {
          target.webkitRequestFullscreen();
          nativeFsActiveRef.current = true;
        } catch {
          nativeFsActiveRef.current = false;
        }
      }
    };

    if (!document.fullscreenElement) {
      tryRequest(host || docEl);
    }
  }, []);

  const exitNativeFullscreenSync = useCallback(() => {
    if (typeof document === 'undefined') return;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    if (doc.fullscreenElement && typeof doc.exitFullscreen === 'function') {
      doc.exitFullscreen().catch(() => {});
    } else if (doc.webkitFullscreenElement && typeof doc.webkitExitFullscreen === 'function') {
      try {
        doc.webkitExitFullscreen();
      } catch {
        // Ignore
      }
    }
    nativeFsActiveRef.current = false;
  }, []);

  const setFullscreenAuto = useCallback((auto: boolean) => {
    setFullscreenAutoState(auto);
    if (auto) {
      isFullscreenRef.current = true;
      setIsFullscreenState(true);
    }
  }, []);

  const toggleFullscreenAuto = useCallback(() => {
    setFullscreenAutoState((prev) => {
      const next = !prev;
      if (next) {
        isFullscreenRef.current = true;
        setIsFullscreenState(true);
      }
      return next;
    });
  }, []);

  const setIsFullscreen = useCallback(
    (fs: boolean) => {
      isFullscreenRef.current = fs;
      setIsFullscreenState(fs);
      if (fs) {
        enterNativeFullscreenSync();
      } else {
        exitNativeFullscreenSync();
      }
    },
    [enterNativeFullscreenSync, exitNativeFullscreenSync]
  );

  const toggleFullscreenManual = useCallback(() => {
    const hasNativeFs =
      typeof document !== 'undefined' &&
      Boolean(
        document.fullscreenElement ||
          (document as unknown as { webkitFullscreenElement?: Element | null }).webkitFullscreenElement
      );
    const currentlyFullscreen = hasNativeFs || isFullscreenRef.current;
    const next = !currentlyFullscreen;

    isFullscreenRef.current = next;
    setIsFullscreenState(next);

    if (next) {
      enterNativeFullscreenSync();
    } else {
      exitNativeFullscreenSync();
    }
  }, [enterNativeFullscreenSync, exitNativeFullscreenSync]);

  const applyAutoFullscreenForView = useCallback(() => {
    if (switchSettings.fullscreenAuto.defaultEnabled || fullscreenAuto) {
      setIsFullscreenState(true);
    } else {
      setIsFullscreenState(switchSettings.fullscreenManual.defaultEnabled);
    }
  }, [fullscreenAuto, switchSettings.fullscreenAuto.defaultEnabled, switchSettings.fullscreenManual.defaultEnabled]);

  const registerFullscreenHost = useCallback((el: HTMLElement | null) => {
    fullscreenHostRef.current = el;
    captureTargetRef.current = el;
  }, []);

  const registerCaptureTarget = useCallback((el: HTMLElement | null) => {
    captureTargetRef.current = el;
  }, []);

  const persistSwitchSettings = useCallback((next: SwitchSettingsMap) => {
    setSwitchSettings(next);
    try {
      window.localStorage.setItem(SWITCH_SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const applyDefaultsNow = useCallback(
    (next: SwitchSettingsMap) => {
      setFullscreenAuto(next.fullscreenAuto.defaultEnabled);
      if (!next.fullscreenAuto.defaultEnabled) {
        setIsFullscreen(next.fullscreenManual.defaultEnabled);
      }
      setRecorderEnabled(next.screenRecorder.defaultEnabled);
    },
    [setFullscreenAuto, setIsFullscreen, setRecorderEnabled]
  );

  const updateSwitchSetting = useCallback(
    (key: SwitchKey, patch: Partial<SwitchConfig>) => {
      const next: SwitchSettingsMap = {
        ...switchSettings,
        [key]: {
          ...switchSettings[key],
          ...patch,
        },
      };
      persistSwitchSettings(next);
      if (typeof patch.defaultEnabled === 'boolean') {
        if (key === 'fullscreenAuto') {
          setFullscreenAuto(patch.defaultEnabled);
        } else if (key === 'fullscreenManual') {
          setIsFullscreen(patch.defaultEnabled);
        } else if (key === 'screenRecorder') {
          setRecorderEnabled(patch.defaultEnabled);
        }
      }
    },
    [switchSettings, persistSwitchSettings, setFullscreenAuto, setIsFullscreen, setRecorderEnabled]
  );

  const setAllSwitchSettings = useCallback(
    (next: SwitchSettingsMap) => {
      persistSwitchSettings(next);
      applyDefaultsNow(next);
    },
    [persistSwitchSettings, applyDefaultsNow]
  );

  const resetSwitchSettings = useCallback(() => {
    persistSwitchSettings(DEFAULT_SWITCH_SETTINGS);
    applyDefaultsNow(DEFAULT_SWITCH_SETTINGS);
  }, [persistSwitchSettings, applyDefaultsNow]);

  const deleteVideo = useCallback(async (id: string) => {
    await deleteRecordedVideo(id);
    const refreshed = await listRecordedVideos();
    setVideos(refreshed);
  }, []);

  const clearLibrary = useCallback(async () => {
    await clearAllRecordedVideos();
    setVideos([]);
  }, []);

  const clearNotice = useCallback(() => {
    setRecorderNotice(null);
  }, []);

  return (
    <ScreenRecorderContext.Provider
      value={{
        recorderEnabled,
        setRecorderEnabled,
        toggleRecorderEnabled,
        fullscreenAuto,
        setFullscreenAuto,
        toggleFullscreenAuto,
        isFullscreen,
        setIsFullscreen,
        toggleFullscreenManual,
        applyAutoFullscreenForView,
        registerFullscreenHost,
        registerCaptureTarget,
        switchSettings,
        settingsModalOpen,
        setSettingsModalOpen,
        updateSwitchSetting,
        setAllSwitchSettings,
        resetSwitchSettings,
        status,
        captureMode,
        elapsedSec,
        currentMeta,
        recorderNotice,
        clearNotice,
        videos,
        libraryOpen,
        setLibraryOpen,
        lastSavedVideo,
        updateRecordingContext,
        startStudioRecording,
        startDisplayRecording,
        pauseRecording,
        resumeRecording,
        stopAndSaveRecording,
        deleteVideo,
        clearLibrary,
      }}
    >
      {children}
    </ScreenRecorderContext.Provider>
  );
}

export function useScreenRecorder(): ScreenRecorderContextValue {
  const ctx = useContext(ScreenRecorderContext);
  if (!ctx) {
    throw new Error('useScreenRecorder doit être utilisé dans un ScreenRecorderProvider');
  }
  return ctx;
}
