import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  BarChart3,
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ChevronsDownUp,
  ChevronsUpDown,
  ClipboardCheck,
  Database,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  LogIn,
  Maximize2,
  RefreshCw,
  RotateCcw,
  Search,
  StickyNote,
  Timer,
  Video,
  Webhook,
  X,
  XCircle,
} from 'lucide-react';
import { useAppNavigation } from '../contexts/AppNavigationContext';
import { useCiaToolbox } from '../contexts/CiaToolboxContext';
import {
  CiaChoiceKey,
  EXAMEN_CIA_DATA,
  ExamenCiaEntry,
  ExamenCiaGroup,
  getExamenCiaRubriqueLabel,
  normalizeDynamicCiaPayload,
} from '../data/examenCiaData';
import { getCiaEntryElearningTrack } from '../data/examenCiaElearningData';
import {
  getCourseModelisationsForGroup,
  getQcmModelisationForEntry,
} from '../data/examenCiaModelisations';
import { useSlideAudioPlayer } from '../hooks/useSlideAudioPlayer';
import { CiaMotionPanel, CiaVizMode } from './cia-motion/CiaMotionPanel';
import { CiaLoginView } from './CiaLoginView';
import { ElearningAudioBar } from './ElearningAudioBar';
import { ExamenBlancCiaView } from './ExamenBlancCiaView';
import { ExamenCiaHeroOverlay } from './ExamenCiaHeroOverlay';
import { PageNavigationTabs } from './PageNavigationTabs';
import type { ClientUser } from '../types/ciaLoginTypes';

export type CiaSubMode = 'statique' | 'dynamique';
export type CiaStaticSection = 'cours-qcm' | 'examen-blanc' | 'video-login';

