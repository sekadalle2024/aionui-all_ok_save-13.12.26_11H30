import {
  FileText,
  Film,
  Maximize2,
  Minimize2,
  Monitor,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Save,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GEMINI_LIVE_MODEL_OPTIONS,
  GeminiLiveModelProfile,
  useGeminiLive,
} from '../contexts/GeminiLiveContext';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import { SlideAudioPlayerState } from '../hooks/useSlideAudioPlayer';

interface ElearningAudioBarProps {
  elearningEnabled: boolean;
  onToggleElearning: () => void;
  autoAdvance: boolean;
  onToggleAutoAdvance: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  player: SlideAudioPlayerState;
  trackTitle: string;
  showTranscript: boolean;
  onToggleTranscript: () => void;
  compact?: boolean;
  variant?: 'overlay' | 'surface';
  hideAutoSwitch?: boolean;
  hideRecorderControls?: boolean;
  audioOnly?: boolean;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function ElearningAudioBar({
  elearningEnabled,
  onToggleElearning,
  autoAdvance,
  onToggleAutoAdvance,
  isFullscreen: isFullscreenProp,
  onToggleFullscreen: onToggleFullscreenProp,
  player,
  trackTitle,
  showTranscript,
  onToggleTranscript,
  compact = false,
  variant = 'overlay',
  hideAutoSwitch = false,
  hideRecorderControls = false,
  audioOnly = false,
}: ElearningAudioBarProps) {
  const recorder = useScreenRecorder();
  const geminiLive = useGeminiLive();
  const isSurface = variant === 'surface';

  const effectiveFullscreen = isFullscreenProp ?? recorder.isFullscreen;
  const handleFullscreenClick = onToggleFullscreenProp ?? recorder.toggleFullscreenManual;

  const containerCls = isSurface
    ? 'border-slate-200 bg-white text-slate-900'
    : 'border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5]';
  const pillBtnCls = isSurface
    ? 'border-slate-200 bg-slate-50 text-slate-900 hover:border-[#8B0000]'
    : 'border-[#2c2c2c] bg-[#141414]/60 text-[#f5f5f5] hover:border-[#ec4899]';
  const subLabelCls = isSurface ? 'text-slate-500' : 'text-[#a8a8a8]';
  const trackOffCls = isSurface ? 'bg-slate-300' : 'bg-[#3a3a3a]';
  const accentBgCls = isSurface ? 'bg-[#8B0000]' : 'bg-[#ec4899]';
  const accentHoverBgCls = isSurface ? 'hover:bg-[#700000]' : 'hover:bg-[#db2777]';
  const accentTextCls = isSurface ? 'text-[#8B0000]' : 'text-[#ec4899]';
  const activeBorderCls = isSurface
    ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
    : 'border-[#ec4899] bg-[#ec4899]/15 text-[#f5f5f5]';

  const isRecActive = recorder.status === 'recording' || recorder.status === 'paused';

  const { switchSettings } = recorder;
  const showElearningSwitch = !audioOnly && switchSettings.elearning.visible;
  const showAutoSwitch = !audioOnly && !hideAutoSwitch && switchSettings.autoSlide.visible;
  const showFullscreenAutoSwitch =
    !audioOnly && Boolean(onToggleFullscreenProp) && switchSettings.fullscreenAuto.visible;
  const showFullscreenManualBtn =
    !audioOnly && Boolean(onToggleFullscreenProp) && switchSettings.fullscreenManual.visible;
  const showGeminiLiveSwitch = !audioOnly && switchSettings.geminiLive.visible;
  const showRow1Switches =
    showElearningSwitch ||
    showAutoSwitch ||
    showFullscreenAutoSwitch ||
    showFullscreenManualBtn ||
    showGeminiLiveSwitch;
  const showRow2Recorder = !audioOnly && !hideRecorderControls && switchSettings.screenRecorder.visible;

  if (audioOnly && !elearningEnabled) {
    return null;
  }

  if (!showRow1Switches && !elearningEnabled && !showRow2Recorder) {
    return null;
  }

  return (
    <div
      data-demo-id="sub-elearning-bar"
      className={`flex w-full flex-col gap-2.5 rounded-xl border px-3.5 py-2.5 ${containerCls} ${
        compact ? 'text-xs' : 'text-xs sm:px-4'
      }`}
    >
      {/* Row 1: Switches (E-learning, Slides Auto, Plein écran Auto + Normal/Plein écran) & Audio Controls */}
      {(showRow1Switches || elearningEnabled) && (
        <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
          {showRow1Switches && (
            <div className="flex flex-wrap items-center gap-2">
              {/* Switch E-learning */}
              {showElearningSwitch && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={elearningEnabled}
                  onClick={onToggleElearning}
                  className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 font-semibold transition-colors whitespace-nowrap shrink-0 ${pillBtnCls}`}
                >
                  <span
                    className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                      elearningEnabled ? accentBgCls : trackOffCls
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        elearningEnabled ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                  <span>E-learning</span>
                  <span className={`text-[11px] font-medium ${subLabelCls}`}>
                    {elearningEnabled ? 'Activé' : 'Désactivé'}
                  </span>
                </button>
              )}

              {/* Switch Défilement Auto Slides */}
              {showAutoSwitch && (
                <label
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 font-semibold transition-colors whitespace-nowrap shrink-0 ${pillBtnCls} ${
                    !elearningEnabled ? 'pointer-events-none opacity-45' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={autoAdvance}
                    onChange={onToggleAutoAdvance}
                    disabled={!elearningEnabled}
                    className="sr-only"
                  />
                  <span
                    className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                      autoAdvance && elearningEnabled ? accentBgCls : trackOffCls
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        autoAdvance && elearningEnabled ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                  <span>Auto</span>
                  <span className={`text-[11px] font-medium ${subLabelCls}`}>
                    {autoAdvance ? 'Défilement auto' : 'Manuel'}
                  </span>
                </label>
              )}

              {/* Switch Full Screen Auto / Manuel + Bouton Plein écran / Mode normal */}
              {(showFullscreenAutoSwitch || showFullscreenManualBtn) && (
                <div className="flex items-center gap-1.5">
                  {showFullscreenAutoSwitch && (
                    <label
                      title="Activer ou désactiver le passage automatique en plein écran"
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 font-semibold transition-colors whitespace-nowrap shrink-0 ${pillBtnCls}`}
                    >
                      <input
                        type="checkbox"
                        checked={recorder.fullscreenAuto}
                        onChange={recorder.toggleFullscreenAuto}
                        className="sr-only"
                      />
                      <span
                        className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                          recorder.fullscreenAuto ? accentBgCls : trackOffCls
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                            recorder.fullscreenAuto ? 'translate-x-3.5' : 'translate-x-0.5'
                          }`}
                        />
                      </span>
                      <span>Plein écran auto</span>
                      <span className={`text-[11px] font-medium ${subLabelCls}`}>
                        {recorder.fullscreenAuto ? 'Auto' : 'Manuel'}
                      </span>
                    </label>
                  )}

                  {showFullscreenManualBtn && (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={effectiveFullscreen}
                      onClick={handleFullscreenClick}
                      title={
                        effectiveFullscreen
                          ? 'Passer en mode normal'
                          : 'Activer le mode plein écran'
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        effectiveFullscreen ? activeBorderCls : pillBtnCls
                      }`}
                    >
                      {effectiveFullscreen ? (
                        <Minimize2 className={`h-3.5 w-3.5 ${accentTextCls}`} />
                      ) : (
                        <Maximize2 className={`h-3.5 w-3.5 ${accentTextCls}`} />
                      )}
                      <span>{effectiveFullscreen ? 'Mode normal' : 'Plein écran'}</span>
                    </button>
                  )}
                </div>
              )}

