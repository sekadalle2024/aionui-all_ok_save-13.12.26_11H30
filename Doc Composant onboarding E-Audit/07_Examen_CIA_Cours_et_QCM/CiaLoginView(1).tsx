import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Film,
  Maximize2,
  Pause,
  Play,
  Search,
  SkipForward,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ClientUser } from '../types/ciaLoginTypes';
import { EXAMEN_CIA_DATA, getExamenCiaRubriqueLabel } from '../data/examenCiaData';
import LogoShootingStar from './LogoShootingStar';
import { PageNavigationTabs } from './PageNavigationTabs';
import { ToolsMenuButton } from './ToolsMenuButton';

export interface CiaLoginViewProps {
  onAuthenticated?: (user: ClientUser, goToAdmin?: boolean) => void;
  isModal?: boolean;
  currentUser?: ClientUser | null;
  onCloseModal?: () => void;
}

const FOND_ECRAN_VIDEOS = [
  '/assets/login-videos/fond-ecran/businessman-with-laptop-smiling-at-camera-in-offic-2022-08-04-13-11-20-utc.mp4',
];

interface TrainingVideoItem {
  id: string;
  title: string;
  shortLabel: string;
  durationLabel: string;
  durationSec: number;
  src: string;
}

const TRAINING_FORMATION_VIDEOS: TrainingVideoItem[] = [
  {
    id: 'preparation-cia-iia',
    title: 'Logiciel de préparation à l’examen CIA — Normes IIA',
    shortLabel: 'Cours intégral CIA',
    durationLabel: '03:32',
    durationSec: 212,
    src: '/assets/login-videos/video-formation/logiciel_preparation_examen_cia_normes_iia.mp4',
  },
];

function shufflePlaylist(items: string[], avoidFirst?: string): string[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (avoidFirst && copy.length > 1 && copy[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (copy.length - 1));
    [copy[0], copy[swapIdx]] = [copy[swapIdx], copy[0]];
  }
  return copy;
}

function formatVideoTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const CiaLoginView: React.FC<CiaLoginViewProps> = ({
  isModal = false,
  onCloseModal,
}) => {
  const [shuffledBgVideos, setShuffledBgVideos] = useState<string[]>(() =>
    shufflePlaylist(FOND_ECRAN_VIDEOS)
  );
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [videoErrorCount, setVideoErrorCount] = useState(0);

  const [trainingIndex, setTrainingIndex] = useState(0);
  const [trainingPlaying, setTrainingPlaying] = useState(true);
  const [trainingMuted, setTrainingMuted] = useState(true);
  const [trainingTime, setTrainingTime] = useState(0);
  const [trainingDuration, setTrainingDuration] = useState(0);
  const [pendingSeekSec, setPendingSeekSec] = useState<number | null>(null);

  const [summarySearch, setSummarySearch] = useState('');
  const [activeGroupId, setActiveGroupId] = useState<string>(
    EXAMEN_CIA_DATA.groups[0]?.id ?? 'A1'
  );
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => ({
    [EXAMEN_CIA_DATA.groups[0]?.id ?? 'A1']: true,
  }));

  const [infoNote, setInfoNote] = useState<string | null>(null);
  const [exitedSite, setExitedSite] = useState(false);

  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const trainingVideoRef = useRef<HTMLVideoElement | null>(null);

  const currentBgVideo = shuffledBgVideos[activeVideoIndex] || FOND_ECRAN_VIDEOS[0];
  const currentTrainingVideo =
    TRAINING_FORMATION_VIDEOS[trainingIndex] || TRAINING_FORMATION_VIDEOS[0];

  const ciaGroups = EXAMEN_CIA_DATA.groups;

  const filteredSummaryGroups = useMemo(() => {
    const q = summarySearch.trim().toLowerCase();
    if (!q) return ciaGroups;
    return ciaGroups
      .map((grp) => {
        const groupMatches =
          grp.code.toLowerCase().includes(q) ||
          grp.shortTitle.toLowerCase().includes(q) ||
          grp.title.toLowerCase().includes(q);
        if (groupMatches) return grp;
        const matchingEntries = grp.entries.filter(
          (entry) =>
            entry.code.toLowerCase().includes(q) ||
            entry.title.toLowerCase().includes(q) ||
            getExamenCiaRubriqueLabel(entry.rubrique).toLowerCase().includes(q)
        );
        return matchingEntries.length > 0 ? { ...grp, entries: matchingEntries } : null;
      })
      .filter((g): g is NonNullable<typeof g> => g !== null);
  }, [ciaGroups, summarySearch]);

  const allExpanded = useMemo(
    () =>
      filteredSummaryGroups.length > 0 &&
      filteredSummaryGroups.every((grp) => Boolean(expandedGroups[grp.id])),
    [filteredSummaryGroups, expandedGroups]
  );

  const advanceRandomBgVideo = useCallback(() => {
    setActiveVideoIndex((prev) => {
      if (prev + 1 < shuffledBgVideos.length) {
        return prev + 1;
      }
      const lastSrc = shuffledBgVideos[prev];
      setShuffledBgVideos(shufflePlaylist(FOND_ECRAN_VIDEOS, lastSrc));
      return 0;
    });
  }, [shuffledBgVideos]);

  const advanceTrainingVideo = useCallback((direction: 1 | -1 = 1) => {
    setPendingSeekSec(null);
    setTrainingTime(0);
    setTrainingDuration(0);
    setTrainingIndex(
      (prev) =>
        (prev + direction + TRAINING_FORMATION_VIDEOS.length) %
        TRAINING_FORMATION_VIDEOS.length
    );
    setTrainingPlaying(true);
  }, []);

  const jumpToVideoAndTimestamp = useCallback(
    (targetVideoIdx: number, seekSec: number) => {
      const safeIdx = Math.max(0, Math.min(TRAINING_FORMATION_VIDEOS.length - 1, targetVideoIdx));
      if (safeIdx === trainingIndex && trainingVideoRef.current) {
        trainingVideoRef.current.currentTime = seekSec;
        setTrainingTime(seekSec);
        setTrainingPlaying(true);
        void trainingVideoRef.current.play().catch(() => {});
      } else {
        setPendingSeekSec(seekSec);
        setTrainingTime(seekSec);
        setTrainingDuration(0);
        setTrainingIndex(safeIdx);
        setTrainingPlaying(true);
      }
    },
    [trainingIndex]
  );

  const handleSelectSummaryChapter = useCallback(
    (groupId: string, groupIdx: number) => {
      setActiveGroupId(groupId);
      setActiveEntryId(null);
      setExpandedGroups((prev) => ({
        ...prev,
        [groupId]: !prev[groupId],
      }));
      const totalGroups = Math.max(1, ciaGroups.length);
      const targetVideoIdx = TRAINING_FORMATION_VIDEOS.length > 1 ? 1 : 0;
      const videoDuration = TRAINING_FORMATION_VIDEOS[targetVideoIdx]?.durationSec ?? 212;
      const chapterTimeSec = Math.floor((groupIdx / totalGroups) * (videoDuration * 0.85));
      jumpToVideoAndTimestamp(targetVideoIdx, chapterTimeSec);
    },
    [ciaGroups.length, jumpToVideoAndTimestamp]
  );

  const handleSelectSummaryEntry = useCallback(
    (groupId: string, groupIdx: number, entryId: string, entryIdx: number, groupCount: number) => {
      setActiveGroupId(groupId);
      setActiveEntryId(entryId);
      const totalGroups = Math.max(1, ciaGroups.length);
      const targetVideoIdx = TRAINING_FORMATION_VIDEOS.length > 1 ? 1 : 0;
      const videoDuration = TRAINING_FORMATION_VIDEOS[targetVideoIdx]?.durationSec ?? 212;
      const baseSec = (groupIdx / totalGroups) * (videoDuration * 0.85);
      const sliceSec = (videoDuration * 0.85) / totalGroups;
      const offsetSec = (entryIdx / Math.max(1, groupCount)) * sliceSec;
      jumpToVideoAndTimestamp(targetVideoIdx, Math.floor(baseSec + offsetSec));
    },
    [ciaGroups.length, jumpToVideoAndTimestamp]
  );

  const ensureBgPlaying = useCallback(() => {
    const el = bgVideoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay may retry on loadeddata/canplay
      });
    }
  }, []);

  useEffect(() => {
    if (isModal || exitedSite) return;
    ensureBgPlaying();
  }, [currentBgVideo, isModal, exitedSite, ensureBgPlaying]);

  useEffect(() => {
    if (exitedSite) return;
    const el = trainingVideoRef.current;
    if (!el) return;
    el.muted = trainingMuted;
    if (trainingPlaying) {
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setTrainingPlaying(false);
        });
      }
    } else {
      el.pause();
    }
  }, [trainingIndex, trainingPlaying, trainingMuted, exitedSite]);

  useEffect(() => {
    if (isModal || exitedSite) return;

    const tryEnterFullscreen = () => {
      if (document.fullscreenElement) return;
      const rootEl = document.documentElement;
      if (typeof rootEl.requestFullscreen === 'function') {
        void rootEl.requestFullscreen().catch(() => {
          // Browsers may require a user gesture before allowing fullscreen
        });
      }
    };

    tryEnterFullscreen();

    const handleFirstGesture = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-exit-site-btn="true"]')) return;
      tryEnterFullscreen();
    };

    window.addEventListener('pointerdown', handleFirstGesture, { once: true, capture: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture, true);
      window.removeEventListener('keydown', handleFirstGesture, true);
    };
  }, [isModal, exitedSite]);

  const handleExitSite = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen exit errors
    }

    if (onCloseModal) {
      onCloseModal();
      return;
    }

    setExitedSite(true);
  }, [onCloseModal]);

  const activeGroup = ciaGroups.find((g) => g.id === activeGroupId) ?? ciaGroups[0];

  /* ============================================================================
     Panneau 1 : Lecteur vidéo pleine largeur (sans connexion)
     ============================================================================ */
  const videoPanel = (
    <div className="flex-1 min-w-0 bg-[#111113] rounded-[28px] shadow-[0_24px_64px_rgba(0,0,0,0.48)] border border-[#8B2412]/45 overflow-hidden text-[#FAFAFA] flex flex-col">
      {/* En-tête bordeaux compact sur une seule ligne */}
      <div className="px-5 sm:px-7 py-2 min-h-[42px] bg-[#6B1102] text-white border-b border-[#8B2412] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <LogoShootingStar size="sm" className="shrink-0" />
          <div className="flex items-baseline gap-2 min-w-0 whitespace-nowrap overflow-hidden">
            <h1 className="text-[15px] sm:text-[17px] font-semibold tracking-tight text-white shrink-0">
              E-audit
            </h1>
            <span className="text-white/55 text-xs shrink-0" aria-hidden="true">
              ·
            </span>
            <p className="text-[12px] text-white/90 truncate">
              Automatisez vos activités d&apos;audit, risques et contrôles
            </p>
          </div>
        </div>

        {onCloseModal && (
          <button
            type="button"
            data-exit-site-btn="true"
            onClick={() => void handleExitSite()}
            className="p-1 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
            title="Fermer et revenir à Examen CIA"
            aria-label="Fermer et revenir à Examen CIA"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Zone vidéo pleine bande horizontale (+50% de hauteur) */}
      <div className="relative bg-black h-[380px] sm:h-[460px] lg:h-[540px] max-h-[calc(100vh-148px)] w-full overflow-hidden p-0 group">
        <video
          ref={trainingVideoRef}
          key={currentTrainingVideo.src}
          src={currentTrainingVideo.src}
          autoPlay
          loop={TRAINING_FORMATION_VIDEOS.length === 1}
          muted={trainingMuted}
          playsInline
          preload="auto"
          onClick={() => setTrainingPlaying((p) => !p)}
          onLoadedData={(e) => {
            e.currentTarget.muted = trainingMuted;
            if (pendingSeekSec !== null) {
              e.currentTarget.currentTime = pendingSeekSec;
              setPendingSeekSec(null);
            }
            if (trainingPlaying) {
              void e.currentTarget.play().catch(() => {});
            }
          }}
          onLoadedMetadata={(e) => {
            setTrainingDuration(e.currentTarget.duration || 0);
          }}
          onTimeUpdate={(e) => {
            setTrainingTime(e.currentTarget.currentTime || 0);
          }}
          onEnded={() => advanceTrainingVideo(1)}
          className="w-full h-full object-cover block bg-black cursor-pointer"
        />

        <button
          type="button"
          onClick={() => {
            const el = trainingVideoRef.current;
            if (el && typeof el.requestFullscreen === 'function') {
              void el.requestFullscreen().catch(() => {});
            }
          }}
          title="Plein écran vidéo"
          aria-label="Plein écran vidéo"
          className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/60 hover:bg-black/85 border border-white/20 text-white opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>

        {/* Barre de contrôle flottante en bas de la vidéo */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 pt-8 pb-2.5 space-y-2">
          <input
            type="range"
            min={0}
            max={trainingDuration > 0 ? trainingDuration : 100}
            step={0.5}
            value={trainingTime}
            aria-label="Progression de la vidéo de formation"
            onChange={(e) => {
              const nextTime = Number(e.target.value);
              setTrainingTime(nextTime);
              if (trainingVideoRef.current) {
                trainingVideoRef.current.currentTime = nextTime;
              }
            }}
            className="w-full h-1 accent-[#ec4899] cursor-pointer"
          />

          <div className="flex items-center justify-between gap-2 text-xs text-white">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => setTrainingPlaying((p) => !p)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 text-white font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {trainingPlaying ? (
                  <>
                    <Pause className="w-3 h-3" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3" />
                    <span>Lire</span>
                  </>
                )}
              </button>

              {TRAINING_FORMATION_VIDEOS.length > 1 && (
                <button
                  type="button"
                  onClick={() => advanceTrainingVideo(1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title={currentTrainingVideo.title}
                >
                  <SkipForward className="w-3 h-3" />
                  <span>
                    {String(trainingIndex + 1).padStart(2, '0')}/
                    {String(TRAINING_FORMATION_VIDEOS.length).padStart(2, '0')} · Suivante
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setTrainingMuted((m) => !m)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  trainingMuted
                    ? 'bg-white/10 hover:bg-white/20 text-zinc-200'
                    : 'bg-[#6B1102] hover:bg-[#821807] text-white'
                }`}
              >
                {trainingMuted ? (
                  <>
                    <VolumeX className="w-3 h-3" />
                    <span>Son</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3 h-3" />
                    <span>Son actif</span>
                  </>
                )}
              </button>

              <span className="hidden md:inline-block truncate text-[11px] text-zinc-300 pl-2">
                {currentTrainingVideo.title}
              </span>
            </div>

            <span className="font-mono tabular-nums text-[11px] text-zinc-200 shrink-0">
              {formatVideoTime(trainingTime)} /{' '}
              {trainingDuration > 0
                ? formatVideoTime(trainingDuration)
                : currentTrainingVideo.durationLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Pied de page bordeaux compact */}
      <div className="px-5 sm:px-7 py-1.5 min-h-[30px] bg-[#6B1102] text-white border-t border-[#8B2412] flex items-center justify-between gap-3 text-[11px] shrink-0">
        <span className="text-white/90 font-medium truncate">
          E-audit · Formation Examen CIA &amp; Pratique d&apos;Audit
          {activeGroup ? ` — ${activeGroup.code} · ${activeGroup.shortTitle}` : ''}
        </span>

        <button
          type="button"
          data-exit-site-btn="true"
          onClick={() => void handleExitSite()}
          className="px-2.5 py-0.5 rounded border border-white/25 bg-white/15 hover:bg-white/25 text-white font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {onCloseModal ? 'Fermer' : 'Sortir'}
        </button>
      </div>
    </div>
  );

  /* ============================================================================
     Panneau 2 : Sommaire des vidéos & Cours intégral CIA (même architecture)
     ============================================================================ */
  const summaryPanel = (
    <aside className="w-full lg:w-[320px] xl:w-[350px] shrink-0 bg-[#111113] rounded-[28px] shadow-[0_24px_64px_rgba(0,0,0,0.48)] border border-[#8B2412]/45 overflow-hidden text-[#FAFAFA] flex flex-col">
      {/* En-tête bordeaux identique au premier panneau */}
      <div className="px-4 py-2 min-h-[42px] bg-[#6B1102] text-white border-b border-[#8B2412] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-4 h-4 text-white shrink-0" />
          <h2 className="text-[14px] font-semibold tracking-tight text-white truncate">
            Sommaire · Cours intégral CIA
          </h2>
        </div>
        <span className="text-[11px] font-mono tabular-nums text-white/85 shrink-0">
          {ciaGroups.length} chap.
        </span>
      </div>

      {/* Corps sombre défilant de même hauteur (+50%) */}
      <div className="h-[380px] sm:h-[460px] lg:h-[540px] max-h-[calc(100vh-148px)] bg-[#141417] flex flex-col overflow-hidden">
        {/* Sélecteur des vidéos + recherche rapide */}
        <div className="px-3.5 py-2.5 border-b border-white/10 bg-[#18181C] space-y-2 shrink-0">
          <div className={TRAINING_FORMATION_VIDEOS.length > 1 ? 'grid grid-cols-2 gap-1.5' : 'grid grid-cols-1 gap-1.5'}>
            {TRAINING_FORMATION_VIDEOS.map((item, idx) => {
              const isSelected = idx === trainingIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpToVideoAndTimestamp(idx, 0)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer text-left ${
                    isSelected
                      ? 'bg-[#6B1102]/80 border-[#8B2412] text-white'
                      : 'bg-[#111114] border-white/10 text-zinc-300 hover:bg-[#1E1E24] hover:text-white'
                  }`}
                  title={item.title}
                >
                  <Film className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {String(idx + 1).padStart(2, '0')}. {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={summarySearch}
              onChange={(e) => setSummarySearch(e.target.value)}
              placeholder="Filtrer chapitres ou fiches CIA..."
              className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-white/10 bg-[#101013] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/35"
            />
          </div>
        </div>

        {/* Liste interactive du sommaire intégral de la section CIA */}
        <div className="flex-1 overflow-y-auto divide-y divide-white/10">
          {filteredSummaryGroups.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-zinc-400">
              Aucun chapitre ou fiche ne correspond à votre recherche.
            </div>
          ) : (
            filteredSummaryGroups.map((grp, groupIdx) => {
              const isOpen = Boolean(expandedGroups[grp.id]) || summarySearch.trim().length > 0;
              const isActive = activeGroupId === grp.id;

              return (
                <div key={grp.id} className={isActive ? 'bg-[#1B1214]' : ''}>
                  <button
                    type="button"
                    onClick={() => handleSelectSummaryChapter(grp.id, groupIdx)}
                    className="w-full px-3.5 py-2.5 flex items-start gap-2 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <span className="mt-0.5 text-zinc-400 shrink-0">
                      {isOpen ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                        <span className="font-mono tabular-nums font-semibold text-rose-300">
                          {grp.code}
                        </span>
                        <span className="tabular-nums shrink-0">
                          {grp.entries.length} {grp.kind === 'qcm' ? 'QCM' : 'fiches'}
                        </span>
                      </div>
                      <div
                        className={`text-[12.5px] font-medium leading-snug mt-0.5 ${
                          isActive ? 'text-white' : 'text-zinc-200'
                        }`}
                      >
                        {grp.title}
                      </div>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="bg-[#0E0E11] divide-y divide-white/[0.06] border-t border-white/10">
                      {grp.entries.map((entry, entryIdx) => {
                        const isEntrySelected = activeEntryId === entry.id;
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() =>
                              handleSelectSummaryEntry(
                                grp.id,
                                groupIdx,
                                entry.id,
                                entryIdx,
                                grp.entries.length
                              )
                            }
                            className={`w-full pl-8 pr-3.5 py-2 text-left flex items-start gap-2 transition-colors cursor-pointer ${
                              isEntrySelected
                                ? 'bg-[#6B1102]/45 text-white'
                                : 'text-zinc-300 hover:bg-white/[0.04] hover:text-white'
                            }`}
                          >
                            <Play className="w-3 h-3 mt-0.5 text-rose-300/80 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] text-zinc-400 truncate">
                                <span className="font-mono tabular-nums text-zinc-300">
                                  {entry.code}
                                </span>
                                <span aria-hidden="true"> · </span>
                                <span>{getExamenCiaRubriqueLabel(entry.rubrique)}</span>
                              </div>
                              <div className="text-[12px] leading-snug line-clamp-2 mt-0.5">
                                {entry.title}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Pied de page bordeaux identique au premier panneau */}
      <div className="px-4 py-1.5 min-h-[30px] bg-[#6B1102] text-white border-t border-[#8B2412] flex items-center justify-between gap-2 text-[11px] shrink-0">
        <span className="text-white/90 font-medium truncate tabular-nums">
          Partie 1 · Sec. A ({EXAMEN_CIA_DATA.total_cours}) &amp; Sec. D ({EXAMEN_CIA_DATA.total_qcm})
        </span>
        <button
          type="button"
          onClick={() => {
            const nextState: Record<string, boolean> = {};
            const targetVal = !allExpanded;
            filteredSummaryGroups.forEach((g) => {
              nextState[g.id] = targetVal;
            });
            setExpandedGroups(nextState);
          }}
          className="px-2 py-0.5 rounded border border-white/25 bg-white/15 hover:bg-white/25 text-white font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {allExpanded ? 'Replier' : 'Tout déplier'}
        </button>
      </div>
    </aside>
  );

  const panelsContainer = (
    <div className="w-full max-w-[1380px] flex flex-col lg:flex-row items-stretch gap-4 lg:pr-6">
      {videoPanel}
      {summaryPanel}
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-start bg-black/55 backdrop-blur-[2px] p-4 overflow-y-auto">
        {panelsContainer}
      </div>
    );
  }

  if (exitedSite) {
    return (
      <div className="fixed inset-0 z-50 w-screen h-screen flex flex-col items-center justify-center p-4 bg-[#1B1A19] text-white">
        <div className="w-full max-w-[400px] bg-[#141417] text-white rounded-[24px] overflow-hidden text-center shadow-2xl border border-[#8B2412]/45">
          <div className="px-7 py-6 bg-[#6B1102] text-white border-b border-[#8B2412]">
            <LogoShootingStar size="md" className="mx-auto mb-2.5" />
            <h1 className="text-xl font-semibold tracking-tight text-white">
              Vous avez quitté E-audit
            </h1>
          </div>
          <div className="p-7 space-y-4">
            <p className="text-[13px] text-zinc-300 leading-relaxed">
              Le mode plein écran a été fermé. Vous pouvez revenir au lecteur vidéo ou retourner à
              Examen CIA.
            </p>
            <button
              type="button"
              onClick={() => setExitedSite(false)}
              className="w-full h-11 px-4 rounded-xl bg-[#6B1102] hover:bg-[#821807] text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              Revenir à la page vidéo
            </button>
          </div>
          <div className="px-7 py-2.5 bg-[#6B1102] text-white/85 text-xs border-t border-[#8B2412]">
            E-audit · Session fermée
          </div>
        </div>
      </div>
    );
  }

  const allVideosFailed = videoErrorCount >= FOND_ECRAN_VIDEOS.length;

  return (
    <div
      data-demo-id="comp-login"
      className="fixed inset-0 z-50 w-screen h-screen flex flex-col items-start px-3 sm:px-6 py-3 overflow-y-auto overflow-x-hidden bg-gradient-to-br from-[#2A0602] via-[#1B1A19] to-[#4A0D03]"
    >
      {/* Animated randomized background video playlist (FOND ECRAN) */}
      {!allVideosFailed && (
        <video
          ref={bgVideoRef}
          key={currentBgVideo}
          src={currentBgVideo}
          autoPlay
          loop={shuffledBgVideos.length === 1}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onLoadedData={() => {
            setVideoErrorCount(0);
            ensureBgPlaying();
          }}
          onCanPlay={() => {
            setVideoErrorCount(0);
            ensureBgPlaying();
          }}
          onEnded={advanceRandomBgVideo}
          onError={() => {
            setVideoErrorCount((c) => c + 1);
            advanceRandomBgVideo();
          }}
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none opacity-100"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-br from-[#2A0602]/52 via-[#6B1102]/42 to-[#821807]/38 pointer-events-none" />

      {/* Top Navigation & Tools Bar */}
      <div className="relative z-20 flex w-full max-w-[1380px] shrink-0 flex-wrap items-center justify-between gap-2 pb-1">
        <PageNavigationTabs
          variant="overlay"
          compact
          tabs={[
            {
              id: 'video-login',
              label: 'Vidéos CIA (Page Login)',
              icon: <Video className="h-3.5 w-3.5" />,
              active: true,
            },
          ]}
        />
        <div className="flex items-center gap-2 shrink-0">
          <ToolsMenuButton variant="overlay" compact />
          {onCloseModal && (
            <button
              type="button"
              data-exit-site-btn="true"
              data-demo-id="btn-fermer-fenetre"
              onClick={() => void handleExitSite()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/35 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:border-[#ec4899] hover:bg-black/55 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Fermer</span>
            </button>
          )}
        </div>
      </div>

      {/* Décalage léger vers la gauche + Deux panneaux côte à côte */}
      <div className="relative z-10 my-auto flex w-full flex-col items-start py-2">
        {panelsContainer}

        {/* Subtle bottom links */}
        <footer className="mt-3 flex w-full max-w-[1380px] items-center justify-center gap-6 text-xs text-white/90 font-medium drop-shadow-xs">
          <button
            type="button"
            onClick={() => setInfoNote('Contact Mobile / WhatsApp : +225 05 44 13 07 98')}
            className="hover:underline cursor-pointer"
          >
            Nous contacter
          </button>
          <button
            type="button"
            onClick={() =>
              setInfoNote(
                "Conditions d'utilisation E-audit : accès réservé aux collaborateurs et abonnés autorisés."
              )
            }
            className="hover:underline cursor-pointer"
          >
            Conditions d&apos;utilisation
          </button>
          <button
            type="button"
            onClick={() =>
              setInfoNote(
                'Confidentialité : vos dossiers et travaux sont isolés par utilisateur et session.'
              )
            }
            className="hover:underline cursor-pointer"
          >
            Confidentialité
          </button>
        </footer>
      </div>

      {infoNote && (
        <div className="fixed bottom-5 right-5 z-20 max-w-sm bg-[#1B1B20] text-white px-4 py-3 rounded-2xl shadow-xl border border-white/15 text-xs flex items-start gap-3">
          <span className="flex-1 leading-relaxed">{infoNote}</span>
          <button
            type="button"
            onClick={() => setInfoNote(null)}
            className="text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default CiaLoginView;