interface ExamenCiaViewProps {
  ciaSubMode: CiaSubMode;
  onSelectCiaSubMode: (mode: CiaSubMode) => void;
  staticSection?: CiaStaticSection;
  onSelectStaticSection?: (section: CiaStaticSection) => void;
  selectedGroupId: string | null;
  onSelectGroupId: (groupId: string | null) => void;
  slideOpen: boolean;
  onOpenSlide: () => void;
  onCloseSlide: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

const N8N_ENDPOINT_STORAGE_KEY = 'eaudit_cia_n8n_endpoint_v1';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const CHOICE_KEYS: CiaChoiceKey[] = ['A', 'B', 'C', 'D'];

function toSvgDataUri(svgMarkup: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
}

export function ExamenCiaView({
  ciaSubMode,
  onSelectCiaSubMode,
  staticSection: controlledStaticSection,
  onSelectStaticSection,
  selectedGroupId,
  onSelectGroupId,
  slideOpen,
  onOpenSlide,
  onCloseSlide,
  theme = 'light',
  onToggleTheme,
}: ExamenCiaViewProps) {
  const nav = useAppNavigation();
  const {
    settings: toolboxSettings,
    toggleSetting: toggleToolboxSetting,
    setElearningAudioCia,
    setElearningMediaModeCia,
    setResultModeQcm,
    notes,
    openNoteComposer,
    recordCoursView,
    addCoursTimeSec,
    recordQcmAttempt,
  } = useCiaToolbox();
  const qcmOpenedAtRef = useRef<Record<string, number>>({});
  const entryRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [activeElearningEntryId, setActiveElearningEntryId] = useState<string>('A1.1');
  const lastActiveCoursRef = useRef<{
    id: string;
    partie: string;
    section: string;
    chapitre: string;
    titre: string;
  } | null>(null);
  const [internalStaticSection, setInternalStaticSection] =
    useState<CiaStaticSection>('cours-qcm');
  const activeStaticSection = controlledStaticSection ?? internalStaticSection;
  const handleChangeStaticSection = (sec: CiaStaticSection) => {
    setInternalStaticSection(sec);
    onSelectStaticSection?.(sec);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'cours' | 'qcm'>('all');
  const [openEntries, setOpenEntries] = useState<Record<string, boolean>>({ 'A1.1': true });
  const [openModels, setOpenModels] = useState<Record<string, boolean>>({ A1: true });
  const [activeModelIdx, setActiveModelIdx] = useState<Record<string, number>>({});
  const [showMetaDetails, setShowMetaDetails] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, CiaChoiceKey>>({});
  const [revealedComments, setRevealedComments] = useState<Record<string, boolean>>({});
  const [qcmValidated, setQcmValidated] = useState(false);
  const [overlayLaunchOpts, setOverlayLaunchOpts] = useState<{
    openExplorer: boolean;
    entryId?: string;
    vizMode: CiaVizMode;
  }>({ openExplorer: false, vizMode: 'svg' });
  const [loginVideoOpen, setLoginVideoOpen] = useState(false);
  const [loginVideoUser, setLoginVideoUser] = useState<ClientUser | null>(null);
  const isLoginVideoOverlayOpen =
    loginVideoOpen || (ciaSubMode === 'statique' && activeStaticSection === 'video-login' && slideOpen);

  // État du Mode dynamique (n8n API)
  const [n8nEndpointUrl, setN8nEndpointUrl] = useState<string>(() => {
    try {
      return window.localStorage.getItem(N8N_ENDPOINT_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [n8nLoading, setN8nLoading] = useState(false);
  const [n8nError, setN8nError] = useState<string | null>(null);
  const [dynamicGroups, setDynamicGroups] = useState<ExamenCiaGroup[]>([]);
  const [dynamicSelectedGroupId, setDynamicSelectedGroupId] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const isDynamicMode = ciaSubMode === 'dynamique';
  const sourceGroups = isDynamicMode ? dynamicGroups : EXAMEN_CIA_DATA.groups;
  const activeSelectedGroupId = isDynamicMode ? dynamicSelectedGroupId : selectedGroupId;
  const handleChangeSelectedGroup = isDynamicMode ? setDynamicSelectedGroupId : onSelectGroupId;

  const totalSourceCours = useMemo(
    () =>
      sourceGroups.reduce(
        (sum, grp) => sum + grp.entries.filter((e) => e.kind === 'cours').length,
        0
      ),
    [sourceGroups]
  );
  const totalSourceQcm = useMemo(
    () =>
      sourceGroups.reduce(
        (sum, grp) => sum + grp.entries.filter((e) => e.kind === 'qcm').length,
        0
      ),
    [sourceGroups]
  );
  const totalSourceEntries = totalSourceCours + totalSourceQcm;

  const normalizedQuery = useMemo(() => normalizeText(searchQuery.trim()), [searchQuery]);

  const filteredGroups = useMemo(() => {
    const activeGroups =
      activeSelectedGroupId === null
        ? sourceGroups
        : sourceGroups.filter((g) => g.id === activeSelectedGroupId);

    return activeGroups
      .map((grp) => {
        const entries = grp.entries.filter((entry) => {
          if (kindFilter !== 'all' && entry.kind !== kindFilter) return false;
          if (!normalizedQuery) return true;
          const choicesText = entry.choices
            ? `${entry.choices.A} ${entry.choices.B} ${entry.choices.C} ${entry.choices.D}`
            : '';
          const haystack = normalizeText(
            `${entry.code} ${entry.rubrique} ${entry.title} ${entry.content} ${choicesText}`
          );
          return haystack.includes(normalizedQuery);
        });
        return { ...grp, entries };
      })
      .filter((grp) => grp.entries.length > 0);
  }, [sourceGroups, activeSelectedGroupId, kindFilter, normalizedQuery]);

  const visibleEntryCount = useMemo(
    () => filteredGroups.reduce((sum, grp) => sum + grp.entries.length, 0),
    [filteredGroups]
  );

  const allVisibleExpanded = useMemo(() => {
    if (visibleEntryCount === 0) return false;
    return filteredGroups.every((grp) =>
      grp.entries.every((entry) => Boolean(openEntries[entry.id]))
    );
  }, [filteredGroups, openEntries, visibleEntryCount]);

  // Periodic 5s flush for active Cours reading time when Chronomètre is active
  useEffect(() => {
    if (!toolboxSettings.recordChronometre || !toolboxSettings.recordCours) return;
    if (isDynamicMode || activeStaticSection === 'examen-blanc') return;
    const id = window.setInterval(() => {
      const activeCours = lastActiveCoursRef.current;
      if (activeCours && openEntries[activeCours.id]) {
        addCoursTimeSec(activeCours.id, 5, {
          partie: activeCours.partie,
          section: activeCours.section,
          chapitre: activeCours.chapitre,
          titre: activeCours.titre,
        });
      }
    }, 5000);
    return () => window.clearInterval(id);
  }, [
    toolboxSettings.recordChronometre,
    toolboxSettings.recordCours,
    isDynamicMode,
    activeStaticSection,
    openEntries,
    addCoursTimeSec,
  ]);

  const flatCoursPlaylist = useMemo(() => {
    const visibleCours = filteredGroups.flatMap((grp) =>
      grp.entries
        .filter((e) => e.kind === 'cours')
        .map((entry) => ({ group: grp, entry }))
    );
    if (visibleCours.length > 0) return visibleCours;
    return sourceGroups.flatMap((grp) =>
      grp.entries
        .filter((e) => e.kind === 'cours')
        .map((entry) => ({ group: grp, entry }))
    );
  }, [filteredGroups, sourceGroups]);

  const activeElearningItem = useMemo(() => {
    return (
      flatCoursPlaylist.find((x) => x.entry.id === activeElearningEntryId) ??
      flatCoursPlaylist[0] ??
      null
    );
  }, [flatCoursPlaylist, activeElearningEntryId]);

  const activeInlineAudioTrack = useMemo(() => {
    if (!activeElearningItem) return null;
    return getCiaEntryElearningTrack(activeElearningItem.entry, activeElearningItem.group);
  }, [activeElearningItem]);

  const handleInlineAudioEnded = useCallback(() => {
    if (flatCoursPlaylist.length === 0) return;
    const idx = flatCoursPlaylist.findIndex(
      (x) => x.entry.id === activeElearningItem?.entry.id
    );
    if (idx < 0 || idx >= flatCoursPlaylist.length - 1) return;
    const next = flatCoursPlaylist[idx + 1];
    if (!next) return;
    setActiveElearningEntryId(next.entry.id);
    setOpenEntries((prev) => ({ ...prev, [next.entry.id]: true }));
    const meta = {
      partie: 'Partie 1',
      section: isDynamicMode ? 'Mode dynamique' : next.group.sectionLabel,
      chapitre: `${next.group.code} — ${next.group.title}`,
      titre: next.entry.title,
    };
    lastActiveCoursRef.current = { id: next.entry.id, ...meta };
    recordCoursView({
      entryId: next.entry.id,
      ...meta,
      sessionTimeSec: toolboxSettings.recordChronometre ? 1 : 0,
    });
    window.setTimeout(() => {
      entryRefs.current[next.entry.id]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 100);
  }, [
    flatCoursPlaylist,
    activeElearningItem,
    isDynamicMode,
    recordCoursView,
    toolboxSettings.recordChronometre,
  ]);

  const inlineAudioPlayer = useSlideAudioPlayer({
    track: activeInlineAudioTrack,
    enabled:
      !slideOpen &&
      !isDynamicMode &&
      activeStaticSection === 'cours-qcm' &&
      toolboxSettings.elearningAudioCia,
    autoAdvance: toolboxSettings.elearningAutoAdvanceCia,
    onEnded: handleInlineAudioEnded,
  });

  const handleStartElearningSectionA1 = () => {
    setElearningAudioCia(true);
    if (!toolboxSettings.elearningAutoAdvanceCia) {
      toggleToolboxSetting('elearningAutoAdvanceCia');
    }
    handleChangeSelectedGroup('A1');
    setActiveElearningEntryId('A1.1');
    setOpenEntries((prev) => ({ ...prev, 'A1.1': true }));
    setOverlayLaunchOpts({
      openExplorer: true,
      entryId: 'A1.1',
      vizMode: 'svg',
    });
    onOpenSlide();
  };

  const toggleEntry = (id: string) => {
    const willOpen = !openEntries[id];
    setOpenEntries((prev) => ({ ...prev, [id]: !prev[id] }));
    if (willOpen) {
      for (const grp of sourceGroups) {
        const found = grp.entries.find((e) => e.id === id);
        if (found) {
          if (found.kind === 'cours') {
            const meta = {
              partie: 'Partie 1',
              section: isDynamicMode ? 'Mode dynamique' : grp.sectionLabel,
              chapitre: `${grp.code} — ${grp.title}`,
              titre: found.title,
            };
            lastActiveCoursRef.current = { id: found.id, ...meta };
            setActiveElearningEntryId(found.id);
            recordCoursView({
              entryId: found.id,
              ...meta,
              sessionTimeSec: toolboxSettings.recordChronometre ? 1 : 0,
            });
          } else {
            qcmOpenedAtRef.current[found.id] = Date.now();
          }
          break;
        }
      }
    }
  };

  const handleToggleExpandAll = () => {
    if (allVisibleExpanded) {
      setOpenEntries({});
      return;
    }
    const nextState: Record<string, boolean> = { ...openEntries };
    filteredGroups.forEach((grp) => {
      grp.entries.forEach((entry) => {
        nextState[entry.id] = true;
      });
    });
    setOpenEntries(nextState);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setKindFilter('all');
    handleChangeSelectedGroup(null);
  };

  const qcmStats = useMemo(() => {
    const qcms = sourceGroups.flatMap((g) => g.entries.filter((e) => e.kind === 'qcm'));
    const answered = qcms.filter((q) => selectedAnswers[q.id] !== undefined).length;
    const correct = qcms.filter(
      (q) => q.correctKey && selectedAnswers[q.id] === q.correctKey
    ).length;
    return { total: qcms.length, answered, correct };
  }, [sourceGroups, selectedAnswers]);

  const handleExpandAllQcms = () => {
    const next: Record<string, boolean> = {};
    sourceGroups.forEach((grp) => {
      grp.entries.forEach((entry) => {
        if (entry.kind === 'qcm') {
          next[entry.id] = true;
        }
      });
    });
    setOpenEntries((prev) => ({ ...prev, ...next }));
  };

  const handleJumpToQcmSection = () => {
    setKindFilter('qcm');
    const qcmGroup = sourceGroups.find((g) => g.kind === 'qcm');
    if (qcmGroup) {
      handleChangeSelectedGroup(qcmGroup.id);
    }
    handleExpandAllQcms();
  };

  const handleValidateAllQcms = () => {
    setQcmValidated(true);
    const nextRev: Record<string, boolean> = {};
    sourceGroups.forEach((grp) => {
      grp.entries.forEach((entry) => {
        if (entry.kind === 'qcm') {
          nextRev[entry.id] = true;
        }
      });
    });
    setRevealedComments((prev) => ({ ...prev, ...nextRev }));
  };

  const handleResetAllQcms = () => {
    const qcmIds = new Set(
      sourceGroups.flatMap((g) => g.entries.filter((e) => e.kind === 'qcm').map((e) => e.id))
    );
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      qcmIds.forEach((id) => delete next[id]);
      return next;
    });
    setRevealedComments((prev) => {
      const next = { ...prev };
      qcmIds.forEach((id) => delete next[id]);
      return next;
    });
    setQcmValidated(false);
  };

  const handleSaveN8nUrl = (value: string) => {
    setN8nEndpointUrl(value);
    try {
      window.localStorage.setItem(N8N_ENDPOINT_STORAGE_KEY, value);
    } catch {
      // Ignore storage errors
    }
  };

  const handleSyncN8nEndpoint = async () => {
    const trimmed = n8nEndpointUrl.trim();
    if (!trimmed) {
      setN8nError('Renseignez une URL d’endpoint n8n valide pour charger les cours dynamiques.');
      return;
    }
    setN8nLoading(true);
    setN8nError(null);
    try {
      const response = await fetch(trimmed, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} — ${response.statusText}`);
      }
      const json = await response.json();
      const normalized = normalizeDynamicCiaPayload(json);
      if (normalized.length === 0) {
        setN8nError(
          'Réponse reçue de n8n, mais aucun cours ou QCM compatible (Sous-section / Sub-items ou tableau QCM) n’a été détecté.'
        );
      } else {
        setDynamicGroups(normalized);
        setDynamicSelectedGroupId(null);
        const firstId = normalized[0]?.entries[0]?.id;
        if (firstId) {
          setOpenEntries((prev) => ({ ...prev, [firstId]: true }));
        }
        setLastSyncedAt(new Date().toLocaleTimeString('fr-FR'));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur de connexion à l’endpoint n8n';
      setN8nError(`Impossible de joindre l’endpoint n8n (${msg}).`);
    } finally {
      setN8nLoading(false);
    }
  };

  const renderEntryRow = (entry: ExamenCiaEntry, grp: ExamenCiaGroup) => {
    const isExpanded = Boolean(openEntries[entry.id]);
    const chosen = selectedAnswers[entry.id];
    const isCorrectAnswer = Boolean(chosen && entry.correctKey && chosen === entry.correctKey);
    const isRevealed =
      entry.kind === 'qcm'
        ? Boolean(
            (toolboxSettings.resultModeQcm === 'immediatement' && chosen) ||
              revealedComments[entry.id] ||
              qcmValidated
          )
        : false;
    const itemNotesCount = notes.filter((n) => n.itemId === entry.id).length;

    const handleOpenEntryNote = () => {
      openNoteComposer({
        sourceType: entry.kind === 'qcm' ? 'qcm' : 'cours',
        itemId: entry.id,
        itemCode: entry.code,
        partie: 'Partie 1',
        section: isDynamicMode ? 'Mode dynamique' : grp.sectionLabel,
        chapitre: `${grp.code} — ${grp.title}`,
        titre: entry.title,
      });
    };

    const isActiveAudioTarget =
      toolboxSettings.elearningAudioCia && activeElearningItem?.entry.id === entry.id;

    return (
      <div
        key={entry.id}
        ref={(el) => {
          entryRefs.current[entry.id] = el;
        }}
        className={`transition-colors ${
          isActiveAudioTarget ? 'bg-rose-50/40 ring-1 ring-inset ring-[#8B0000]/35' : 'bg-white'
        }`}
      >
        <div className="flex w-full items-start justify-between gap-3 px-5 py-4 transition-colors hover:bg-slate-50/80">
          <button
            type="button"
            onClick={() => toggleEntry(entry.id)}
            aria-expanded={isExpanded}
            className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B0000] cursor-pointer"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-bold text-[#8B0000] tabular-nums">{entry.code}</span>
              <span aria-hidden="true">·</span>
              <span>
                {grp.code} — {grp.shortTitle}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700">
                {getExamenCiaRubriqueLabel(entry.rubrique)}
              </span>
              {isActiveAudioTarget && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#8B0000]">
                    Audio E-learning en cours
                  </span>
                </>
              )}
              {entry.kind === 'qcm' && chosen && isRevealed && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      isCorrectAnswer ? 'text-emerald-700' : 'text-[#8B0000]'
                    }`}
                  >
                    {isCorrectAnswer ? 'Bonne réponse' : 'À revoir'}
                  </span>
                </>
              )}
              {entry.kind === 'qcm' && chosen && !isRevealed && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-semibold text-slate-700">
                    Réponse : {chosen}
                  </span>
                </>
              )}
            </div>
            <h3 className="mt-1 text-sm font-semibold leading-snug text-slate-900">
              {entry.title}
            </h3>
          </button>

          <div className="mt-0.5 flex shrink-0 items-center gap-1.5">
            {!isDynamicMode && entry.kind === 'cours' && (
              <button
                type="button"
                onClick={() => {
                  setActiveElearningEntryId(entry.id);
                  setOpenEntries((prev) => ({ ...prev, [entry.id]: true }));
                  if (!toolboxSettings.elearningAudioCia) {
                    setElearningAudioCia(true);
                  } else if (activeElearningItem?.entry.id === entry.id) {
                    inlineAudioPlayer.togglePlayPause();
                  }
                }}
                title={`Écouter ${entry.code} en mode E-learning Audio`}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActiveAudioTarget && inlineAudioPlayer.isPlaying
                    ? 'border-[#8B0000] bg-[#8B0000] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#8B0000] hover:bg-rose-50 hover:text-[#8B0000]'
                }`}
              >
                <Headphones className="h-3 w-3" />
                <span>
                  {isActiveAudioTarget && inlineAudioPlayer.isPlaying ? 'En lecture' : 'Écouter'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenEntryNote}
              title={`Prendre une note sur ${entry.code}`}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:bg-rose-50 hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <StickyNote className="h-3 w-3 text-[#8B0000]" />
              <span>Note{itemNotesCount > 0 ? ` (${itemNotesCount})` : ''}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleEntry(entry.id)}
              aria-label={isExpanded ? 'Replier' : 'Déplier'}
              aria-expanded={isExpanded}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/60 cursor-pointer"
            >
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="space-y-3 border-t border-slate-100 bg-slate-50/50 px-5 py-4">
            {entry.kind === 'cours' ? (
              (() => {
                const entryModel = !isDynamicMode
                  ? getCourseModelisationsForGroup(grp.id).find((m) => m.itemCode === entry.code)
                  : undefined;

                return (
                  <div className="space-y-3">
                    <p className="text-[13px] leading-relaxed whitespace-pre-line text-slate-700">
                      {entry.content}
                    </p>
                    {entryModel && (
                      <div className="rounded-lg border border-slate-200 bg-white/80 p-3">
                        <CiaMotionPanel
                          itemCode={entryModel.itemCode}
                          svgMarkup={entryModel.svgMarkup}
                          svgTitle={`Modélisation — ${entryModel.title}`}
                          svgCaption={entryModel.caption}
                          svgFamily={entryModel.family}
                          svgId={entryModel.id}
                          matchScore={entryModel.matchScore}
                          surface="card"
                        />
                      </div>
                    )}
                  </div>
                );
              })()
            ) : (
              <div className="space-y-3">
                <div className="space-y-2">
                  {CHOICE_KEYS.map((key) => {
                    const optionText = entry.choices?.[key];
                    if (!optionText) return null;
                    const isChosen = chosen === key;
                    const isRight = entry.correctKey === key;

                    let optionStyle =
                      'border-slate-200 bg-white text-slate-800 hover:border-[#8B0000]/40 hover:bg-rose-50/40';
                    let badgeStyle = 'border-current/25';
                    if (!isRevealed) {
                      if (isChosen) {
                        optionStyle = 'border-[#8B0000] bg-rose-50/70 text-slate-900';
                        badgeStyle = 'border-[#8B0000] bg-[#8B0000] text-white';
                      }
                    } else {
                      if (isRight) {
                        optionStyle = 'border-emerald-300 bg-emerald-50 text-emerald-950';
                        badgeStyle = 'border-emerald-700 bg-emerald-700 text-white';
                      } else if (isChosen && !isRight) {
                        optionStyle = 'border-rose-300 bg-rose-50 text-rose-800';
                        badgeStyle = 'border-[#8B0000] bg-[#8B0000] text-white';
                      } else {
                        optionStyle = 'border-slate-200 bg-white text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setSelectedAnswers((prev) => ({ ...prev, [entry.id]: key }));
                          const openedAt = qcmOpenedAtRef.current[entry.id];
                          const elapsedQcmSec =
                            toolboxSettings.recordChronometre && openedAt
                              ? Math.max(1, Math.round((Date.now() - openedAt) / 1000))
                              : 0;
                          qcmOpenedAtRef.current[entry.id] = Date.now();
                          recordQcmAttempt({
                            qcmId: entry.id,
                            qcmCode: entry.code,
                            partie: 'Partie 1',
                            section: isDynamicMode ? 'Mode dynamique' : grp.sectionLabel,
                            chapitre: `${grp.code} — ${grp.title}`,
                            titre: entry.title,
                            isCorrect: Boolean(entry.correctKey && key === entry.correctKey),
                            sessionTimeSec: elapsedQcmSec,
                          });
                        }}
                        className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-[13px] transition-colors cursor-pointer ${optionStyle}`}
                      >
                        <span
                          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border font-mono text-[11px] font-bold ${badgeStyle}`}
                        >
                          {key}
                        </span>
                        <span className="flex-1 leading-snug">{optionText}</span>
                        {isRevealed && isRight && (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                        )}
                        {isRevealed && isChosen && !isRight && (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8B0000]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedComments((prev) => ({
                        ...prev,
                        [entry.id]: !prev[entry.id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    {isRevealed ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-[#8B0000]" />
                        <span>Masquer le corrigé</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5 text-[#8B0000]" />
                        <span>Afficher le corrigé</span>
                      </>
                    )}
                  </button>

                  {chosen && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAnswers((prev) => {
                          const next = { ...prev };
                          delete next[entry.id];
                          return next;
                        });
                        setRevealedComments((prev) => {
                          const next = { ...prev };
                          delete next[entry.id];
                          return next;
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Réinitialiser</span>
                    </button>
                  )}
                </div>

                {isRevealed && (
                  <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <div>
                      <p className="text-xs font-bold text-emerald-800">
                        Bonne réponse ({entry.correctKey}) : {entry.correctAnswerText}
                      </p>
                      <p className="mt-1.5 text-[13px] leading-relaxed whitespace-pre-line text-emerald-950">
                        {entry.content}
                      </p>
                    </div>

                    {(() => {
                      const qcmModel = getQcmModelisationForEntry(entry.id);
                      if (!qcmModel) return null;
                      return (
                        <div className="rounded-lg border border-emerald-200/80 bg-white/80 p-3">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-bold text-emerald-900">
                              Modélisation SVG — {qcmModel.title}
                            </p>
                            <span className="font-mono text-[11px] font-semibold text-emerald-700 tabular-nums">
                              {qcmModel.family} · score {qcmModel.matchScore.toFixed(2)}
                            </span>
                          </div>
                          <div className="overflow-hidden rounded-lg border border-slate-200 !bg-white p-2">
                            <img
                              src={toSvgDataUri(qcmModel.svgMarkup)}
                              alt={qcmModel.caption}
                              className="mx-auto aspect-[16/9] w-full max-w-[760px] object-contain"
                            />
                          </div>
                          <p className="mt-2 text-center text-[11px] text-slate-600">
                            Figure : {qcmModel.caption}
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header / Overview Card with E-CIA EXAM Mode Switcher */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#8B0000]">
              E-CIA EXAM ·{' '}
              {isDynamicMode
                ? `Mode dynamique (API n8n) · ${sourceGroups.length} modules chargés`
                : `Mode statique · ${EXAMEN_CIA_DATA.total_cours} fiches de cours · ${EXAMEN_CIA_DATA.total_qcm} QCM corrigés · ${EXAMEN_CIA_DATA.total_groups} thèmes`}
            </p>
            <h1 className="mt-1.5 text-balance text-2xl font-bold tracking-tight text-slate-900">
              {isDynamicMode
                ? 'E-CIA EXAM — Mode dynamique (n8n)'
                : 'E-CIA EXAM — Mode statique (Cours intégral & QCM)'}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              {isDynamicMode
                ? 'Section dédiée aux cours et séries QCM alimentés dynamiquement par appel API vers un endpoint n8n.'
                : 'Retrouvez l’intégralité du cours approfondi sur le Modèle des Trois Lignes de l’IIA (Partie 1 · Section A, Normes mondiales 2025) ainsi que les 25 QCM commentés sur le Triangle de la fraude (Partie 1 · Section D).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(!isDynamicMode || sourceGroups.length > 0) &&
              !(
                ciaSubMode === 'statique' &&
                (activeStaticSection === 'examen-blanc' || activeStaticSection === 'video-login')
              ) && (
                <button
                  type="button"
                  onClick={() => {
                    setOverlayLaunchOpts({ openExplorer: false, vizMode: 'svg' });
                    onOpenSlide();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Mode plein écran</span>
                </button>
              )}
            {!isDynamicMode && activeStaticSection === 'cours-qcm' && (
              <>
                <button
                  type="button"
                  onClick={handleStartElearningSectionA1}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B0000]/30 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-[#8B0000] transition-colors hover:bg-rose-100 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Headphones className="h-3.5 w-3.5" />
                  <span>E-learning Audio (A1 · 3 Lignes)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleChangeSelectedGroup('A1');
                    setOverlayLaunchOpts({
                      openExplorer: true,
                      entryId: 'A1.1',
                      vizMode: 'three',
                    });
                    onOpenSlide();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Box className="h-3.5 w-3.5 text-[#8B0000]" />
                  <span>Animations 3D &amp; Paper.js</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setShowMetaDetails((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Award className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>{showMetaDetails ? 'Masquer programme' : 'Public & objectifs'}</span>
            </button>
            {!isDynamicMode && activeStaticSection === 'cours-qcm' && (
              <button
                type="button"
                onClick={handleJumpToQcmSection}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <ClipboardCheck className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>QCM Section D ({EXAMEN_CIA_DATA.total_qcm})</span>
              </button>
            )}
            {nav && (
              <>
                <button
                  type="button"
                  onClick={() => nav.goToExamenBlancCia(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Timer className="h-3.5 w-3.5 text-[#8B0000]" />
                  <span>Examen Blanc (Interface dédiée)</span>
                </button>
                <button
                  type="button"
                  onClick={() => nav.goToDashboardCia()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-[#8B0000]" />
                  <span>Dashboard CIA</span>
                </button>
                <button
                  type="button"
                  onClick={() => nav.goToNotes()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <StickyNote className="h-3.5 w-3.5 text-[#8B0000]" />
                  <span>Notes ({notes.length})</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* 2 Sections E-CIA EXAM : Mode statique vs Mode dynamique + Sous-sections Mode statique */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <PageNavigationTabs
            variant="default"
            tabs={[
              {
                id: 'statique',
                label: `Mode statique (${EXAMEN_CIA_DATA.total_entries + 125})`,
                icon: <Database className="h-3.5 w-3.5" />,
                active: ciaSubMode === 'statique',
                onClick: () => onSelectCiaSubMode('statique'),
              },
              {
                id: 'dynamique',
                label: 'Mode dynamique · API n8n',
                icon: <Webhook className="h-3.5 w-3.5" />,
                active: ciaSubMode === 'dynamique',
                onClick: () => onSelectCiaSubMode('dynamique'),
              },
            ]}
          />

          {!isDynamicMode && (
            <div
              role="tablist"
              aria-label="Sections du Mode statique E-CIA EXAM"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeStaticSection === 'cours-qcm'}
                onClick={() => handleChangeStaticSection('cours-qcm')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeStaticSection === 'cours-qcm'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Award className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>Cours &amp; QCM ({EXAMEN_CIA_DATA.total_entries})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeStaticSection === 'examen-blanc'}
                onClick={() => handleChangeStaticSection('examen-blanc')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeStaticSection === 'examen-blanc'
                    ? 'bg-[#8B0000] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#8B0000]'
                }`}
              >
                <Timer className="h-3.5 w-3.5" />
                <span>Examen Blanc · Partie 1 (125 Q · 2 h 30)</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeStaticSection === 'video-login'}
                onClick={() => handleChangeStaticSection('video-login')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeStaticSection === 'video-login'
                    ? 'bg-[#8B0000] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#8B0000]'
                }`}
              >
                <Video className="h-3.5 w-3.5" />
                <span>Vidéos CIA (Page Login)</span>
              </button>
            </div>
          )}
        </div>

        {showMetaDetails && (
          <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 md:grid-cols-2">
            <div>
              <h2 className="text-xs font-bold text-slate-900">Public cible</h2>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {EXAMEN_CIA_DATA.public_cible.map((role) => (
                  <li key={role} className="flex items-baseline gap-2">
                    <span className="text-[#8B0000]" aria-hidden="true">
                      •
                    </span>
                    <span>{role}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-900">Objectifs du programme CIA</h2>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {EXAMEN_CIA_DATA.objectifs.map((obj) => (
                  <li key={obj} className="flex items-baseline gap-2">
                    <span className="text-[#8B0000]" aria-hidden="true">
                      •
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* Dynamic Mode Endpoint Panel */}
      {isDynamicMode && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Connexion Endpoint API n8n (cours dynamiques)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Les prochains cours et QCM dynamiques seront chargés depuis votre workflow n8n au
                format JSON CIA. Saisissez une URL d’endpoint lorsqu’il sera déployé pour
                synchroniser les modules ici.
              </p>
            </div>
            {lastSyncedAt && (
              <span className="shrink-0 font-mono text-[11px] font-semibold text-emerald-700">
                Synchronisé à {lastSyncedAt}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Webhook className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="url"
                value={n8nEndpointUrl}
                onChange={(e) => handleSaveN8nUrl(e.target.value)}
                placeholder="https://votre-instance-n8n/webhook/e-cia-cours"
                aria-label="URL de l'endpoint n8n pour les cours dynamiques"
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pr-4 pl-10 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#8B0000] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              disabled={n8nLoading}
              onClick={handleSyncN8nEndpoint}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B0000] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#700000] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {n8nLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Chargement...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Charger depuis n8n</span>
                </>
              )}
            </button>
          </div>

          {n8nError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8B0000]" />
              <span>{n8nError}</span>
            </div>
          )}

          {dynamicGroups.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 text-center">
              <p className="text-sm font-semibold text-slate-900">
                Aucun cours dynamique chargé pour le moment
              </p>
              <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-slate-600">
                Ce compartiment est prêt à recevoir vos flux JSON depuis n8n (sections de cours
                exhaustifs et QCM). En attendant la mise en ligne de votre endpoint n8n, consultez
                l’intégralité des cours et QCM dans le <strong>Mode statique</strong>.
              </p>
              <button
                type="button"
                onClick={() => onSelectCiaSubMode('statique')}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Database className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>Accéder au Mode statique ({EXAMEN_CIA_DATA.total_entries} fiches &amp; QCM)</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* Embedded Examen Blanc section inside Mode statique */}
      {!isDynamicMode && activeStaticSection === 'examen-blanc' && (
        <ExamenBlancCiaView
          slideOpen={slideOpen}
          onOpenSlide={onOpenSlide}
          onCloseSlide={onCloseSlide}
          theme={theme}
          embeddedInStaticMode
        />
      )}

      {/* Embedded Vidéos CIA (Page Login) section inside Mode statique */}
      {!isDynamicMode && activeStaticSection === 'video-login' && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#8B0000]">
                E-CIA EXAM · Portail Vidéos &amp; Page Login
              </p>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                Page Login — Visualisation des vidéos Examen CIA
              </h2>
              <p className="max-w-2xl text-xs leading-relaxed text-slate-600">
                Ouvrez la page Login dédiée en mode plein écran. Ce portail est préparé pour
                diffuser vos vidéos de formation Examen CIA en arrière-plan selon vos prochaines
                instructions.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setLoginVideoOpen(true);
                onOpenSlide();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B0000] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              <span>Ouvrir la page Login</span>
            </button>
          </div>

          {loginVideoUser && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
              <span>
                Session active sur la page Login :{' '}
                <strong>
                  {`${loginVideoUser.prenom || ''} ${loginVideoUser.nom || ''}`.trim() ||
                    loginVideoUser.username}
                </strong>
                {loginVideoUser.role === 'admin' ? ' (Admin / Éditeur)' : ''}
              </span>
              <button
                type="button"
                onClick={() => setLoginVideoUser(null)}
                className="font-semibold text-[#8B0000] hover:underline cursor-pointer"
              >
                Effacer la session
              </button>
            </div>
          )}
        </section>
      )}

      {/* Search & Filter Controls (shown in Mode statique Cours & QCM OR when dynamic n8n groups are loaded) */}
      {sourceGroups.length > 0 &&
        (isDynamicMode || activeStaticSection === 'cours-qcm') && (
        <>
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher par concept, norme (Norme 7.1), triangle de la fraude ou code (A1.1, QCM 04)..."
                  aria-label="Rechercher dans E-CIA EXAM"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pr-9 pl-10 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#8B0000] focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Effacer la recherche"
                    className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setKindFilter((prev) => (prev === 'cours' ? 'all' : 'cours'))}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    kindFilter === 'cours'
                      ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Cours ({totalSourceCours})
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = kindFilter === 'qcm' ? 'all' : 'qcm';
                    setKindFilter(next);
                    if (next === 'qcm') {
                      handleExpandAllQcms();
                    }
                  }}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    kindFilter === 'qcm'
                      ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  QCM ({totalSourceQcm})
                </button>

                <button
                  type="button"
                  onClick={handleToggleExpandAll}
                  disabled={visibleEntryCount === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0"
                >
                  {allVisibleExpanded ? (
                    <>
                      <ChevronsDownUp className="h-3.5 w-3.5" />
                      <span>Tout replier</span>
                    </>
                  ) : (
                    <>
                      <ChevronsUpDown className="h-3.5 w-3.5" />
                      <span>Tout déplier</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Theme Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1.5">
              <button
                type="button"
                onClick={() => handleChangeSelectedGroup(null)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeSelectedGroupId === null
                    ? 'bg-white font-semibold text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isDynamicMode
                  ? `Tous les modules n8n (${totalSourceEntries})`
                  : `Examen CIA cours intégral (${totalSourceEntries})`}
              </button>

              {sourceGroups.map((grp) => {
                const isActive = activeSelectedGroupId === grp.id;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => handleChangeSelectedGroup(grp.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white font-semibold text-[#8B0000] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className="font-mono tabular-nums">{grp.code}</span>
                    {' · '}
                    {grp.shortTitle}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="tabular-nums">
                {visibleEntryCount}{' '}
                {visibleEntryCount > 1 ? 'éléments affichés' : 'élément affiché'} sur{' '}
                {totalSourceEntries}
              </span>
              {(searchQuery || kindFilter !== 'all' || activeSelectedGroupId !== null) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="font-semibold text-[#8B0000] hover:underline"
                >
                  Réinitialiser les filtres
                </button>
              )}
            </div>

            {totalSourceQcm > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Mode résultat QCM :
                  </span>
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setResultModeQcm('immediatement')}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        toolboxSettings.resultModeQcm === 'immediatement'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Immédiatement
                    </button>
                    <button
                      type="button"
                      onClick={() => setResultModeQcm('plus_tard')}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        toolboxSettings.resultModeQcm === 'plus_tard'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Plus tard (fin)
                    </button>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {qcmStats.answered}/{qcmStats.total} répondues
                    {(toolboxSettings.resultModeQcm === 'immediatement' || qcmValidated) &&
                    qcmStats.answered > 0
                      ? ` · Score ${qcmStats.correct}/${qcmStats.total}`
                      : ''}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {toolboxSettings.resultModeQcm === 'plus_tard' && !qcmValidated && (
                    <button
                      type="button"
                      onClick={handleValidateAllQcms}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Valider la série QCM</span>
                    </button>
                  )}
                  {(qcmStats.answered > 0 || qcmValidated) && (
                    <button
                      type="button"
                      onClick={handleResetAllQcms}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Réinitialiser QCM</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {!isDynamicMode && activeStaticSection === 'cours-qcm' && (
              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Headphones className="h-3.5 w-3.5 text-[#8B0000]" />
                      <span>Mode E-learning CIA :</span>
                    </span>

                    <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setElearningMediaModeCia('audio')}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          toolboxSettings.elearningMediaModeCia === 'audio'
                            ? 'bg-white text-[#8B0000] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Headphones className="h-3 w-3" />
                        <span>Audio (Actif)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setElearningMediaModeCia('video')}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          toolboxSettings.elearningMediaModeCia === 'video'
                            ? 'bg-white text-[#8B0000] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Video className="h-3 w-3" />
                        <span>Vidéo (option · bientôt)</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={toolboxSettings.elearningAudioCia}
                      onClick={() => toggleToolboxSetting('elearningAudioCia')}
                      className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        toolboxSettings.elearningAudioCia
                          ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                          toolboxSettings.elearningAudioCia ? 'bg-[#8B0000]' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                            toolboxSettings.elearningAudioCia
                              ? 'translate-x-3.5'
                              : 'translate-x-0.5'
                          }`}
                        />
                      </span>
                      <span>
                        {toolboxSettings.elearningAudioCia ? 'Audio activé' : 'Activer l’audio'}
                      </span>
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={toolboxSettings.elearningAutoAdvanceCia}
                      onClick={() => toggleToolboxSetting('elearningAutoAdvanceCia')}
                      className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        toolboxSettings.elearningAutoAdvanceCia
                          ? 'border-slate-300 bg-slate-50 text-slate-800'
                          : 'border-slate-200 bg-white text-slate-500'
                      }`}
                    >
                      <span
                        className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                          toolboxSettings.elearningAutoAdvanceCia
                            ? 'bg-[#8B0000]'
                            : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                            toolboxSettings.elearningAutoAdvanceCia
                              ? 'translate-x-3.5'
                              : 'translate-x-0.5'
                          }`}
                        />
                      </span>
                      <span>Défilement auto</span>
                    </button>
                  </div>

                  {activeInlineAudioTrack && (
                    <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                      Fiche audio :{' '}
                      <strong className="font-mono text-slate-800">
                        {activeInlineAudioTrack.code}
                      </strong>
                      {activeInlineAudioTrack.hasStudioWav
                        ? ' · Studio Gemini WAV'
                        : ' · Synthèse vocale'}
                    </span>
                  )}
                </div>

                {toolboxSettings.elearningMediaModeCia === 'video' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-700">
                    <span>
                      <strong>Mode Vidéo E-learning CIA (en option) :</strong> les capsules vidéo
                      CIA seront activées ultérieurement. En attendant, la narration audio et le
                      défilement automatique des fiches sont disponibles.
                    </span>
                    <button
                      type="button"
                      onClick={() => setElearningMediaModeCia('audio')}
                      className="font-semibold text-[#8B0000] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Revenir au Mode Audio
                    </button>
                  </div>
                )}

                {toolboxSettings.elearningAudioCia && activeInlineAudioTrack && (
                  <div className="space-y-2">
                    <ElearningAudioBar
                      variant="surface"
                      compact
                      audioOnly
                      elearningEnabled={toolboxSettings.elearningAudioCia}
                      onToggleElearning={() => toggleToolboxSetting('elearningAudioCia')}
                      autoAdvance={toolboxSettings.elearningAutoAdvanceCia}
                      onToggleAutoAdvance={() => toggleToolboxSetting('elearningAutoAdvanceCia')}
                      player={inlineAudioPlayer}
                      trackTitle={activeInlineAudioTrack.title}
                      showTranscript={toolboxSettings.elearningTranscriptCia}
                      onToggleTranscript={() => toggleToolboxSetting('elearningTranscriptCia')}
                    />
                    {toolboxSettings.elearningTranscriptCia && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs leading-relaxed text-slate-700">
                        <p className="mb-1 font-bold text-[#8B0000]">
                          Script formateur ({activeInlineAudioTrack.title}) :
                        </p>
                        <p className="whitespace-pre-line">{activeInlineAudioTrack.speechText}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Entries List Grouped by Theme */}
          {filteredGroups.length === 0 ? (
            <section className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-sm font-semibold text-slate-900">
                Aucun élément ne correspond à votre recherche
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Essayez un autre mot-clé ou réinitialisez les filtres pour consulter l’intégralité
                des {totalSourceEntries} fiches &amp; QCM.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex items-center rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white hover:bg-[#700000]"
              >
                Tout afficher
              </button>
            </section>
          ) : (
            <div className="space-y-4">
              {filteredGroups.map((grp) => {
                const groupModels = !isDynamicMode ? getCourseModelisationsForGroup(grp.id) : [];
                const isModelsOpen = Boolean(openModels[grp.id]);
                const currentIdx = Math.min(
                  activeModelIdx[grp.id] ?? 0,
                  Math.max(0, groupModels.length - 1)
                );
                const activeModel = groupModels[currentIdx];

                return (
                  <section
                    key={grp.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#8B0000] tabular-nums">
                          {grp.sectionLabel} · {grp.plageCodes}
                        </p>
                        <h2 className="mt-0.5 text-sm font-bold text-slate-900">
                          {grp.code} — {grp.title}
                        </h2>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {groupModels.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setOpenModels((prev) => ({ ...prev, [grp.id]: !prev[grp.id] }))
                            }
                            aria-expanded={isModelsOpen}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              isModelsOpen
                                ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span>
                              Modélisations SVG ({groupModels.length})
                            </span>
                            {isModelsOpen ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                        <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                          {grp.entries.length}{' '}
                          {grp.kind === 'qcm'
                            ? grp.entries.length > 1
                              ? 'questions'
                              : 'question'
                            : grp.entries.length > 1
                              ? 'fiches'
                              : 'fiche'}
                        </span>
                      </div>
                    </div>

                    {groupModels.length > 0 && isModelsOpen && activeModel && (
                      <div className="space-y-3 border-b border-slate-200 bg-slate-50/40 px-5 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {groupModels.map((model, mIdx) => (
                            <button
                              key={model.id}
                              type="button"
                              onClick={() =>
                                setActiveModelIdx((prev) => ({ ...prev, [grp.id]: mIdx }))
                              }
                              className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                                mIdx === currentIdx
                                  ? 'border-[#8B0000] bg-[#8B0000] text-white'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <span className="font-mono">{model.itemCode}</span> ·{' '}
                              <span className="capitalize">{model.family}</span>
                            </button>
                          ))}
                        </div>

                        <CiaMotionPanel
                          itemCode={activeModel.itemCode}
                          svgMarkup={activeModel.svgMarkup}
                          svgTitle={activeModel.title}
                          svgCaption={activeModel.caption}
                          svgFamily={activeModel.family}
                          svgId={activeModel.id}
                          matchScore={activeModel.matchScore}
                          surface="card"
                        />
                      </div>
                    )}

                    <div className="divide-y divide-slate-200">
                      {grp.entries.map((entry) => renderEntryRow(entry, grp))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}

      {slideOpen &&
        sourceGroups.length > 0 &&
        (isDynamicMode || activeStaticSection === 'cours-qcm') && (
        <ExamenCiaHeroOverlay
          isOpen={slideOpen}
          selectedGroupId={activeSelectedGroupId}
          onSelectGroupId={handleChangeSelectedGroup}
          groupsOverride={isDynamicMode ? sourceGroups : undefined}
          modeLabel={isDynamicMode ? 'Mode dynamique' : 'Mode statique'}
          theme={theme}
          onToggleTheme={onToggleTheme}
          initialExplorerOpen={overlayLaunchOpts.openExplorer}
          initialEntryId={overlayLaunchOpts.entryId}
          initialVizMode={overlayLaunchOpts.vizMode}
          onClose={() => {
            setOverlayLaunchOpts({ openExplorer: false, vizMode: 'svg' });
            onCloseSlide();
          }}
        />
      )}

      {isLoginVideoOverlayOpen && (
        <CiaLoginView
          isModal={false}
          currentUser={loginVideoUser}
          onCloseModal={() => {
            setLoginVideoOpen(false);
            onCloseSlide();
          }}
          onAuthenticated={(user) => {
            setLoginVideoUser(user);
            setLoginVideoOpen(false);
            onCloseSlide();
          }}
        />
      )}
    </div>
  );
}
