import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { domToCanvas } from 'modern-screenshot';
import { useScreenRecorder } from './ScreenRecorderContext';
import { triggerFileDownload } from '../utils/atelierTemplatesBridge';
import { float32ToPcm16Base64, pcm16Base64ToFloat32 } from '../utils/pcmAudio';

export type GeminiLiveModelProfile =
  | 'gemini-4-live'
  | 'gemini-3.8-live'
  | 'gemini-3.8-live-thinking';

export interface GeminiLiveModelOption {
  id: GeminiLiveModelProfile;
  label: string;
  shortLabel: string;
  description: string;
}

export const GEMINI_LIVE_MODEL_OPTIONS: GeminiLiveModelOption[] = [
  {
    id: 'gemini-4-live',
    label: 'Gemini 4 Live',
    shortLabel: 'Gemini 4 Live',
    description: 'Modèle par défaut — discussion vocale fluide et latence minimale',
  },
  {
    id: 'gemini-3.8-live',
    label: 'Gemini 3.8 Live',
    shortLabel: 'Gemini 3.8 Live',
    description: 'Conversation vocale directe et réponses concises en temps réel',
  },
  {
    id: 'gemini-3.8-live-thinking',
    label: 'Gemini 3.8 Live Extended Thinking',
    shortLabel: '3.8 Extended Thinking',
    description: 'Raisonnement approfondi sur les normes CRIPP, cas complexes et commandes',
  },
];

export type LiveConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'thinking'
  | 'speaking'
  | 'error';

export interface LiveTranscriptItem {
  id: string;
  role: 'user' | 'model';
  text: string;
  timeLabel: string;
}

interface GeminiLiveContextValue {
  liveEnabled: boolean;
  setLiveEnabled: (enabled: boolean) => void;
  toggleLiveEnabled: () => void;

  selectedModel: GeminiLiveModelProfile;
  setSelectedModel: (model: GeminiLiveModelProfile) => void;

  connectionState: LiveConnectionState;
  micMuted: boolean;
  toggleMicMuted: () => void;
  visionEnabled: boolean;
  toggleVisionEnabled: () => void;
  errorMessage: string | null;
  transcripts: LiveTranscriptItem[];
  clearTranscripts: () => void;

  panelExpanded: boolean;
  setPanelExpanded: (expanded: boolean) => void;

  lastToolActivity: { name: string; timeLabel: string } | null;
  reconnectSession: () => void;
  interruptSpeaking: (forceSilence?: boolean) => void;
  sendTextPrompt: (text: string) => void;
  askGeminiDraftCommand: (topicOrDraft?: string) => void;
}

