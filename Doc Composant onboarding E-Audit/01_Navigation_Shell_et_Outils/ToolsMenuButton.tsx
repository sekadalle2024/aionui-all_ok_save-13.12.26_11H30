import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  FileText,
  Film,
  Headphones,
  Maximize2,
  Minimize2,
  Monitor,
  Palette,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Save,
  Settings,
  SlidersHorizontal,
  StickyNote,
  Timer,
} from 'lucide-react';
import { useAppNavigation } from '../contexts/AppNavigationContext';
import { useCiaToolbox } from '../contexts/CiaToolboxContext';
import {
  GEMINI_LIVE_MODEL_OPTIONS,
  GeminiLiveModelProfile,
  useGeminiLive,
} from '../contexts/GeminiLiveContext';
import { useProductDemo } from '../contexts/ProductDemoContext';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import { ThemeDefinition, useTheme } from '../contexts/ThemeContext';

export interface ToolsElearningConfig {
  enabled: boolean;
  onToggle: () => void;
  autoAdvance?: boolean;
  onToggleAutoAdvance?: () => void;
  showTranscript?: boolean;
  onToggleTranscript?: () => void;
  hideAutoSwitch?: boolean;
}

interface ToolsMenuButtonProps {
  variant?: 'default' | 'overlay';
  compact?: boolean;
  showRecBadge?: boolean;
  showFullscreenButton?: boolean;
  label?: string;
  elearning?: ToolsElearningConfig;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function ToolsMenuButton({
  variant = 'default',
  compact = false,
  showRecBadge = true,
  showFullscreenButton = true,
  label = 'Outils',
  elearning,
}: ToolsMenuButtonProps) {
  const {
    fullscreenAuto,
    toggleFullscreenAuto,
    isFullscreen,
    toggleFullscreenManual,
    recorderEnabled,
    toggleRecorderEnabled,
    status,
    elapsedSec,
    startStudioRecording,
    startDisplayRecording,
    pauseRecording,
    resumeRecording,
    stopAndSaveRecording,
    videos,
    setLibraryOpen,
    switchSettings,
    setSettingsModalOpen,
  } = useScreenRecorder();
  const { liveEnabled, toggleLiveEnabled, selectedModel, setSelectedModel } = useGeminiLive();
  const { themeId, themeDef, themes, setThemeId } = useTheme();
  const { openDemo, isOpen: demoOpen } = useProductDemo();
  const nav = useAppNavigation();
  const {
    settings: ciaSettings,
    toggleSetting: toggleCiaSetting,
    setResultModeQcm,
    setResultModeExamenBlanc,
    setElearningMediaModeCia,
    notes: ciaNotes,
    openNoteComposer,
    chronoRunning,
    chronoElapsedSec,
    toggleChrono,
    resetChrono,
    commitChronoSession,
  } = useCiaToolbox();

  const [open, setOpen] = useState(false);
  const [themesExpanded, setThemesExpanded] = useState(false);
  const [toolboxExpanded, setToolboxExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      setThemesExpanded(false);
      setToolboxExpanded(false);
      return;
    }
    const handleMouseDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open]);

  const isOverlay = variant === 'overlay';
  const hasActiveStatus =
    liveEnabled ||
    Boolean(elearning?.enabled) ||
    themeId !== 'normal' ||
    recorderEnabled;

  const lightThemes = themes.filter((t) => t.polarity === 'light');
  const darkThemes = themes.filter((t) => t.polarity === 'dark');

  const triggerClassName = isOverlay
    ? `inline-flex items-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
      } ${
        open || liveEnabled || Boolean(elearning?.enabled)
          ? 'border-[#ec4899] bg-[#ec4899]/15 text-[#f5f5f5]'
          : 'border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5] hover:border-[#ec4899]'
      }`
    : `inline-flex items-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2 sm:text-sm sm:px-3.5'
      } ${
        open || liveEnabled || Boolean(elearning?.enabled)
          ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
          : 'border-slate-200 bg-white text-slate-700 hover:border-[#8B0000]/40 hover:bg-rose-50/50 hover:text-[#8B0000]'
      }`;

  const fullscreenBtnClassName = isOverlay
    ? `inline-flex items-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
      } ${
        isFullscreen
          ? 'border-[#ec4899] bg-[#ec4899]/15 text-[#f5f5f5]'
          : 'border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5] hover:border-[#ec4899]'
      }`
    : `inline-flex items-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2 sm:text-sm sm:px-3.5'
      } ${
        isFullscreen
          ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
          : 'border-slate-200 bg-white text-slate-700 hover:border-[#8B0000]/40 hover:bg-rose-50/50 hover:text-[#8B0000]'
      }`;

  const menuClassName = isOverlay
    ? 'absolute right-0 top-full z-[95] mt-1.5 w-76 max-h-[80vh] overflow-y-auto rounded-xl border border-[#2c2c2c] bg-[#1e1e1e] p-1.5 text-[#f5f5f5] shadow-2xl'
    : 'absolute right-0 top-full z-[95] mt-1.5 w-76 max-h-[80vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl ring-1 ring-slate-900/10';

  const rowClassName = isOverlay
    ? 'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:bg-[#2c2c2c] cursor-pointer'
    : 'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#8B0000] cursor-pointer';

  const subSectionCls = isOverlay
    ? 'mx-1 mb-1 mt-0.5 rounded-lg border border-[#2c2c2c] bg-[#141414]/80 p-1.5'
    : 'mx-1 mb-1 mt-0.5 rounded-lg border border-slate-100 bg-slate-50/70 p-1.5';

  const dividerCls = isOverlay ? 'my-1 border-t border-[#2c2c2c]' : 'my-1 border-t border-slate-100';
  const accentIconColor = isOverlay ? 'text-[#ec4899]' : 'text-[#8B0000]';
  const activeSwitchBg = isOverlay ? 'bg-[#ec4899]' : 'bg-[#8B0000]';
  const inactiveSwitchBg = isOverlay ? 'bg-[#3f3f46]' : 'bg-slate-300';
  const isRecActive = status === 'recording' || status === 'paused';

  const renderThemeOption = (item: ThemeDefinition) => {
    const isActive = item.id === themeId;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setThemeId(item.id)}
        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
          isOverlay
            ? isActive
              ? 'bg-[#ec4899]/15 font-semibold text-[#ec4899]'
              : 'text-[#d4d4d4] hover:bg-[#2c2c2c] hover:text-white'
            : isActive
              ? 'bg-rose-50 font-semibold text-[#8B0000]'
              : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            className="h-3.5 w-3.5 shrink-0 rounded-full border shadow-xs"
            style={{
              backgroundColor: item.dotColor,
              borderColor: item.dotBorder,
            }}
          />
          <span className="truncate">{item.label}</span>
        </span>
        {isActive && <Check className={`h-3.5 w-3.5 shrink-0 ${accentIconColor}`} />}
      </button>
    );
  };

  return (
    <div data-demo-id="comp-tools-bar" className="flex items-center gap-1.5 shrink-0">
      {showRecBadge &&
        switchSettings.screenRecorder.visible &&
        recorderEnabled &&
        isRecActive && (
          <button
            type="button"
            onClick={() => void stopAndSaveRecording()}
            title="Arrêter et sauvegarder l'enregistrement vidéo"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="h-3 w-3" />
            <span className="tabular-nums">REC {formatSeconds(elapsedSec)}</span>
          </button>
        )}

      <div ref={containerRef} className="relative">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          title="Outils (E-learning, Live Gemini, Thèmes, Vidéos, Screen Recorder, Product Demo, Paramètres)"
          className={triggerClassName}
        >
          <SlidersHorizontal className={`h-3.5 w-3.5 shrink-0 ${accentIconColor}`} />
          <span>{label}</span>
          {hasActiveStatus && (
            <span
              className="inline-block h-2 w-2 shrink-0 rounded-full border"
              style={{
                backgroundColor:
                  themeId !== 'normal'
                    ? themeDef.dotColor
                    : isOverlay
                      ? '#ec4899'
                      : '#8B0000',
                borderColor: themeId !== 'normal' ? themeDef.dotBorder : 'transparent',
              }}
              title={`Thème : ${themeDef.label}`}
            />
          )}
          <ChevronDown
            className={`h-3.5 w-3.5 opacity-75 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {open && (
          <div
            role="menu"
            aria-label="Menu des outils"
            data-demo-id="sub-tools-popover"
            className={menuClassName}
          >
            {/* Section E-learning (si applicable à la fenêtre courante) */}
            {elearning && switchSettings.elearning.visible && (
              <>
                <button
                  type="button"
                  role="switch"
                  aria-checked={elearning.enabled}
                  onClick={elearning.onToggle}
                  className={rowClassName}
                >
                  <span className="inline-flex items-center gap-2">
                    <Headphones className={`h-3.5 w-3.5 ${accentIconColor}`} />
                    <span>E-learning</span>
                  </span>
                  <span
                    className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                      elearning.enabled ? activeSwitchBg : inactiveSwitchBg
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        elearning.enabled ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                </button>

                {elearning.enabled &&
                  !elearning.hideAutoSwitch &&
                  switchSettings.autoSlide.visible &&
                  elearning.onToggleAutoAdvance && (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(elearning.autoAdvance)}
                      onClick={elearning.onToggleAutoAdvance}
                      className={rowClassName}
                    >
                      <span className="pl-5 text-[11px]">Défilement auto slides</span>
                      <span
                        className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                          elearning.autoAdvance ? activeSwitchBg : inactiveSwitchBg
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                            elearning.autoAdvance ? 'translate-x-3.5' : 'translate-x-0.5'
                          }`}
                        />
                      </span>
                    </button>
                  )}

                {elearning.enabled && elearning.onToggleTranscript && (
                  <button
                    type="button"
                    onClick={elearning.onToggleTranscript}
                    className={rowClassName}
                  >
                    <span className="inline-flex items-center gap-2 pl-5 text-[11px]">
                      <FileText className={`h-3 w-3 ${accentIconColor}`} />
                      <span>Script audio</span>
                    </span>
                    <span
                      className={`text-[10px] font-semibold ${
                        elearning.showTranscript
                          ? accentIconColor
                          : isOverlay
                            ? 'text-[#a8a8a8]'
                            : 'text-slate-400'
                      }`}
                    >
                      {elearning.showTranscript ? 'Affiché' : 'Masqué'}
                    </span>
                  </button>
                )}

                <div className={dividerCls} />
              </>
            )}

            {/* Live Gemini + Modèle */}
            {switchSettings.geminiLive.visible && (
              <>
                <button
                  type="button"
                  role="switch"
                  aria-checked={liveEnabled}
                  onClick={toggleLiveEnabled}
                  className={rowClassName}
                >
                  <span className="inline-flex items-center gap-2">
                    <Radio className={`h-3.5 w-3.5 ${accentIconColor}`} />
                    <span>Live Gemini</span>
                  </span>
                  <span
                    className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                      liveEnabled ? activeSwitchBg : inactiveSwitchBg
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        liveEnabled ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                </button>

                {liveEnabled && (
                  <div className="px-2 pb-1.5 pt-0.5">
                    <select
                      aria-label="Modèle Gemini Live"
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value as GeminiLiveModelProfile)}
                      className={`w-full rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors focus:outline-none ${
                        isOverlay
                          ? 'border-[#2c2c2c] bg-[#141414]/80 text-[#f5f5f5] focus:border-[#ec4899]'
                          : 'border-slate-200 bg-slate-50 text-slate-800 focus:border-[#8B0000]'
                      }`}
                    >
                      {GEMINI_LIVE_MODEL_OPTIONS.map((opt) => (
                        <option
                          key={opt.id}
                          value={opt.id}
                          className={
                            isOverlay ? 'bg-[#1e1e1e] text-white' : 'bg-white text-slate-900'
                          }
                        >
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            {/* Thèmes */}
            <div>
              <button
                type="button"
                aria-expanded={themesExpanded}
                onClick={() => setThemesExpanded((prev) => !prev)}
                className={rowClassName}
              >
                <span className="inline-flex items-center gap-2">
                  <Palette className={`h-3.5 w-3.5 ${accentIconColor}`} />
                  <span>Thèmes</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border shadow-xs"
                    style={{
                      backgroundColor: themeDef.dotColor,
                      borderColor: themeDef.dotBorder,
                    }}
                  />
                  <span
                    className={`max-w-[90px] truncate text-[11px] font-medium ${
                      isOverlay ? 'text-[#a8a8a8]' : 'text-slate-500'
                    }`}
                  >
                    {themeDef.label}
                  </span>
                  {themesExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                  )}
                </span>
              </button>

              {themesExpanded && (
                <div className={`${subSectionCls} max-h-56 space-y-2 overflow-y-auto`}>
                  <div>
                    <p
                      className={`px-2 pb-1 text-[10px] font-bold tracking-wide uppercase ${
                        isOverlay ? 'text-[#a8a8a8]' : 'text-slate-400'
                      }`}
                    >
                      Clairs
                    </p>
                    <div className="space-y-0.5">{lightThemes.map(renderThemeOption)}</div>
                  </div>
                  <div>
                    <p
                      className={`px-2 pb-1 text-[10px] font-bold tracking-wide uppercase ${
                        isOverlay ? 'text-[#a8a8a8]' : 'text-slate-400'
                      }`}
                    >
                      Sombres
                    </p>
                    <div className="space-y-0.5">{darkThemes.map(renderThemeOption)}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Screen Recorder & Vidéos YouTube */}
            {switchSettings.screenRecorder.visible && (
              <>
                <div className={dividerCls} />

                <button
                  type="button"
                  role="switch"
                  aria-checked={recorderEnabled}
                  onClick={toggleRecorderEnabled}
                  className={rowClassName}
                >
                  <span className="inline-flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        status === 'recording'
                          ? 'animate-pulse bg-rose-500'
                          : status === 'paused'
                            ? 'bg-amber-400'
                            : recorderEnabled
                              ? isOverlay
                                ? 'bg-[#ec4899]'
                                : 'bg-[#8B0000]'
                              : 'bg-slate-400'
                      }`}
                    />
                    <span>Screen Recorder</span>
                  </span>
                  <span
                    className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                      recorderEnabled ? activeSwitchBg : inactiveSwitchBg
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        recorderEnabled ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                </button>

                {recorderEnabled && (
                  <div className="flex flex-wrap items-center gap-1.5 px-2 py-1.5">
                    {isRecActive ? (
                      <>
                        <button
                          type="button"
                          onClick={status === 'paused' ? resumeRecording : pauseRecording}
                          className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            isOverlay
                              ? 'border-[#2c2c2c] bg-[#141414] text-[#f5f5f5] hover:border-[#ec4899]'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#8B0000]'
                          }`}
                        >
                          {status === 'paused' ? (
                            <>
                              <Play className="h-3 w-3" />
                              <span>Reprendre</span>
                            </>
                          ) : (
                            <>
                              <Pause className="h-3 w-3" />
                              <span>Pause</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            void stopAndSaveRecording();
                          }}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#8B0000] px-2 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#700000] whitespace-nowrap cursor-pointer"
                        >
                          <Save className="h-3 w-3" />
                          <span>Sauvegarder</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            void startStudioRecording();
                          }}
                          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-bold text-white transition-colors whitespace-nowrap cursor-pointer ${
                            isOverlay
                              ? 'bg-[#ec4899] hover:bg-[#db2777]'
                              : 'bg-[#8B0000] hover:bg-[#700000]'
                          }`}
                        >
                          <span className="h-2 w-2 rounded-full bg-white" />
                          <span>Démarrer REC</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            void startDisplayRecording();
                          }}
                          title="Capturer tout l'écran ou un onglet via le sélecteur système"
                          className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            isOverlay
                              ? 'border-[#2c2c2c] bg-[#141414] text-[#f5f5f5] hover:border-[#ec4899]'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#8B0000]'
                          }`}
                        >
                          <Monitor className={`h-3 w-3 ${accentIconColor}`} />
                          <span>Écran OS</span>
                        </button>
                      </>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setLibraryOpen(true);
                  }}
                  className={rowClassName}
                >
                  <span className="inline-flex items-center gap-2">
                    <Film className={`h-3.5 w-3.5 ${accentIconColor}`} />
                    <span>Vidéos</span>
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                      isOverlay ? 'bg-[#2c2c2c] text-[#d4d4d4]' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {videos.length}
                  </span>
                </button>
              </>
            )}

            <div className={dividerCls} />

            {/* Plein écran Auto */}
            {switchSettings.fullscreenAuto.visible && (
              <label className={rowClassName}>
                <input
                  type="checkbox"
                  checked={fullscreenAuto}
                  onChange={toggleFullscreenAuto}
                  className="sr-only"
                />
                <span>Plein écran Auto</span>
                <span
                  className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                    fullscreenAuto ? activeSwitchBg : inactiveSwitchBg
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                      fullscreenAuto ? 'translate-x-3.5' : 'translate-x-0.5'
                    }`}
                  />
                </span>
              </label>
            )}

            {/* Toolbox CIA (Enregistrement Cours, QCM, Examen Blanc, Chronomètre & Dashboard) */}
            <div>
              <button
                type="button"
                aria-expanded={toolboxExpanded}
                onClick={() => setToolboxExpanded((prev) => !prev)}
                className={rowClassName}
              >
                <span className="inline-flex items-center gap-2">
                  <BarChart3 className={`h-3.5 w-3.5 ${accentIconColor}`} />
                  <span>Toolbox CIA</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-semibold tabular-nums ${
                      ciaSettings.recordCours ||
                      ciaSettings.recordQcm ||
                      ciaSettings.recordExamenBlanc ||
                      ciaSettings.recordChronometre
                        ? accentIconColor
                        : isOverlay
                          ? 'text-[#a8a8a8]'
                          : 'text-slate-400'
                    }`}
                  >
                    {[
                      ciaSettings.recordCours,
                      ciaSettings.recordQcm,
                      ciaSettings.recordExamenBlanc,
                      ciaSettings.recordChronometre,
                    ].filter(Boolean).length}
                    /4
                  </span>
                  {toolboxExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                  )}
                </span>
              </button>

              {toolboxExpanded && (
                <div className={`${subSectionCls} space-y-1`}>
                  {(
                    [
                      { key: 'recordCours', label: 'Session Cours' },
                      { key: 'recordQcm', label: 'Session QCM' },
                      { key: 'recordExamenBlanc', label: 'Examen Blanc' },
                      { key: 'recordChronometre', label: 'Chronomètre (collecte temps)' },
                    ] as const
                  ).map((item) => {
                    const active = ciaSettings[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="switch"
                        aria-checked={active}
                        onClick={() => toggleCiaSetting(item.key)}
                        className={rowClassName}
                      >
                        <span className="text-[11px]">{item.label}</span>
                        <span
                          className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                            active ? activeSwitchBg : inactiveSwitchBg
                          }`}
                        >
                          <span
                            className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                              active ? 'translate-x-3.5' : 'translate-x-0.5'
                            }`}
                          />
                        </span>
                      </button>
                    );
                  })}

                  {ciaSettings.recordChronometre && (
                    <div
                      className={`mt-1 rounded-lg border px-2.5 py-2 ${
                        isOverlay
                          ? 'border-[#2c2c2c] bg-[#1e1e1e]'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide opacity-80">
                          <Timer className={`h-3 w-3 ${accentIconColor}`} />
                          <span>Chrono révision</span>
                        </span>
                        <span className="font-mono text-xs font-bold tabular-nums">
                          {formatSeconds(chronoElapsedSec)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={toggleChrono}
                          className={`inline-flex flex-1 items-center justify-center gap-1 rounded px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                            chronoRunning
                              ? 'bg-[#8B0000] text-white'
                              : isOverlay
                                ? 'bg-[#2c2c2c] text-[#f5f5f5] hover:bg-[#3f3f46]'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {chronoRunning ? (
                            <>
                              <Pause className="h-2.5 w-2.5" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-2.5 w-2.5" />
                              <span>{chronoElapsedSec > 0 ? 'Reprendre' : 'Démarrer'}</span>
                            </>
                          )}
                        </button>
                        {chronoElapsedSec > 0 && (
                          <>
                            <button
                              type="button"
                              onClick={() => commitChronoSession()}
                              title="Enregistrer le temps dans Dashboard CIA"
                              className={`inline-flex items-center justify-center gap-1 rounded px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                                isOverlay
                                  ? 'bg-[#ec4899] text-white'
                                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
                              }`}
                            >
                              <Save className="h-2.5 w-2.5" />
                              <span>Log</span>
                            </button>
                            <button
                              type="button"
                              onClick={resetChrono}
                              title="Réinitialiser le chronomètre"
                              className={`inline-flex items-center justify-center rounded p-1 text-[10px] cursor-pointer ${
                                isOverlay
                                  ? 'text-[#a8a8a8] hover:bg-[#2c2c2c] hover:text-white'
                                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                              }`}
                            >
                              <RotateCcw className="h-2.5 w-2.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Mode résultat : QCM vs Examen Blanc */}
                  <div
                    className={`mt-1.5 space-y-1.5 rounded-lg border px-2.5 py-2 ${
                      isOverlay
                        ? 'border-[#2c2c2c] bg-[#1e1e1e]'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <p
                      className={`text-[10px] font-bold uppercase tracking-wide ${
                        isOverlay ? 'text-[#a8a8a8]' : 'text-slate-500'
                      }`}
                    >
                      Mode résultat
                    </p>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium">QCM</span>
                        <div
                          className={`inline-flex rounded-md p-0.5 text-[10px] font-semibold ${
                            isOverlay ? 'bg-[#141414]' : 'bg-slate-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setResultModeQcm('immediatement')}
                            className={`rounded px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                              ciaSettings.resultModeQcm === 'immediatement'
                                ? isOverlay
                                  ? 'bg-[#ec4899] text-white'
                                  : 'bg-[#8B0000] text-white'
                                : isOverlay
                                  ? 'text-[#a8a8a8] hover:text-white'
                                  : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Immédiat
                          </button>
                          <button
                            type="button"
                            onClick={() => setResultModeQcm('plus_tard')}
                            className={`rounded px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                              ciaSettings.resultModeQcm === 'plus_tard'
                                ? isOverlay
                                  ? 'bg-[#ec4899] text-white'
                                  : 'bg-[#8B0000] text-white'
                                : isOverlay
                                  ? 'text-[#a8a8a8] hover:text-white'
                                  : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Plus tard
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium">Examen Blanc</span>
                        <div
                          className={`inline-flex rounded-md p-0.5 text-[10px] font-semibold ${
                            isOverlay ? 'bg-[#141414]' : 'bg-slate-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setResultModeExamenBlanc('plus_tard')}
                            className={`rounded px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                              ciaSettings.resultModeExamenBlanc === 'plus_tard'
                                ? isOverlay
                                  ? 'bg-[#ec4899] text-white'
                                  : 'bg-[#8B0000] text-white'
                                : isOverlay
                                  ? 'text-[#a8a8a8] hover:text-white'
                                  : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Plus tard
                          </button>
                          <button
                            type="button"
                            onClick={() => setResultModeExamenBlanc('immediatement')}
                            className={`rounded px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                              ciaSettings.resultModeExamenBlanc === 'immediatement'
                                ? isOverlay
                                  ? 'bg-[#ec4899] text-white'
                                  : 'bg-[#8B0000] text-white'
                                : isOverlay
                                  ? 'text-[#a8a8a8] hover:text-white'
                                  : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Immédiat
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mode E-learning CIA (Audio / Vidéo & Défilement auto) */}
                  <div
                    className={`mt-1.5 space-y-1.5 rounded-lg border px-2.5 py-2 ${
                      isOverlay
                        ? 'border-[#2c2c2c] bg-[#1e1e1e]'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-[10px] font-bold uppercase tracking-wide ${
                          isOverlay ? 'text-[#a8a8a8]' : 'text-slate-500'
                        }`}
                      >
                        E-learning CIA
                      </p>
                      <div
                        className={`inline-flex rounded-md p-0.5 text-[10px] font-semibold ${
                          isOverlay ? 'bg-[#141414]' : 'bg-slate-100'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setElearningMediaModeCia('audio')}
                          className={`rounded px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                            ciaSettings.elearningMediaModeCia === 'audio'
                              ? isOverlay
                                ? 'bg-[#ec4899] text-white'
                                : 'bg-[#8B0000] text-white'
                              : isOverlay
                                ? 'text-[#a8a8a8] hover:text-white'
                                : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Audio
                        </button>
                        <button
                          type="button"
                          onClick={() => setElearningMediaModeCia('video')}
                          title="Mode Vidéo CIA (bientôt disponible — lecture audio + schémas animés en attendant)"
                          className={`rounded px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                            ciaSettings.elearningMediaModeCia === 'video'
                              ? isOverlay
                                ? 'bg-[#ec4899] text-white'
                                : 'bg-[#8B0000] text-white'
                              : isOverlay
                                ? 'text-[#a8a8a8] hover:text-white'
                                : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Vidéo (bientôt)
                        </button>
                      </div>
                    </div>

                    {(
                      [
                        { key: 'elearningAudioCia', label: 'Audio guidé CIA' },
                        { key: 'elearningAutoAdvanceCia', label: 'Défilement auto fiches' },
                        { key: 'elearningTranscriptCia', label: 'Script audio CIA' },
                      ] as const
                    ).map((item) => {
                      const active = ciaSettings[item.key];
                      return (
                        <button
                          key={item.key}
                          type="button"
                          role="switch"
                          aria-checked={active}
                          onClick={() => toggleCiaSetting(item.key)}
                          className={rowClassName}
                        >
                          <span className="text-[11px]">{item.label}</span>
                          <span
                            className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                              active ? activeSwitchBg : inactiveSwitchBg
                            }`}
                          >
                            <span
                              className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                                active ? 'translate-x-3.5' : 'translate-x-0.5'
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Bouton Note + Mes Notes */}
                  <div className={`space-y-0.5 pt-1 ${dividerCls}`}>
                    <button
                      type="button"
                      onClick={() => {
                        const pageId = nav?.currentPageId ?? 'sommaire';
                        const inferredSource =
                          pageId === 'examen-blanc-cia'
                            ? 'examen-blanc'
                            : pageId === 'qcm'
                              ? 'qcm'
                              : pageId.startsWith('chapter:') ||
                                  pageId === 'examen-cia-statique' ||
                                  pageId === 'examen-cia-dynamique'
                                ? 'cours'
                                : 'libre';
                        setOpen(false);
                        openNoteComposer({
                          sourceType: inferredSource,
                          partie:
                            inferredSource === 'examen-blanc'
                              ? 'Partie 1 — Fondamentaux'
                              : inferredSource === 'qcm'
                                ? 'QCM & Évaluation'
                                : 'Formation E-audit / CIA',
                          section: nav?.currentPageLabel ?? 'E-audit learning',
                          titre: nav?.currentPageLabel ?? '',
                        });
                      }}
                      className={rowClassName}
                    >
                      <span className="inline-flex items-center gap-2 text-[11px]">
                        <StickyNote className={`h-3 w-3 ${accentIconColor}`} />
                        <span>Note (prise de notes)</span>
                      </span>
                      <span
                        className={`text-[10px] font-semibold ${
                          isOverlay ? 'text-[#ec4899]' : 'text-[#8B0000]'
                        }`}
                      >
                        + Ajouter
                      </span>
                    </button>

                    {nav && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          nav.goToNotes();
                        }}
                        className={rowClassName}
                      >
                        <span className="inline-flex items-center gap-2 text-[11px]">
                          <StickyNote className={`h-3 w-3 ${accentIconColor}`} />
                          <span>Mes Notes</span>
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                            isOverlay ? 'bg-[#2c2c2c] text-[#d4d4d4]' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {ciaNotes.length}
                        </span>
                      </button>
                    )}
                  </div>

                  {nav && (
                    <div className={`space-y-0.5 pt-1 ${dividerCls}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          nav.goToExamenBlancCia(true);
                        }}
                        className={rowClassName}
                      >
                        <span className="inline-flex items-center gap-2 text-[11px]">
                          <Timer className={`h-3 w-3 ${accentIconColor}`} />
                          <span>Examen Blanc (125 Q)</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          nav.goToDashboardCia();
                        }}
                        className={rowClassName}
                      >
                        <span className="inline-flex items-center gap-2 text-[11px]">
                          <BarChart3 className={`h-3 w-3 ${accentIconColor}`} />
                          <span>Ouvrir Dashboard CIA</span>
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Product Demo Tour */}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openDemo();
              }}
              className={rowClassName}
            >
              <span className="inline-flex items-center gap-2">
                <Compass className={`h-3.5 w-3.5 ${accentIconColor}`} />
                <span>Product Demo Tour</span>
              </span>
              {demoOpen && (
                <span className={`text-[10px] font-semibold ${accentIconColor}`}>Actif</span>
              )}
            </button>

            {/* Paramètres des switchs */}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSettingsModalOpen(true);
              }}
              className={rowClassName}
            >
              <span className="inline-flex items-center gap-2">
                <Settings className={`h-3.5 w-3.5 ${accentIconColor}`} />
                <span>Paramètres</span>
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Bouton Plein écran / Mode normal toujours accessible directement */}
      {showFullscreenButton && switchSettings.fullscreenManual.visible && (
        <button
          type="button"
          role="switch"
          aria-checked={isFullscreen}
          data-demo-id="btn-fullscreen-normal"
          onClick={toggleFullscreenManual}
          title={
            isFullscreen
              ? 'Désactiver le plein écran (mode normal)'
              : 'Activer le mode plein écran'
          }
          aria-label={isFullscreen ? 'Mode normal' : 'Plein écran'}
          className={fullscreenBtnClassName}
        >
          {isFullscreen ? (
            <Minimize2 className={`h-3.5 w-3.5 shrink-0 ${accentIconColor}`} />
          ) : (
            <Maximize2 className={`h-3.5 w-3.5 shrink-0 ${accentIconColor}`} />
          )}
          <span className="hidden sm:inline">
            {isFullscreen ? 'Mode normal' : 'Plein écran'}
          </span>
        </button>
      )}
    </div>
  );
}
