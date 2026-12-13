import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Presentation,
  Table2,
  Terminal,
  X,
} from 'lucide-react';
import { useAtelier } from '../contexts/AtelierContext';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import {
  ELEARNING_HERO_DATA,
  ELEARNING_HERO_STEPS_DATA,
  getElearningAudioUrl,
  getHeroSlideElearning,
  getHeroStepElearning,
} from '../data/elearningData';
import { HERO_SLIDES, HeroExplorerStep } from '../data/heroSlidesData';
import {
  MISSION_STEP_DATA_MAP,
} from '../data/missionStepData';
import type { GeneratedCommand } from '../types/execution';
import { SlideAudioTrack, useSlideAudioPlayer } from '../hooks/useSlideAudioPlayer';
import { HeroAtelierWorkspace } from './atelier/HeroAtelierWorkspace';
import { ElearningAudioBar } from './ElearningAudioBar';
import { CommandExecutionView } from './execution/CommandExecutionView';
import { MissionStepDataView } from './MissionStepDataView';
import { PageNavigationTabs } from './PageNavigationTabs';
import { ToolsMenuButton } from './ToolsMenuButton';

export type HeroTab = 'presentation' | 'atelier-live' | 'atelier-pratique';

const HERO_ATELIER_PRATIQUE_COMMANDS: GeneratedCommand[] = Object.entries(
  MISSION_STEP_DATA_MAP
).map(([id, data]) => ({
  stepId: id,
  title: data.rootTitle,
  commandText: data.command,
}));

export interface HeroNavigationRequest {
  slideIndex: number;
  openExplorer: boolean;
  stepIndex?: number;
  initialTab?: HeroTab;
  nonce: number;
}

interface PageHeroOverlayProps {
  isOpen: boolean;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onClose: () => void;
  navigationRequest?: HeroNavigationRequest | null;
  onTabChange?: (tab: HeroTab) => void;
}

