import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  Brain,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Mic,
  MicOff,
  Radio,
  RefreshCw,
  Send,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import {
  GEMINI_LIVE_MODEL_OPTIONS,
  GeminiLiveModelProfile,
  useGeminiLive,
} from '../contexts/GeminiLiveContext';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';

export function GeminiLiveDock() {
  const {
    liveEnabled,
    setLiveEnabled,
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
  } = useGeminiLive();

  const { currentMeta } = useScreenRecorder();
  const [draftText, setDraftText] = useState('');

  if (!liveEnabled) return null;

  const activeModelOption =
    GEMINI_LIVE_MODEL_OPTIONS.find((m) => m.id === selectedModel) ??
    GEMINI_LIVE_MODEL_OPTIONS[0];

  const isSessionReady =
    connectionState === 'connected' ||
    connectionState === 'thinking' ||
    connectionState === 'speaking';

  const statusMeta = (() => {
    switch (connectionState) {
      case 'connecting':
        return { label: 'Connexion à Ana (Live)...', dotCls: 'bg-amber-400 animate-pulse' };
      case 'thinking':
        return { label: 'Ana réfléchit...', dotCls: 'bg-violet-500 animate-pulse' };
      case 'speaking':
        return { label: 'Ana parle — dites « Ana » ou « Stop »', dotCls: 'bg-emerald-500 animate-pulse' };
      case 'connected':
        return {
          label: micMuted ? 'Micro coupé (texte actif)' : 'Ana écoute — « Ana » / « Stop »',
          dotCls: micMuted ? 'bg-slate-400' : 'bg-emerald-500',
        };
      case 'error':
        return { label: 'Erreur de session', dotCls: 'bg-rose-600' };
      default:
        return { label: 'Déconnecté', dotCls: 'bg-slate-400' };
    }
  })();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draftText.trim()) return;
    sendTextPrompt(draftText);
    setDraftText('');
  };

  return (
    <aside
      data-recorder-ignore="true"
      aria-label="Discussion vocale avec Ana (Gemini Live)"
      className="fixed right-4 bottom-4 z-[65] w-[min(94vw,410px)] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-900 px-3.5 py-2.5 text-white">
        <div className="flex min-w-0 items-center gap-2">
          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusMeta.dotCls}`} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <Radio className="h-3.5 w-3.5 text-[#ec4899]" />
              <span className="truncate">Ana · Gemini Live</span>
            </div>
            <p className="truncate text-[10px] text-slate-300">{statusMeta.label}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {(connectionState === 'speaking' || connectionState === 'thinking') && (
            <button
              type="button"
              onClick={() => interruptSpeaking(true)}
              aria-label="Couper la parole à Ana (Stop)"
              title="Stop — Faire taire Ana immédiatement"
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-rose-400/60 bg-rose-600 px-2 text-[11px] font-bold text-white transition-colors hover:bg-rose-500 cursor-pointer"
            >
              <Square className="h-2.5 w-2.5 fill-current" />
              <span>Stop</span>
            </button>
          )}
          <button
            type="button"
            onClick={toggleVisionEnabled}
            aria-label={visionEnabled ? "Désactiver la vision d'écran" : "Activer la vision d'écran"}
            title={
              visionEnabled
                ? "Vision d'écran active (Ana voit ce qui est affiché)"
                : "Vision d'écran désactivée"
            }
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border text-xs transition-colors ${
              visionEnabled
                ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                : 'border-white/15 bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
          >
            {visionEnabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={toggleMicMuted}
            aria-label={micMuted ? 'Activer le micro' : 'Couper le micro'}
            title={micMuted ? 'Activer le micro' : 'Couper le micro'}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border text-xs transition-colors ${
              micMuted
                ? 'border-rose-400/50 bg-rose-500/20 text-rose-200'
                : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {micMuted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setPanelExpanded(!panelExpanded)}
            aria-label={panelExpanded ? 'Réduire le panneau Live' : 'Déplier le panneau Live'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            {panelExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setLiveEnabled(false)}
            aria-label="Désactiver Gemini Live"
            title="Couper le mode Live"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-rose-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {panelExpanded && (
        <div className="flex flex-col">
          {/* Model Selector + Current Slide Context */}
          <div className="space-y-2 border-b border-slate-100 bg-slate-50 px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gemini-live-model-select"
                className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600"
              >
                {selectedModel === 'gemini-3.8-live-thinking' ? (
                  <Brain className="h-3.5 w-3.5 text-[#8B0000]" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#8B0000]" />
                )}
                <span>Modèle Live</span>
              </label>

              <select
                id="gemini-live-model-select"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value as GeminiLiveModelProfile)}
                className="max-w-[230px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 focus:border-[#8B0000] focus:outline-none"
              >
                {GEMINI_LIVE_MODEL_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-[11px] leading-snug text-slate-500">
              {activeModelOption.description}
            </p>

            <div className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-600">
              <span className="truncate">
                Contexte : <strong className="text-slate-800">{currentMeta.section}</strong> ·{' '}
                {currentMeta.linkedName}
              </span>
              <span
                className={`shrink-0 font-semibold ${
                  visionEnabled ? 'text-emerald-700' : 'text-slate-400'
                }`}
              >
                {visionEnabled ? 'Écran visible' : 'Audio seul'}
              </span>
            </div>

            {lastToolActivity && (
              <div className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-900 px-2.5 py-1 text-[10px] font-mono text-slate-100">
                <span className="truncate">MCP · {lastToolActivity.name}</span>
                <span className="shrink-0 text-slate-400 tabular-nums">
                  {lastToolActivity.timeLabel}
                </span>
              </div>
            )}
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="space-y-2 border-b border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span className="leading-snug font-medium">{errorMessage}</span>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={reconnectSession}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-2.5 py-1 text-[11px] font-bold text-white transition-colors hover:bg-[#700000]"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Réessayer la connexion</span>
                </button>
              </div>
            </div>
          )}

          {/* Live Transcripts */}
          <div className="max-h-52 min-h-[112px] space-y-2 overflow-y-auto bg-white p-3 text-xs">
            {transcripts.length === 0 ? (
              <div className="py-5 text-center text-slate-400">
                {connectionState === 'connecting' ? (
                  'Établissement de la session Gemini Live...'
                ) : (
                  <>
                    Parlez dans votre micro ou posez une question sur{' '}
                    <span className="font-semibold text-slate-600">{currentMeta.linkedName}</span>.
                  </>
                )}
              </div>
            ) : (
              transcripts.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl px-3 py-2 ${
                    item.role === 'user'
                      ? 'ml-6 bg-slate-100 text-slate-800'
                      : 'mr-4 border border-rose-100 bg-rose-50/70 text-slate-900'
                  }`}
                >
                  <div className="mb-0.5 flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-500">
                    <span>
                      {item.role === 'user' ? 'Vous' : `Ana · ${activeModelOption.shortLabel}`}
                    </span>
                    <span className="font-mono tabular-nums">{item.timeLabel}</span>
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed">{item.text}</p>
                </div>
              ))
            )}
          </div>

          {/* Quick Text Input + Clear */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-1.5 border-t border-slate-200 bg-slate-50 px-3 py-2"
          >
            {transcripts.length > 0 && (
              <button
                type="button"
                onClick={clearTranscripts}
                title="Effacer la transcription"
                aria-label="Effacer la transcription"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:text-[#8B0000]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <input
              type="text"
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder={
                isSessionReady
                  ? 'Poser une question à Gemini Live...'
                  : 'En attente de connexion...'
              }
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#8B0000] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draftText.trim() || !isSessionReady}
              aria-label="Envoyer"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#8B0000] text-white transition-colors hover:bg-[#700000] disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}