const ANA_BARGE_IN_RE =
  /(?:^|[\s,.;:!?'"«»’()-])(ana|anna|stop|arr[eê]te|arrete|silence|tais[- ]?toi)(?=$|[\s,.;:!?'"«»’()-])/i;

const MODEL_STORAGE_KEY = 'eaudit_gemini_live_model_v1';

function loadSavedModel(): GeminiLiveModelProfile {
  try {
    const raw = window.localStorage.getItem(MODEL_STORAGE_KEY);
    if (
      raw === 'gemini-4-live' ||
      raw === 'gemini-3.8-live' ||
      raw === 'gemini-3.8-live-thinking'
    ) {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return 'gemini-4-live';
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function resolveScreenCaptureNode(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const dialogs = Array.from(
    document.querySelectorAll<HTMLElement>('[role="dialog"]:not([data-recorder-ignore="true"])')
  );
  if (dialogs.length > 0) {
    const activeDialog = dialogs[dialogs.length - 1];
    const floatingMenu = document.getElementById('contextual-table-menu-advanced');
    if (
      floatingMenu &&
      floatingMenu.style.display !== 'none' &&
      !activeDialog.contains(floatingMenu)
    ) {
      return document.body;
    }
    return activeDialog;
  }
  return document.getElementById('root') ?? document.body;
}

const GeminiLiveContext = createContext<GeminiLiveContextValue | null>(null);

export function GeminiLiveProvider({ children }: { children: ReactNode }) {
  const recorder = useScreenRecorder();
  const { currentMeta, switchSettings } = recorder;
  const recorderRef = useRef(recorder);
  recorderRef.current = recorder;

  // Désactivé par défaut selon la demande utilisateur
  const [liveEnabled, setLiveEnabledState] = useState<boolean>(
    () => switchSettings.geminiLive.defaultEnabled
  );
  const [selectedModel, setSelectedModelState] = useState<GeminiLiveModelProfile>(() =>
    loadSavedModel()
  );
  const [connectionState, setConnectionState] = useState<LiveConnectionState>('idle');
  const [micMuted, setMicMuted] = useState(false);
  const [visionEnabled, setVisionEnabled] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<LiveTranscriptItem[]>([]);
  const [panelExpanded, setPanelExpanded] = useState(true);
  const [lastToolActivity, setLastToolActivity] = useState<{
    name: string;
    timeLabel: string;
  } | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const activeOutputSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const visionIntervalRef = useRef<number | null>(null);
  const visionBusyRef = useRef(false);
  const pendingDraftRequestRef = useRef<string | null>(null);

  const liveEnabledRef = useRef(liveEnabled);
  const sessionReadyRef = useRef(false);
  const micMutedRef = useRef(micMuted);
  const visionEnabledRef = useRef(visionEnabled);
  const selectedModelRef = useRef(selectedModel);
  const currentMetaRef = useRef(currentMeta);
  const connectionStateRef = useRef(connectionState);
  const rollingInputTranscriptRef = useRef('');

  liveEnabledRef.current = liveEnabled;
  micMutedRef.current = micMuted;
  visionEnabledRef.current = visionEnabled;
  selectedModelRef.current = selectedModel;
  currentMetaRef.current = currentMeta;
  connectionStateRef.current = connectionState;

  // Applique le réglage par défaut si modifié depuis Paramètres
  useEffect(() => {
    setLiveEnabledState(switchSettings.geminiLive.defaultEnabled);
  }, [switchSettings.geminiLive.defaultEnabled]);

  const stopOutputPlaybackQueue = useCallback(() => {
    activeOutputSourcesRef.current.forEach((src) => {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already stopped
      }
    });
    activeOutputSourcesRef.current.clear();
    nextPlayTimeRef.current = 0;
  }, []);

  const interruptSpeaking = useCallback(
    (forceSilence = true) => {
      stopOutputPlaybackQueue();
      rollingInputTranscriptRef.current = '';
      if (liveEnabledRef.current) {
        setConnectionState(sessionReadyRef.current ? 'connected' : 'idle');
      }
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN && sessionReadyRef.current) {
        try {
          ws.send(
            JSON.stringify({
              type: 'bargeIn',
              reason: forceSilence ? 'user_button' : 'client_barge_in',
              forceSilence,
            })
          );
        } catch {
          // Ignore send failure
        }
      }
    },
    [stopOutputPlaybackQueue]
  );

  const cleanupSessionResources = useCallback(() => {
    sessionReadyRef.current = false;
    stopOutputPlaybackQueue();

    if (visionIntervalRef.current !== null) {
      window.clearInterval(visionIntervalRef.current);
      visionIntervalRef.current = null;
    }
    visionBusyRef.current = false;

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      sourceNodeRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore
        }
      });
      micStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }

    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      if (ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify({ type: 'stop' }));
        } catch {
          // Ignore
        }
      }
      try {
        ws.close();
      } catch {
        // Ignore
      }
    }
  }, [stopOutputPlaybackQueue]);

  const sendCurrentScreenFrame = useCallback(async () => {
    if (!liveEnabledRef.current || !sessionReadyRef.current || !visionEnabledRef.current) return;
    if (visionBusyRef.current) return;
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    const target = resolveScreenCaptureNode();
    if (!target) return;

    visionBusyRef.current = true;
    try {
      const rect = target.getBoundingClientRect();
      const rawW = Math.max(Math.round(rect.width || window.innerWidth), 320);
      const rawH = Math.max(Math.round(rect.height || window.innerHeight), 240);
      const maxWidth = 960;
      const scale = rawW > maxWidth ? maxWidth / rawW : 0.75;

      const canvas = await domToCanvas(target, {
        width: rawW,
        height: rawH,
        scale,
        filter: (node) => {
          if (node instanceof HTMLElement && node.dataset.recorderIgnore === 'true') {
            return false;
          }
          return true;
        },
      });

      if (!liveEnabledRef.current || !sessionReadyRef.current) return;
      if (ws.readyState !== WebSocket.OPEN) return;

      const dataUrl = canvas.toDataURL('image/jpeg', 0.68);
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx > -1) {
        const base64Jpeg = dataUrl.slice(commaIdx + 1);
        ws.send(JSON.stringify({ type: 'video', data: base64Jpeg }));
      }
    } catch {
      // Ignorer les erreurs transitoires de capture écran
    } finally {
      visionBusyRef.current = false;
    }
  }, []);

  const play24kPcmChunk = useCallback((base64Pcm: string) => {
    const outCtx = outputAudioCtxRef.current;
    if (!outCtx) return;

    if (outCtx.state === 'suspended') {
      outCtx.resume().catch(() => {});
    }

    const float32 = pcm16Base64ToFloat32(base64Pcm);
    if (float32.length === 0) return;

    const buffer = outCtx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = outCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outCtx.destination);

    const now = outCtx.currentTime;
    const startAt = Math.max(now + 0.02, nextPlayTimeRef.current);
    nextPlayTimeRef.current = startAt + buffer.duration;

    activeOutputSourcesRef.current.add(source);
    setConnectionState((prev) => (prev === 'thinking' ? 'thinking' : 'speaking'));

    source.onended = () => {
      activeOutputSourcesRef.current.delete(source);
      if (activeOutputSourcesRef.current.size === 0 && liveEnabledRef.current) {
        setConnectionState((prev) => (prev === 'speaking' ? 'connected' : prev));
      }
    };

    source.start(startAt);
  }, []);

  const appendTranscriptChunk = useCallback((role: 'user' | 'model', textChunk: string) => {
    const clean = textChunk;
    if (!clean) return;
    setTranscripts((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === role) {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...last,
          text: `${last.text}${clean}`,
        };
        return updated;
      }
      return [
        ...prev.slice(-24),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role,
          text: clean,
          timeLabel: nowTimeLabel(),
        },
      ];
    });
  }, []);

  const startLiveSession = useCallback(
    async (modelToUse: GeminiLiveModelProfile) => {
      cleanupSessionResources();
      setErrorMessage(null);
      setConnectionState('connecting');
      setPanelExpanded(true);

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

      const outCtx = new AudioCtx({ sampleRate: 24000 });
      outputAudioCtxRef.current = outCtx;

      const inCtx = new AudioCtx({ sampleRate: 16000 });
      inputAudioCtxRef.current = inCtx;

      let micStream: MediaStream | null = null;
      try {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: 16000,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        micStreamRef.current = micStream;
      } catch {
        setErrorMessage(
          'Accès au microphone non autorisé — vous pouvez tout de même écrire vos questions ci-dessous.'
        );
      }

      if (!liveEnabledRef.current) {
        cleanupSessionResources();
        return;
      }

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/api/gemini-live`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!liveEnabledRef.current) {
          ws.close();
          return;
        }
        ws.send(
          JSON.stringify({
            type: 'start',
            modelProfile: modelToUse,
            voiceName: 'Zephyr',
            context: currentMetaRef.current,
          })
        );

        if (micStream && inCtx) {
          if (inCtx.state === 'suspended') {
            inCtx.resume().catch(() => {});
          }
          const source = inCtx.createMediaStreamSource(micStream);
          const processor = inCtx.createScriptProcessor(2048, 1, 1);
          sourceNodeRef.current = source;
          processorRef.current = processor;

          // Gain 0 vers destination pour garder onaudioprocess actif sans larsen
          const silentGain = inCtx.createGain();
          silentGain.gain.value = 0;

          source.connect(processor);
          processor.connect(silentGain);
          silentGain.connect(inCtx.destination);

          processor.onaudioprocess = (event) => {
            if (!liveEnabledRef.current || !sessionReadyRef.current || micMutedRef.current) {
              return;
            }
            if (ws.readyState !== WebSocket.OPEN) return;
            const channelData = event.inputBuffer.getChannelData(0);
            const base64 = float32ToPcm16Base64(channelData);
            ws.send(JSON.stringify({ type: 'audio', data: base64 }));
          };
        }
      };

      ws.onmessage = (event) => {
        let msg: {
          type?: string;
          id?: string;
          name?: string;
          args?: Record<string, unknown>;
          state?: unknown;
          data?: string;
          text?: string;
          message?: string;
          status?: string;
          reason?: string;
        };
        try {
          msg = JSON.parse(event.data as string);
        } catch {
          return;
        }

        if (msg.type === 'ready') {
          sessionReadyRef.current = true;
          setConnectionState('connected');
          setErrorMessage(null);
          void sendCurrentScreenFrame();
          if (visionIntervalRef.current !== null) {
            window.clearInterval(visionIntervalRef.current);
          }
          // Envoi à <= 1 FPS (1500ms) selon les recommandations Gemini Live API
          visionIntervalRef.current = window.setInterval(() => {
            void sendCurrentScreenFrame();
          }, 1500);
          if (pendingDraftRequestRef.current) {
            const pendingPrompt = pendingDraftRequestRef.current;
            pendingDraftRequestRef.current = null;
            ws.send(JSON.stringify({ type: 'text', text: pendingPrompt }));
          }
        } else if (msg.type === 'toolActivity' && msg.name) {
          setLastToolActivity({ name: msg.name, timeLabel: nowTimeLabel() });
        } else if (msg.type === 'atelierStateSync' && msg.state) {
          window.dispatchEvent(new CustomEvent('eaudit:atelier-sync', { detail: msg.state }));
        } else if (msg.type === 'mcpToolCall' && msg.id && msg.name) {
          const rpcId = msg.id;
          const toolName = msg.name;
          const args = msg.args ?? {};
          void (async () => {
            let result: Record<string, unknown> = { ok: true };
            try {
              if (toolName === 'recorder_control') {
                const action = String(args.action || '');
                const customMeta =
                  args.sectionLabel || args.linkedName
                    ? {
                        section: String(args.sectionLabel || 'Démo Live Agent'),
                        linkedName: String(args.linkedName || 'Atelier E-audit'),
                      }
                    : undefined;
                const rec = recorderRef.current;
                if (action === 'start_studio') {
                  await rec.startStudioRecording(customMeta);
                  result = { ok: true, status: 'recording', mode: 'studio' };
                } else if (action === 'pause') {
                  rec.pauseRecording();
                  result = { ok: true, status: 'paused' };
                } else if (action === 'resume') {
                  rec.resumeRecording();
                  result = { ok: true, status: 'recording' };
                } else if (action === 'stop_and_save') {
                  const saved = await rec.stopAndSaveRecording(customMeta);
                  result = {
                    ok: true,
                    status: 'saved',
                    videoTitle: saved?.youtubeTitle ?? saved?.fileName ?? null,
                  };
                } else if (action === 'open_library') {
                  rec.setLibraryOpen(true);
                  result = { ok: true, libraryOpen: true };
                }
              } else if (toolName === 'hero_control' || toolName === 'elearning_control') {
                window.dispatchEvent(
                  new CustomEvent('eaudit:hero-mcp-command', {
                    detail: { name: toolName, args },
                  })
                );
                result = { ok: true, executedOnClient: toolName, args };
              } else if (toolName === 'atelier_download_export') {
                triggerFileDownload(
                  String(args.filename || 'eaudit_export.doc'),
                  String(args.mimeType || 'text/plain'),
                  String(args.content || '')
                );
                result = { ok: true, downloaded: true };
              } else {
                const dispatchContext: {
                  name: string;
                  args: Record<string, unknown>;
                  handled: boolean;
                  result?: Record<string, unknown>;
                  promises: Promise<void>[];
                } = {
                  name: toolName,
                  args,
                  handled: false,
                  promises: [],
                };
                window.dispatchEvent(
                  new CustomEvent('eaudit:mcp-ui-dispatch', {
                    detail: dispatchContext,
                  })
                );
                if (dispatchContext.promises.length > 0) {
                  await Promise.all(dispatchContext.promises);
                }
                result = dispatchContext.handled
                  ? { ok: true, handled: true, ...(dispatchContext.result ? { result: dispatchContext.result } : {}) }
                  : { ok: true, handled: false, synchronized: true };
              }
            } catch (err) {
              result = {
                ok: false,
                error: err instanceof Error ? err.message : 'Erreur exécution UI',
              };
            }

            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'mcpToolResult', id: rpcId, result }));
            }
          })();
        } else if (msg.type === 'audio' && msg.data) {
          play24kPcmChunk(msg.data);
        } else if (msg.type === 'inputTranscript' && msg.text) {
          rollingInputTranscriptRef.current =
            `${rollingInputTranscriptRef.current}${msg.text}`.slice(-100);
          appendTranscriptChunk('user', msg.text);
          const anaIsActive =
            activeOutputSourcesRef.current.size > 0 ||
            connectionStateRef.current === 'speaking' ||
            connectionStateRef.current === 'thinking';
          if (anaIsActive && ANA_BARGE_IN_RE.test(rollingInputTranscriptRef.current)) {
            stopOutputPlaybackQueue();
            rollingInputTranscriptRef.current = '';
            setConnectionState('connected');
            if (ws.readyState === WebSocket.OPEN) {
              try {
                ws.send(
                  JSON.stringify({
                    type: 'bargeIn',
                    reason: 'wake_word',
                    forceSilence: false,
                  })
                );
              } catch {
                // Ignore
              }
            }
          }
        } else if (msg.type === 'outputTranscript' && msg.text) {
          appendTranscriptChunk('model', msg.text);
        } else if (msg.type === 'interrupted') {
          stopOutputPlaybackQueue();
          rollingInputTranscriptRef.current = '';
          setConnectionState('connected');
        } else if (msg.type === 'interactionStatus') {
          if (msg.status === 'IN_PROGRESS') {
            setConnectionState('thinking');
          } else if (msg.status === 'IDLE') {
            setConnectionState('connected');
          }
        } else if (msg.type === 'turnComplete') {
          rollingInputTranscriptRef.current = '';
          if (activeOutputSourcesRef.current.size === 0) {
            setConnectionState('connected');
          }
        } else if (msg.type === 'error') {
          sessionReadyRef.current = false;
          setConnectionState('error');
          setErrorMessage(msg.message || 'Erreur lors de la connexion à Gemini Live.');
        } else if (msg.type === 'closed') {
          sessionReadyRef.current = false;
          if (liveEnabledRef.current) {
            setConnectionState((prev) => (prev === 'error' ? 'error' : 'idle'));
          }
        }
      };

      ws.onerror = () => {
        sessionReadyRef.current = false;
        if (liveEnabledRef.current) {
          setConnectionState('error');
          setErrorMessage('Connexion WebSocket vers le serveur Gemini Live interrompue.');
        }
      };

      ws.onclose = () => {
        sessionReadyRef.current = false;
        if (liveEnabledRef.current) {
          setConnectionState((prev) => (prev === 'error' ? 'error' : 'idle'));
        }
      };
    },
    [
      appendTranscriptChunk,
      cleanupSessionResources,
      play24kPcmChunk,
      sendCurrentScreenFrame,
      stopOutputPlaybackQueue,
    ]
  );

  // Démarre ou arrête la session Live quand le switch change
  useEffect(() => {
    if (liveEnabled) {
      void startLiveSession(selectedModelRef.current);
    } else {
      cleanupSessionResources();
      setConnectionState('idle');
      setErrorMessage(null);
    }
    return () => {
      cleanupSessionResources();
    };
  }, [liveEnabled, startLiveSession, cleanupSessionResources]);

  // Synchronise le contexte et capture une frame dès changement de slide/section
  useEffect(() => {
    const ws = wsRef.current;
    if (!liveEnabled || !sessionReadyRef.current || !ws || ws.readyState !== WebSocket.OPEN) {
      return;
    }
    ws.send(
      JSON.stringify({
        type: 'contextUpdate',
        context: currentMeta,
      })
    );
    void sendCurrentScreenFrame();
  }, [liveEnabled, currentMeta, sendCurrentScreenFrame]);

  const setLiveEnabled = useCallback((enabled: boolean) => {
    liveEnabledRef.current = enabled;
    setLiveEnabledState(enabled);
  }, []);

  const toggleLiveEnabled = useCallback(() => {
    setLiveEnabled(!liveEnabledRef.current);
  }, [setLiveEnabled]);

  const setSelectedModel = useCallback(
    (model: GeminiLiveModelProfile) => {
      setSelectedModelState(model);
      selectedModelRef.current = model;
      try {
        window.localStorage.setItem(MODEL_STORAGE_KEY, model);
      } catch {
        // Ignore
      }
      if (liveEnabledRef.current) {
        void startLiveSession(model);
      }
    },
    [startLiveSession]
  );

  const reconnectSession = useCallback(() => {
    if (!liveEnabledRef.current) {
      liveEnabledRef.current = true;
      setLiveEnabledState(true);
      return;
    }
    void startLiveSession(selectedModelRef.current);
  }, [startLiveSession]);

  const toggleMicMuted = useCallback(() => {
    setMicMuted((prev) => !prev);
  }, []);

  const toggleVisionEnabled = useCallback(() => {
    setVisionEnabled((prev) => {
      const next = !prev;
      visionEnabledRef.current = next;
      if (next && sessionReadyRef.current) {
        void sendCurrentScreenFrame();
      }
      return next;
    });
  }, [sendCurrentScreenFrame]);

  const clearTranscripts = useCallback(() => {
    setTranscripts([]);
  }, []);

  const sendTextPrompt = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN || !sessionReadyRef.current) {
        setErrorMessage(
          "La session Gemini Live n'est pas connectée. Cliquez sur Réessayer ci-dessus."
        );
        return;
      }
      stopOutputPlaybackQueue();
      rollingInputTranscriptRef.current = '';
      appendTranscriptChunk('user', `${text}\n`);
      void sendCurrentScreenFrame().finally(() => {
        if (ws.readyState === WebSocket.OPEN && sessionReadyRef.current) {
          ws.send(JSON.stringify({ type: 'text', text }));
        }
      });
    },
    [appendTranscriptChunk, sendCurrentScreenFrame, stopOutputPlaybackQueue]
  );

  const askGeminiDraftCommand = useCallback(
    (topicOrDraft?: string) => {
      const instruction = topicOrDraft?.trim()
        ? `Aide l'utilisateur à élaborer la meilleure commande E-audit pour : "${topicOrDraft.trim()}". Consulte rag_query_knowledge si nécessaire, explique brièvement les variables choisies et utilise atelier_set_command_input pour pré-remplir la zone de saisie.`
        : "Aide l'utilisateur à rédiger sa prochaine commande E-audit dans l'Atelier : vérifie l'écran actuel avec atelier_get_state, propose une commande complète adaptée et insère-la dans la zone de saisie avec atelier_set_command_input.";

      setPanelExpanded(true);
      if (!liveEnabledRef.current || !sessionReadyRef.current) {
        pendingDraftRequestRef.current = instruction;
        liveEnabledRef.current = true;
        setLiveEnabledState(true);
        return;
      }
      sendTextPrompt(instruction);
    },
    [sendTextPrompt]
  );

  return (
    <GeminiLiveContext.Provider
      value={{
        liveEnabled,
        setLiveEnabled,
        toggleLiveEnabled,
        selectedModel,
        setSelectedModel,
        connectionState,
        micMuted,
        toggleMicMuted,
        visionEnabled,
        toggleVisionEnabled,
        errorMessage,
        transcripts,
        clearTranscripts,
        panelExpanded,
        setPanelExpanded,
        lastToolActivity,
        reconnectSession,
        interruptSpeaking,
        sendTextPrompt,
        askGeminiDraftCommand,
      }}
    >
      {children}
    </GeminiLiveContext.Provider>
  );
}

export function useGeminiLive(): GeminiLiveContextValue {
  const ctx = useContext(GeminiLiveContext);
  if (!ctx) {
    throw new Error('useGeminiLive doit être utilisé dans un GeminiLiveProvider');
  }
  return ctx;
}