              {/* Switch Discussion Live Gemini (désactivé par défaut) + choix du modèle */}
              {showGeminiLiveSwitch && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={geminiLive.liveEnabled}
                    onClick={geminiLive.toggleLiveEnabled}
                    title="Activer ou désactiver la discussion vocale en direct avec Gemini"
                    className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      geminiLive.liveEnabled ? activeBorderCls : pillBtnCls
                    }`}
                  >
                    <span
                      className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                        geminiLive.liveEnabled ? accentBgCls : trackOffCls
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                          geminiLive.liveEnabled ? 'translate-x-3.5' : 'translate-x-0.5'
                        }`}
                      />
                    </span>
                    <Radio className={`h-3.5 w-3.5 ${accentTextCls}`} />
                    <span>Live Gemini</span>
                    <span className={`text-[11px] font-medium ${subLabelCls}`}>
                      {geminiLive.liveEnabled ? 'Actif' : 'Inactif'}
                    </span>
                  </button>

                  <select
                    aria-label="Modèle Gemini Live"
                    value={geminiLive.selectedModel}
                    onChange={(e) =>
                      geminiLive.setSelectedModel(e.target.value as GeminiLiveModelProfile)
                    }
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors focus:outline-none ${
                      isSurface
                        ? 'border-slate-200 bg-slate-50 text-slate-800 focus:border-[#8B0000]'
                        : 'border-[#2c2c2c] bg-[#141414]/80 text-[#f5f5f5] focus:border-[#ec4899]'
                    }`}
                  >
                    {GEMINI_LIVE_MODEL_OPTIONS.map((opt) => (
                      <option
                        key={opt.id}
                        value={opt.id}
                        className={isSurface ? 'bg-white text-slate-900' : 'bg-[#1e1e1e] text-white'}
                      >
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Right: Audio Playback Controls */}
          {elearningEnabled ? (
            <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={player.togglePlayPause}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white transition-colors whitespace-nowrap shrink-0 ${accentBgCls} ${accentHoverBgCls}`}
              >
                {player.isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>
                      {player.autoplayBlocked
                        ? 'Lancer l’audio'
                        : player.isPaused
                        ? 'Reprendre'
                        : 'Écouter'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={player.restart}
                title="Rejouer la présentation audio"
                aria-label="Rejouer la présentation audio"
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors shrink-0 ${pillBtnCls}`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              {/* Progress Bar + Time */}
              <div className="flex min-w-[130px] max-w-[240px] flex-1 items-center gap-2">
                <div
                  role="progressbar"
                  aria-label={`Progression audio pour ${trackTitle}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(player.progressPercent)}
                  onClick={(e) => {
                    if (player.sourceMode !== 'wav') return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pct = ((e.clientX - rect.left) / rect.width) * 100;
                    player.seekPercent(pct);
                  }}
                  className={`h-1.5 flex-1 overflow-hidden rounded-full ${trackOffCls} ${
                    player.sourceMode === 'wav' ? 'cursor-pointer' : ''
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${accentBgCls}`}
                    style={{ width: `${player.progressPercent}%` }}
                  />
                </div>
                <span
                  className={`font-mono text-[11px] tabular-nums whitespace-nowrap shrink-0 ${subLabelCls}`}
                >
                  {formatSeconds(player.currentTime)} / {formatSeconds(player.duration)}
                </span>
              </div>

              <button
                type="button"
                onClick={player.toggleMute}
                title={player.isMuted ? 'Activer le son' : 'Couper le son'}
                aria-label={player.isMuted ? 'Activer le son' : 'Couper le son'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors shrink-0 ${pillBtnCls}`}
              >
                {player.isMuted ? (
                  <VolumeX className={`h-3.5 w-3.5 ${subLabelCls}`} />
                ) : (
                  <Volume2 className={`h-3.5 w-3.5 ${accentTextCls}`} />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleTranscript}
                aria-pressed={showTranscript}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  showTranscript ? activeBorderCls : pillBtnCls
                }`}
              >
                <FileText className={`h-3.5 w-3.5 ${accentTextCls}`} />
                <span>Script</span>
              </button>
            </div>
          ) : (
            <span className={`text-xs ${subLabelCls}`}>
              Mode silencieux · Activez E-learning pour lancer la présentation audio guidée
            </span>
          )}
        </div>
      )}

      {/* Row 2: Screen Recorder Studio & YouTube Library Strip */}
      {showRow2Recorder && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-t pt-2 ${
            isSurface ? 'border-slate-100' : 'border-[#2c2c2c]'
          }`}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {/* Switch Screen Recorder (activé par défaut) */}
            <button
              type="button"
              role="switch"
              aria-checked={recorder.recorderEnabled}
              onClick={recorder.toggleRecorderEnabled}
              className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 font-semibold transition-colors whitespace-nowrap shrink-0 ${
                recorder.recorderEnabled ? activeBorderCls : pillBtnCls
              }`}
            >
              <span
                className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                  recorder.recorderEnabled ? accentBgCls : trackOffCls
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                    recorder.recorderEnabled ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
              <span>Screen Recorder</span>
              <span className={`text-[11px] font-medium ${subLabelCls}`}>
                {recorder.recorderEnabled ? 'Activé' : 'Désactivé'}
              </span>
            </button>

            {recorder.recorderEnabled && (
              <span
                className={`inline-flex max-w-[260px] items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium ${
                  isSurface
                    ? 'border-slate-200 bg-slate-50 text-slate-700'
                    : 'border-[#2c2c2c] bg-[#141414]/60 text-[#d4d4d4]'
                }`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    recorder.status === 'recording'
                      ? 'animate-pulse bg-rose-500'
                      : recorder.status === 'paused'
                      ? 'bg-amber-400'
                      : 'bg-slate-400'
                  }`}
                />
                <span className="shrink-0 font-mono tabular-nums">
                  {recorder.status === 'recording'
                    ? `REC ${formatSeconds(recorder.elapsedSec)}`
                    : recorder.status === 'paused'
                    ? `PAUSE ${formatSeconds(recorder.elapsedSec)}`
                    : recorder.status === 'saving'
                    ? 'Sauvegarde...'
                    : 'Prêt'}
                </span>
                <span className={`hidden truncate sm:inline ${subLabelCls}`}>
                  · {recorder.currentMeta.section} ({recorder.currentMeta.linkedName})
                </span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {recorder.recorderEnabled && isRecActive && (
              <>
                <button
                  type="button"
                  onClick={
                    recorder.status === 'paused' ? recorder.resumeRecording : recorder.pauseRecording
                  }
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${pillBtnCls}`}
                >
                  {recorder.status === 'paused' ? (
                    <>
                      <Play className="h-3 w-3" />
                      <span>Reprendre REC</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3 w-3" />
                      <span>Pause REC</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void recorder.stopAndSaveRecording()}
                  title="Enregistrer et classer cette vidéo pour YouTube"
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold text-white transition-colors whitespace-nowrap shrink-0 ${accentBgCls} ${accentHoverBgCls}`}
                >
                  <Save className="h-3 w-3" />
                  <span>Sauvegarder</span>
                </button>
              </>
            )}

            {recorder.recorderEnabled && !isRecActive && (
              <button
                type="button"
                onClick={() => void recorder.startStudioRecording()}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold text-white transition-colors whitespace-nowrap shrink-0 ${accentBgCls} ${accentHoverBgCls}`}
              >
                <span className="h-2 w-2 rounded-full bg-white" />
                <span>Démarrer REC</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void recorder.startDisplayRecording()}
              title="Capturer tout l'écran ou un onglet via le sélecteur système (YouTube HD)"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${pillBtnCls}`}
            >
              <Monitor className={`h-3 w-3 ${accentTextCls}`} />
              <span>Écran OS</span>
            </button>

            <button
              type="button"
              onClick={() => recorder.setLibraryOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                recorder.videos.length > 0 ? activeBorderCls : pillBtnCls
              }`}
            >
              <Film className={`h-3 w-3 ${accentTextCls}`} />
              <span>Vidéos ({recorder.videos.length})</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