export function PageHeroOverlay({
  isOpen,
  theme = 'dark',
  onClose,
  navigationRequest = null,
  onTabChange,
}: PageHeroOverlayProps) {
  const {
    isFullscreen,
    toggleFullscreenManual,
    applyAutoFullscreenForView,
    registerFullscreenHost,
    updateRecordingContext,
    switchSettings,
  } = useScreenRecorder();

  const { state: atelierState } = useAtelier();

  const [slideIndex, setSlideIndex] = useState(0);
  const [heroTab, setHeroTab] = useState<HeroTab>('presentation');
  const [explorerOpen, setExplorerOpen] = useState(false);

  const isPresentation = heroTab === 'presentation';
  const isAtelierLive = heroTab === 'atelier-live';
  const isAtelierPratique = heroTab === 'atelier-pratique';
  const [explorerSlideIndex, setExplorerSlideIndex] = useState(0);
  const [explorerStepIndex, setExplorerStepIndex] = useState(0);
  const [copiedStepCommand, setCopiedStepCommand] = useState(false);
  const [elearningEnabled, setElearningEnabled] = useState(
    () => switchSettings.elearning.defaultEnabled
  );
  const [autoAdvance, setAutoAdvance] = useState(
    () => switchSettings.autoSlide.defaultEnabled
  );
  const [showTranscript, setShowTranscript] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const detailScrollRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setElearningEnabled(switchSettings.elearning.defaultEnabled);
      setAutoAdvance(switchSettings.autoSlide.defaultEnabled);
    }
  }, [
    isOpen,
    switchSettings.elearning.defaultEnabled,
    switchSettings.autoSlide.defaultEnabled,
  ]);

  const totalSlides = HERO_SLIDES.length;

  useEffect(() => {
    if (!isOpen || !navigationRequest) return;
    const clampedSlide = Math.max(0, Math.min(totalSlides - 1, navigationRequest.slideIndex));
    const maxStep = Math.max(0, (HERO_SLIDES[clampedSlide]?.explorerSteps.length ?? 1) - 1);
    const clampedStep = Math.max(0, Math.min(maxStep, navigationRequest.stepIndex ?? 0));
    setHeroTab(navigationRequest.initialTab ?? 'presentation');
    setSlideIndex(clampedSlide);
    setExplorerSlideIndex(clampedSlide);
    setExplorerStepIndex(clampedStep);
    setExplorerOpen(navigationRequest.openExplorer);
  }, [isOpen, navigationRequest, totalSlides]);

  useEffect(() => {
    if (isOpen) {
      onTabChange?.(heroTab);
    }
  }, [isOpen, heroTab, onTabChange]);
  const activeSlide = HERO_SLIDES[slideIndex] ?? HERO_SLIDES[0];
  const explorerSlide = HERO_SLIDES[explorerSlideIndex] ?? HERO_SLIDES[0];
  const activeExplorerStep: HeroExplorerStep | undefined =
    explorerSlide.explorerSteps[explorerStepIndex];

  const mainSlideElearning = getHeroSlideElearning(activeSlide.id);
  const mainTrack: SlideAudioTrack | null = useMemo(() => {
    if (!mainSlideElearning) return null;
    return {
      id: mainSlideElearning.id,
      title: mainSlideElearning.page_titre,
      audioUrl: getElearningAudioUrl(ELEARNING_HERO_DATA, mainSlideElearning),
      speechText: mainSlideElearning.script_audio,
      targetDurationSec: mainSlideElearning.duree_cible_secondes,
    };
  }, [mainSlideElearning]);

  const explorerStepElearning = activeExplorerStep
    ? getHeroStepElearning(explorerSlide.id, activeExplorerStep.title)
    : undefined;
  const explorerTrack: SlideAudioTrack | null = useMemo(() => {
    if (!explorerStepElearning) return null;
    return {
      id: explorerStepElearning.id,
      title: explorerStepElearning.page_titre,
      audioUrl: getElearningAudioUrl(ELEARNING_HERO_STEPS_DATA, explorerStepElearning),
      speechText: explorerStepElearning.script_audio,
      targetDurationSec: explorerStepElearning.duree_cible_secondes,
    };
  }, [explorerStepElearning]);

  const handleMainAudioEnded = useCallback(() => {
    setSlideIndex((prev) => (prev < totalSlides - 1 ? prev + 1 : prev));
  }, [totalSlides]);

  const handleExplorerAudioEnded = useCallback(() => {
    setExplorerStepIndex((prev) =>
      prev < explorerSlide.explorerSteps.length - 1 ? prev + 1 : prev
    );
  }, [explorerSlide.explorerSteps.length]);

  const mainPlayer = useSlideAudioPlayer({
    track: mainTrack,
    enabled: isOpen && !explorerOpen && isPresentation && elearningEnabled,
    autoAdvance,
    onEnded: handleMainAudioEnded,
  });

  const explorerPlayer = useSlideAudioPlayer({
    track: explorerTrack,
    enabled: isOpen && explorerOpen && elearningEnabled,
    autoAdvance,
    onEnded: handleExplorerAudioEnded,
  });

  const goToSlide = (target: number) => {
    const clamped = Math.max(0, Math.min(totalSlides - 1, target));
    setSlideIndex(clamped);
  };

  const openExplorer = (forSlideIdx: number) => {
    setExplorerSlideIndex(forSlideIdx);
    setExplorerStepIndex(0);
    setExplorerOpen(true);
  };

  const handleToggleFullscreen = useCallback(() => {
    toggleFullscreenManual();
  }, [toggleFullscreenManual]);

  useEffect(() => {
    if (isOpen) {
      applyAutoFullscreenForView();
      registerFullscreenHost(overlayRef.current);
    } else {
      registerFullscreenHost(null);
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    }
    return () => {
      registerFullscreenHost(null);
    };
  }, [isOpen, applyAutoFullscreenForView, registerFullscreenHost]);

  useEffect(() => {
    if (!isOpen) return;
    if (isAtelierLive) {
      updateRecordingContext('Page Hero · Atelier Live', `Écran : ${atelierState.screen}`);
    } else if (isAtelierPratique) {
      updateRecordingContext('Page Hero · Atelier pratique', 'Chat & Exécution des commandes');
    } else if (explorerOpen && activeExplorerStep) {
      updateRecordingContext('Page Hero · Étapes de mission', activeExplorerStep.title);
    } else {
      updateRecordingContext('Page Hero', activeSlide.tag);
    }
  }, [
    isOpen,
    isAtelierLive,
    isAtelierPratique,
    atelierState.screen,
    explorerOpen,
    activeExplorerStep,
    activeSlide.tag,
    updateRecordingContext,
  ]);

  const mainPlayerRef = useRef(mainPlayer);
  const explorerPlayerRef = useRef(explorerPlayer);
  mainPlayerRef.current = mainPlayer;
  explorerPlayerRef.current = explorerPlayer;

  useEffect(() => {
    const handleHeroMcpCommand = (event: Event) => {
      const detail = (event as CustomEvent<{ name?: string; args?: Record<string, unknown> }>)
        .detail;
      if (!detail || !detail.name) return;
      const args = detail.args ?? {};

      if (detail.name === 'hero_control') {
        const action = String(args.action || '');
        if (action === 'navigate_slide') {
          const targetIdx = Math.max(
            0,
            Math.min(totalSlides - 1, Number(args.slideIndex) || 0)
          );
          setHeroTab('presentation');
          setExplorerOpen(false);
          setSlideIndex(targetIdx);
        } else if (action === 'open_explorer') {
          const targetSlide = Math.max(
            0,
            Math.min(totalSlides - 1, Number(args.slideIndex) || slideIndex)
          );
          const stepsLen = HERO_SLIDES[targetSlide]?.explorerSteps.length ?? 1;
          const targetStep = Math.max(
            0,
            Math.min(stepsLen - 1, Number(args.stepIndex) || 0)
          );
          setHeroTab('presentation');
          setExplorerSlideIndex(targetSlide);
          setExplorerStepIndex(targetStep);
          setExplorerOpen(true);
        } else if (action === 'close_explorer') {
          setExplorerOpen(false);
        } else if (action === 'open_atelier') {
          setExplorerOpen(false);
          setHeroTab('atelier-live');
        } else if (action === 'open_atelier_pratique') {
          setExplorerOpen(false);
          setHeroTab('atelier-pratique');
        } else if (action === 'close_atelier') {
          setHeroTab('presentation');
        } else if (action === 'toggle_fullscreen') {
          handleToggleFullscreen();
        }
      } else if (detail.name === 'elearning_control') {
        const action = String(args.action || '');
        const activePlayer = explorerOpen
          ? explorerPlayerRef.current
          : mainPlayerRef.current;
        if (action === 'enable') {
          setElearningEnabled(true);
        } else if (action === 'disable') {
          setElearningEnabled(false);
        } else if (action === 'play') {
          setElearningEnabled(true);
          if (!activePlayer.isPlaying) {
            activePlayer.togglePlayPause();
          }
        } else if (action === 'pause') {
          if (activePlayer.isPlaying) {
            activePlayer.togglePlayPause();
          }
        } else if (action === 'restart') {
          setElearningEnabled(true);
          activePlayer.restart();
        } else if (action === 'toggle_auto_advance') {
          setAutoAdvance((prev) => !prev);
        }
      }
    };

    window.addEventListener('eaudit:hero-mcp-command', handleHeroMcpCommand);
    return () => window.removeEventListener('eaudit:hero-mcp-command', handleHeroMcpCommand);
  }, [explorerOpen, handleToggleFullscreen, slideIndex, totalSlides]);

  useEffect(() => {
    setCopiedStepCommand(false);
    if (detailScrollRef.current) {
      detailScrollRef.current.scrollTop = 0;
    }
  }, [explorerOpen, explorerSlideIndex, explorerStepIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      const isTyping =
        targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT';

      if (explorerOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setExplorerOpen(false);
        } else if (
          !isTyping &&
          e.key === 'ArrowRight' &&
          explorerStepIndex < explorerSlide.explorerSteps.length - 1
        ) {
          e.preventDefault();
          setExplorerStepIndex((prev) => prev + 1);
        } else if (!isTyping && e.key === 'ArrowLeft' && explorerStepIndex > 0) {
          e.preventDefault();
          setExplorerStepIndex((prev) => prev - 1);
        }
        return;
      }

      if (!isPresentation) {
        if (e.key === 'Escape' && !isTyping) {
          e.preventDefault();
          if (isFullscreen) {
            handleToggleFullscreen();
          } else {
            setHeroTab('presentation');
          }
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (isFullscreen) {
          handleToggleFullscreen();
        } else {
          onClose();
        }
      } else if (!isTyping && e.key === 'ArrowRight') {
        e.preventDefault();
        setSlideIndex((prev) => Math.min(totalSlides - 1, prev + 1));
      } else if (!isTyping && e.key === 'ArrowLeft') {
        e.preventDefault();
        setSlideIndex((prev) => Math.max(0, prev - 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    isPresentation,
    explorerOpen,
    explorerStepIndex,
    explorerSlide.explorerSteps.length,
    totalSlides,
    isFullscreen,
    handleToggleFullscreen,
    onClose,
  ]);

  if (!isOpen) return null;

  // Group explorer steps by phase while preserving order
  const groupedPhases: { phase: string; items: { step: HeroExplorerStep; index: number }[] }[] = [];
  explorerSlide.explorerSteps.forEach((step, idx) => {
    const lastGroup = groupedPhases[groupedPhases.length - 1];
    if (!lastGroup || lastGroup.phase !== step.phase) {
      groupedPhases.push({ phase: step.phase, items: [{ step, index: idx }] });
    } else {
      lastGroup.items.push({ step, index: idx });
    }
  });

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 overflow-y-auto bg-[#141414] text-[#f5f5f5] ${
        theme === 'light' ? 'theme-light-overlay' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Bienvenue sur E-audit Suite — Présentation Hero"
    >
      <div
        className={`mx-auto flex min-h-dvh flex-col items-center justify-between transition-all ${
          isFullscreen
            ? 'w-full max-w-none px-3 pt-2.5 pb-3 sm:px-6 sm:pt-3 sm:pb-4'
            : 'max-w-[1320px] px-4 pt-5 pb-8 sm:px-8 sm:pt-6'
        }`}
      >
        {/* Top Row: Mode Switcher + Navigation Tab + Centered Brand + Tools + Close */}
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <PageNavigationTabs
            variant="overlay"
            tabs={[
              {
                id: 'presentation',
                label: 'Présentation',
                icon: <Presentation className="h-3.5 w-3.5" />,
                active: isPresentation,
                onClick: () => {
                  setExplorerOpen(false);
                  setHeroTab('presentation');
                },
              },
              {
                id: 'atelier-live',
                label: 'Atelier Live',
                icon: <Table2 className="h-3.5 w-3.5" />,
                active: isAtelierLive,
                onClick: () => {
                  setExplorerOpen(false);
                  setHeroTab('atelier-live');
                },
              },
              {
                id: 'atelier-pratique',
                label: 'Atelier pratique',
                icon: <Terminal className="h-3.5 w-3.5" />,
                active: isAtelierPratique,
                onClick: () => {
                  setExplorerOpen(false);
                  setHeroTab('atelier-pratique');
                },
              },
            ]}
          />

          <div className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#f5f5f5]">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#8B0000] to-[#ec4899] text-base font-bold text-white">
              E
            </span>
            <span className="whitespace-nowrap">E-audit Suite</span>
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <ToolsMenuButton
              variant="overlay"
              elearning={{
                enabled: elearningEnabled,
                onToggle: () => setElearningEnabled((prev) => !prev),
                autoAdvance,
                onToggleAutoAdvance: () => setAutoAdvance((prev) => !prev),
                showTranscript,
                onToggleTranscript: () => setShowTranscript((prev) => !prev),
              }}
            />
            <button
              type="button"
              data-demo-id="btn-fermer-fenetre"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] hover:text-white whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" />
              <span>Fermer</span>
            </button>
          </div>
        </div>

        {isPresentation && (
          <>
            {/* Progress Bars */}
            <div
              className={`mt-2.5 flex w-full max-w-[520px] gap-2 transition-opacity ${
                explorerOpen ? 'pointer-events-none opacity-30' : ''
              }`}
              role="tablist"
              aria-label="Progression de la présentation"
            >
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === slideIndex}
                  aria-label={`${s.tag} (Étape ${idx + 1} sur ${totalSlides})`}
                  onClick={() => goToSlide(idx)}
                  className={`h-1.5 flex-1 cursor-pointer rounded-sm transition-colors ${
                    idx === slideIndex ? 'bg-[#f5f5f5]' : 'bg-[#3a3a3a] hover:bg-[#525252]'
                  }`}
                />
              ))}
            </div>

            <p
              className={`mt-1.5 text-xs font-medium text-[#a8a8a8] tabular-nums transition-opacity ${
                explorerOpen ? 'pointer-events-none opacity-30' : ''
              }`}
            >
              Étape {slideIndex + 1} sur {totalSlides}
            </p>
          </>
        )}

        {/* E-learning Audio-Slide Controls Bar */}
        <div
          className={`mt-2 w-full transition-opacity ${
            isFullscreen ? 'max-w-none' : !isPresentation ? 'max-w-[1400px]' : 'max-w-[1160px]'
          } ${explorerOpen ? 'pointer-events-none opacity-30' : ''}`}
        >
          <ElearningAudioBar
            compact={isFullscreen || !isPresentation}
            audioOnly
            elearningEnabled={elearningEnabled}
            onToggleElearning={() => setElearningEnabled((prev) => !prev)}
            autoAdvance={autoAdvance}
            onToggleAutoAdvance={() => setAutoAdvance((prev) => !prev)}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            player={mainPlayer}
            trackTitle={
              isAtelierLive
                ? `Atelier Live · ${atelierState.screen}`
                : isAtelierPratique
                  ? 'Atelier pratique · Chat E-Audit'
                  : activeSlide.tag
            }
            showTranscript={showTranscript}
            onToggleTranscript={() => setShowTranscript((prev) => !prev)}
          />

          {isPresentation && elearningEnabled && showTranscript && mainSlideElearning && (
            <div className="mt-2 rounded-xl border border-[#2c2c2c] bg-[#1e1e1e] px-4 py-2.5 text-xs leading-relaxed text-[#d4d4d4]">
              <span className="font-semibold text-[#ec4899]">
                Script présentation ({mainSlideElearning.page_titre}) :
              </span>{' '}
              {mainSlideElearning.script_audio}
            </div>
          )}
        </div>

        {isAtelierLive ? (
          <div
            data-demo-id="page-hero-atelier-live"
            className={`mt-2.5 flex w-full flex-1 flex-col ${
              isFullscreen
                ? 'h-[calc(100dvh-135px)] max-w-none'
                : 'h-[calc(100dvh-185px)] min-h-[480px] max-w-[1400px]'
            }`}
          >
            <HeroAtelierWorkspace
              onBackToPresentation={() => setHeroTab('presentation')}
              onCloseHero={onClose}
            />
          </div>
        ) : isAtelierPratique ? (
          <div
            data-demo-id="page-hero-atelier-pratique"
            className={`mt-2.5 flex w-full flex-1 min-h-0 flex-col ${
              isFullscreen
                ? 'h-[calc(100dvh-135px)] max-w-none'
                : 'h-[calc(100dvh-185px)] min-h-[540px] max-w-[1440px]'
            }`}
          >
            <div
              className={
                theme === 'dark'
                  ? 'dark flex h-full min-h-0 flex-col'
                  : 'flex h-full min-h-0 flex-col'
              }
            >
              <CommandExecutionView
                commands={HERO_ATELIER_PRATIQUE_COMMANDS}
                n8nBaseUrl="https://2dl3ntnj.rpcld.co"
                isDark={theme === 'dark'}
                defaultCommandsOpen={true}
                onBackToCommands={() => setHeroTab('presentation')}
              />
            </div>
          </div>
        ) : (
        <>
        {/* Main Carousel Stage */}
        <div
          className={`relative mt-2.5 flex w-full flex-1 min-h-0 flex-col ${
            isFullscreen ? 'max-w-none' : 'max-w-[1160px] justify-center'
          }`}
        >
          <button
            type="button"
            disabled={slideIndex === 0}
            onClick={() => goToSlide(slideIndex - 1)}
            aria-label="Diapositive précédente"
            className={`absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#2c2c2c] bg-[#1e1e1e]/90 text-[#f5f5f5] shadow-lg transition-colors md:inline-flex ${
              isFullscreen ? 'left-3 md:left-4' : '-left-2 md:-left-5'
            } ${
              slideIndex === 0
                ? 'cursor-not-allowed opacity-35'
                : 'hover:border-[#ec4899] hover:bg-[#ec4899] hover:text-white'
            } ${explorerOpen ? 'pointer-events-none opacity-30' : ''}`}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div
            data-demo-id="comp-hero-carousel"
            className={`flex flex-col overflow-hidden rounded-2xl border border-[#2c2c2c] bg-[#1e1e1e] ${
              isFullscreen ? 'flex-1 min-h-0' : ''
            }`}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const diff = e.changedTouches[0].clientX - touchStartX.current;
              if (Math.abs(diff) > 50) {
                goToSlide(slideIndex + (diff < 0 ? 1 : -1));
              }
              touchStartX.current = null;
            }}
          >
            <div
              className={`flex transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
                isFullscreen ? 'flex-1 min-h-0 items-stretch' : ''
              }`}
              style={{ transform: `translateX(-${slideIndex * 100}%)` }}
            >
              {HERO_SLIDES.map((slide, idx) => (
                <section
                  key={slide.id}
                  className={`grid w-full shrink-0 grid-cols-1 md:grid-cols-2 ${
                    isFullscreen
                      ? 'min-h-full md:min-h-[500px]'
                      : 'min-h-[420px] md:min-h-[465px]'
                  }`}
                >
                  <div className="relative min-h-[240px] bg-[#141414]">
                    <img
                      src={slide.imagePath}
                      alt={slide.imageAlt}
                      referrerPolicy="no-referrer"
                      className="h-60 w-full object-cover md:h-full"
                    />
                  </div>

                  <div
                    className={`flex flex-col justify-center ${
                      isFullscreen
                        ? 'gap-3.5 p-6 sm:p-10 lg:px-14'
                        : 'gap-2.5 p-5 sm:p-7 lg:px-10'
                    }`}
                  >
                    <span
                      className={`font-bold tracking-wider text-[#ec4899] uppercase ${
                        isFullscreen ? 'text-xs sm:text-sm' : 'text-xs'
                      }`}
                    >
                      {slide.tag}
                    </span>

                    <h2
                      className={`text-balance leading-tight font-bold text-[#f5f5f5] ${
                        isFullscreen
                          ? 'text-2xl sm:text-3xl lg:text-[34px]'
                          : 'text-xl sm:text-2xl lg:text-[27px]'
                      }`}
                    >
                      {slide.headline}
                    </h2>

                    <p
                      className={`leading-relaxed text-[#a8a8a8] ${
                        isFullscreen ? 'text-sm sm:text-base lg:text-[17px]' : 'text-sm'
                      }`}
                    >
                      {slide.description}
                    </p>

                    <ul className={isFullscreen ? 'space-y-2.5' : 'space-y-1.5'}>
                      {slide.bullets.map((item) => (
                        <li
                          key={item}
                          className={`flex items-start gap-2.5 leading-snug text-[#e5e5e5] ${
                            isFullscreen ? 'text-sm lg:text-base' : 'text-xs sm:text-sm'
                          }`}
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ec4899]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {slide.statValue && slide.statLabel && (
                      <div className="inline-flex items-baseline gap-2 self-start rounded-xl border border-[#2c2c2c] bg-[#141414]/60 px-4 py-2 text-xs text-[#a8a8a8] sm:text-sm">
                        <strong
                          className={`whitespace-nowrap font-bold text-[#f5f5f5] tabular-nums ${
                            isFullscreen ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                          }`}
                        >
                          {slide.statValue}
                        </strong>
                        <span>{slide.statLabel}</span>
                      </div>
                    )}

                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      {slide.showStartCta && (
                        <button
                          type="button"
                          onClick={onClose}
                          className={`rounded-lg bg-[#ec4899] font-bold text-white transition-colors hover:bg-[#db2777] whitespace-nowrap shrink-0 ${
                            isFullscreen
                              ? 'px-5 py-2.5 text-sm sm:px-6 sm:py-3'
                              : 'px-4 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm'
                          }`}
                        >
                          Commencer avec E-audit
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openExplorer(idx)}
                        className={`inline-flex items-center gap-2 rounded-lg border border-[#ec4899] font-bold text-[#f5f5f5] transition-colors hover:bg-[#ec4899] hover:text-white whitespace-nowrap shrink-0 ${
                          isFullscreen
                            ? 'px-5 py-2.5 text-xs sm:text-sm sm:py-3'
                            : 'px-4 py-2 text-xs sm:py-2.5'
                        }`}
                      >
                        <span>{slide.browseLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setExplorerOpen(false);
                          setHeroTab('atelier-live');
                        }}
                        className={`inline-flex items-center gap-2 rounded-lg border border-[#2c2c2c] bg-[#141414] font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] hover:text-white whitespace-nowrap shrink-0 ${
                          isFullscreen
                            ? 'px-4 py-2.5 text-xs sm:text-sm sm:py-3'
                            : 'px-3.5 py-2 text-xs sm:py-2.5'
                        }`}
                      >
                        <Table2 className="h-3.5 w-3.5 text-[#ec4899]" />
                        <span>Atelier Pratique Live</span>
                      </button>
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={slideIndex === totalSlides - 1}
            onClick={() => goToSlide(slideIndex + 1)}
            aria-label="Diapositive suivante"
            className={`absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#2c2c2c] bg-[#1e1e1e]/90 text-[#f5f5f5] shadow-lg transition-colors md:inline-flex ${
              isFullscreen ? 'right-3 md:right-4' : '-right-2 md:-right-5'
            } ${
              slideIndex === totalSlides - 1
                ? 'cursor-not-allowed opacity-35'
                : 'hover:border-[#ec4899] hover:bg-[#ec4899] hover:text-white'
            } ${explorerOpen ? 'pointer-events-none opacity-30' : ''}`}
          >
            <ArrowRight className="h-5 w-5" />
          </button>

          {/* Explorer Modal Panel (when user clicks "Parcourir les ...") */}
          {explorerOpen && activeExplorerStep && (
            <div
              className={`fixed z-50 mx-auto flex flex-col overflow-hidden border border-[#2c2c2c] bg-[#1e1e1e] shadow-[0_0_0_100vmax_rgba(0,0,0,0.72)] ${
                isFullscreen
                  ? 'inset-0 max-w-none rounded-none'
                  : 'inset-3 max-w-[1440px] rounded-2xl sm:inset-6'
              }`}
              role="dialog"
              aria-modal="true"
              aria-label={`${explorerSlide.tag} — ${explorerSlide.explorerTitle}`}
            >
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#2c2c2c] px-5 py-4 sm:px-6">
                <div>
                  <span className="block text-xs font-bold tracking-wider text-[#ec4899] uppercase">
                    {explorerSlide.tag}
                  </span>
                  <h3 className="text-base font-bold text-[#f5f5f5] sm:text-lg">
                    {explorerSlide.explorerTitle}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <PageNavigationTabs
                    variant="overlay"
                    compact
                    alignMenu="right"
                    tabs={[
                      {
                        id: 'hero-explorer',
                        label: 'Étapes de mission',
                        icon: <Presentation className="h-3 w-3" />,
                        active: true,
                      },
                    ]}
                  />
                  <ToolsMenuButton
                    variant="overlay"
                    elearning={{
                      enabled: elearningEnabled,
                      onToggle: () => setElearningEnabled((prev) => !prev),
                      autoAdvance,
                      onToggleAutoAdvance: () => setAutoAdvance((prev) => !prev),
                      showTranscript,
                      onToggleTranscript: () => setShowTranscript((prev) => !prev),
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setExplorerOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-transparent px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Retour à la présentation</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#ec4899] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#db2777] whitespace-nowrap shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Fermer</span>
                  </button>
                </div>
              </div>

              <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-hidden md:grid-cols-[260px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
                <aside className="min-h-0 max-h-44 overflow-y-auto overscroll-contain border-b border-[#2c2c2c] p-3 md:h-full md:max-h-none md:border-r md:border-b-0">
                  {groupedPhases.map((group) => (
                    <div key={group.phase} className="mb-3 last:mb-0">
                      <h4 className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-[#a8a8a8] uppercase">
                        {group.phase}
                      </h4>
                      <div className="space-y-0.5">
                        {group.items.map(({ step, index }) => {
                          const isSelected = index === explorerStepIndex;
                          return (
                            <button
                              key={`${step.phase}-${step.title}-${index}`}
                              type="button"
                              onClick={() => setExplorerStepIndex(index)}
                              className={`block w-full rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                                isSelected
                                  ? 'bg-[#ec4899] font-bold text-white'
                                  : 'text-[#f5f5f5] hover:bg-[#2c2c2c]'
                              }`}
                            >
                              {step.title}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </aside>

                <div
                  ref={detailScrollRef}
                  className="flex flex-col gap-4 overflow-y-auto p-5 sm:p-7"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#a8a8a8]">
                      <span>{activeExplorerStep.phase}</span>
                      {activeExplorerStep.norm && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#ec4899]">
                            {activeExplorerStep.norm}
                          </span>
                        </>
                      )}
                    </div>
                    <h4 className="mt-1 text-xl font-bold text-[#f5f5f5]">
                      {activeExplorerStep.title}
                    </h4>
                  </div>

                  <p className="text-sm leading-relaxed text-[#d4d4d4]">
                    {activeExplorerStep.description}
                  </p>

                  <div className="rounded-xl border border-[#2c2c2c] bg-[#141414] px-4 py-3 text-sm text-[#e5e5e5]">
                    <strong className="font-semibold text-[#ec4899]">Votre gain :</strong>{' '}
                    {activeExplorerStep.gain}
                  </div>

                  {explorerTrack && (
                    <div className="space-y-2">
                      <ElearningAudioBar
                        compact
                        audioOnly
                        elearningEnabled={elearningEnabled}
                        onToggleElearning={() => setElearningEnabled((prev) => !prev)}
                        autoAdvance={autoAdvance}
                        onToggleAutoAdvance={() => setAutoAdvance((prev) => !prev)}
                        isFullscreen={isFullscreen}
                        onToggleFullscreen={handleToggleFullscreen}
                        player={explorerPlayer}
                        trackTitle={activeExplorerStep.title}
                        showTranscript={showTranscript}
                        onToggleTranscript={() => setShowTranscript((prev) => !prev)}
                      />
                      {elearningEnabled && showTranscript && (
                        <div className="rounded-xl border border-[#2c2c2c] bg-[#141414]/60 px-4 py-2.5 text-xs leading-relaxed text-[#d4d4d4]">
                          <span className="font-semibold text-[#ec4899]">Script audio :</span>{' '}
                          {explorerTrack.speechText}
                        </div>
                      )}
                    </div>
                  )}

                  {activeExplorerStep.stepDataId ? (
                    <MissionStepDataView dataId={activeExplorerStep.stepDataId} />
                  ) : activeExplorerStep.imagePath ? (
                    <div className="space-y-1.5">
                      <div className="overflow-hidden rounded-xl border border-[#2c2c2c] bg-white">
                        <img
                          src={activeExplorerStep.imagePath}
                          alt={`Capture du résultat : ${activeExplorerStep.title}`}
                          referrerPolicy="no-referrer"
                          className="w-full object-contain"
                        />
                      </div>
                      <p className="text-xs text-[#a8a8a8]">Capture réelle du logiciel</p>
                    </div>
                  ) : null}

                  {!activeExplorerStep.stepDataId && activeExplorerStep.command && (
                    <div className="shrink-0 rounded-lg border border-[#2c2c2c] bg-[#0d0d0d] p-4 sm:p-5 text-[#f5f5f5]">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-2.5">
                        <div className="flex items-center gap-2">
                          <Terminal className="h-4 w-4 text-[#ec4899]" />
                          <span className="text-xs font-bold tracking-wide text-[#ec4899] uppercase">
                            Commande utilisée pour élaborer cette étape de mission
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              activeExplorerStep.command &&
                              typeof navigator !== 'undefined' &&
                              navigator.clipboard
                            ) {
                              navigator.clipboard.writeText(activeExplorerStep.command);
                            }
                            setCopiedStepCommand(true);
                            window.setTimeout(() => setCopiedStepCommand(false), 2000);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0"
                        >
                          {copiedStepCommand ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              <span>Copié</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copier la commande</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#e5e5e5] sm:text-[13px]">
                        {activeExplorerStep.command}
                      </pre>
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#2c2c2c] pt-4">
                    <button
                      type="button"
                      disabled={explorerStepIndex === 0}
                      onClick={() => setExplorerStepIndex((prev) => Math.max(0, prev - 1))}
                      className={`inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] px-3.5 py-2 text-xs font-medium text-[#f5f5f5] transition-colors whitespace-nowrap shrink-0 ${
                        explorerStepIndex === 0
                          ? 'cursor-not-allowed opacity-35'
                          : 'hover:border-[#ec4899]'
                      }`}
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Étape précédente</span>
                    </button>

                    <span className="font-mono text-xs text-[#a8a8a8] tabular-nums">
                      {explorerStepIndex + 1} / {explorerSlide.explorerSteps.length}
                    </span>

                    <button
                      type="button"
                      disabled={explorerStepIndex === explorerSlide.explorerSteps.length - 1}
                      onClick={() =>
                        setExplorerStepIndex((prev) =>
                          Math.min(explorerSlide.explorerSteps.length - 1, prev + 1)
                        )
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] px-3.5 py-2 text-xs font-medium text-[#f5f5f5] transition-colors whitespace-nowrap shrink-0 ${
                        explorerStepIndex === explorerSlide.explorerSteps.length - 1
                          ? 'cursor-not-allowed opacity-35'
                          : 'hover:border-[#ec4899]'
                      }`}
                    >
                      <span>Étape suivante</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Footer Controls */}
        <div
          className={`mt-3 flex w-full flex-wrap items-center justify-between gap-2.5 transition-opacity ${
            isFullscreen ? 'max-w-none' : 'max-w-[1160px]'
          } ${explorerOpen ? 'pointer-events-none opacity-30' : ''}`}
        >
          <button
            type="button"
            disabled={slideIndex === 0}
            onClick={() => goToSlide(slideIndex - 1)}
            className={`rounded-lg border border-[#2c2c2c] px-5 py-2.5 text-sm font-medium text-[#f5f5f5] transition-colors whitespace-nowrap shrink-0 ${
              slideIndex === 0 ? 'cursor-not-allowed opacity-35' : 'hover:border-[#ec4899]'
            }`}
          >
            Retour
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#2c2c2c] px-4 py-2.5 text-sm font-medium text-[#d4d4d4] transition-colors hover:border-[#f5f5f5] hover:text-white whitespace-nowrap shrink-0"
            >
              Accéder à la formation
            </button>

            <button
              type="button"
              onClick={() => {
                if (slideIndex === totalSlides - 1) {
                  onClose();
                } else {
                  goToSlide(slideIndex + 1);
                }
              }}
              className="rounded-lg bg-[#ec4899] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#db2777] whitespace-nowrap shrink-0"
            >
              {slideIndex === totalSlides - 1 ? 'Terminer' : 'Suivant'}
            </button>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
}
