import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Save,
  Search,
  StickyNote,
  Timer,
  X,
  XCircle,
} from 'lucide-react';
import { useAppNavigation } from '../contexts/AppNavigationContext';
import { useCiaToolbox } from '../contexts/CiaToolboxContext';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import {
  CiaMockChoiceKey,
  CiaMockSectionCode,
  EXAMEN_BLANC_PARTIE_1_SECTIONS,
  ExamenBlancQuestion,
} from '../data/examenBlancCiaData';
import { PageNavigationTabs } from './PageNavigationTabs';
import { ToolsMenuButton } from './ToolsMenuButton';

const CHOICE_KEYS: CiaMockChoiceKey[] = ['A', 'B', 'C', 'D'];

export type ExamenBlancTab = 'questionnaire' | 'corrige';
export type ExamenBlancRunMode = 'examen' | 'entrainement';

function formatChrono(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface ExamenBlancCiaHeroOverlayProps {
  isOpen: boolean;
  questions: ExamenBlancQuestion[];
  activeTab: ExamenBlancTab;
  runMode: ExamenBlancRunMode;
  sectionFilter: 'all' | CiaMockSectionCode;
  selectedAnswers: Record<string, CiaMockChoiceKey>;
  correctedQuestions: Record<string, boolean>;
  elapsedSec: number;
  durationSec: number;
  timerRunning: boolean;
  examSubmitted: boolean;
  sessionRecorded: boolean;
  sessionStarted: boolean;
  sessionNumber?: number;
  initialQuestionIndex?: number;
  onChangeTab: (tab: ExamenBlancTab) => void;
  onChangeRunMode: (mode: ExamenBlancRunMode) => void;
  onChangeSectionFilter: (filter: 'all' | CiaMockSectionCode) => void;
  onSelectOption: (questionId: string, optionKey: CiaMockChoiceKey) => void;
  onCorrectQuestion: (questionId: string) => void;
  onToggleTimer: () => void;
  onToggleSessionRecorded: (checked: boolean) => void;
  onResetExam: () => void;
  onSubmitAndSave: () => void;
  theme?: 'light' | 'dark';
  onClose: () => void;
}

export function ExamenBlancCiaHeroOverlay({
  isOpen,
  questions,
  activeTab,
  runMode,
  sectionFilter,
  selectedAnswers,
  correctedQuestions,
  elapsedSec,
  durationSec,
  timerRunning,
  examSubmitted,
  sessionRecorded,
  sessionStarted,
  sessionNumber,
  initialQuestionIndex = 0,
  onChangeTab,
  onChangeRunMode,
  onChangeSectionFilter,
  onSelectOption,
  onCorrectQuestion,
  onToggleTimer,
  onToggleSessionRecorded,
  onResetExam,
  onSubmitAndSave,
  theme = 'dark',
  onClose,
}: ExamenBlancCiaHeroOverlayProps) {
  const nav = useAppNavigation();
  const { notes, openNoteComposer } = useCiaToolbox();
  const {
    isFullscreen,
    applyAutoFullscreenForView,
    registerFullscreenHost,
    updateRecordingContext,
  } = useScreenRecorder();

  const [questionIndex, setQuestionIndex] = useState(initialQuestionIndex);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    'Section A': true,
    'Section B': false,
    'Section C': false,
    'Section D': false,
  });

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const contentScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setQuestionIndex(initialQuestionIndex);
  }, [initialQuestionIndex]);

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

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return questions.filter((item) => {
      if (sectionFilter !== 'all' && item.section !== sectionFilter) return false;
      if (!q) return true;
      const hay = `${item.code} ${item.section} ${item.chapitre} ${item.title} ${item.choices.A} ${item.choices.B} ${item.choices.C} ${item.choices.D}`.toLowerCase();
      return hay.includes(q);
    });
  }, [questions, sectionFilter, searchQuery]);

  const safeIdx = Math.max(
    0,
    Math.min(Math.max(filteredQuestions.length - 1, 0), questionIndex)
  );
  const currentQuestion = filteredQuestions[safeIdx] ?? questions[0];

  useEffect(() => {
    if (!isOpen || !currentQuestion) return;
    updateRecordingContext(
      'Examen Blanc CIA · Partie 1',
      `${currentQuestion.code} (${currentQuestion.section})`
    );
  }, [isOpen, currentQuestion, updateRecordingContext]);

  useEffect(() => {
    if (contentScrollRef.current) {
      contentScrollRef.current.scrollTop = 0;
    }
  }, [safeIdx]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && safeIdx < filteredQuestions.length - 1) {
        e.preventDefault();
        setQuestionIndex(safeIdx + 1);
      } else if (e.key === 'ArrowLeft' && safeIdx > 0) {
        e.preventDefault();
        setQuestionIndex(safeIdx - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, safeIdx, filteredQuestions.length, onClose]);

  if (!isOpen) return null;

  const answeredCount = questions.filter((q) => selectedAnswers[q.id] !== undefined).length;
  const correctCount = questions.filter(
    (q) => selectedAnswers[q.id] === q.correctKey
  ).length;
  const remainingSec = Math.max(0, durationSec - elapsedSec);
  const isTimeWarning = remainingSec <= 600 && remainingSec > 0;
  const isTimeUp = remainingSec === 0;

  const chosen = currentQuestion ? selectedAnswers[currentQuestion.id] : undefined;
  const isRevealed = currentQuestion
    ? activeTab === 'corrige' ||
      examSubmitted ||
      (runMode === 'entrainement' &&
        (Boolean(correctedQuestions[currentQuestion.id]) || chosen !== undefined))
    : false;
  const isCorrect = currentQuestion ? chosen === currentQuestion.correctKey : false;

  const avgPaceSec =
    answeredCount > 0 ? Math.round(elapsedSec / answeredCount) : 0;

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 bg-[#141414] text-[#f5f5f5] overflow-hidden ${
        theme === 'light' ? 'theme-light-overlay' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Examen Blanc CIA — Partie 1 (Mode plein écran)"
    >
      <div
        className={`mx-auto flex h-full flex-col overflow-hidden transition-all ${
          isFullscreen ? 'w-full max-w-none' : 'max-w-[1520px] p-1.5 sm:p-3'
        }`}
      >
        <div
          className={`flex min-h-0 flex-1 flex-col overflow-hidden bg-[#1e1e1e] ${
            isFullscreen
              ? 'rounded-none border-0'
              : 'rounded-2xl border border-[#2c2c2c] shadow-[0_0_0_100vmax_rgba(0,0,0,0.78)]'
          }`}
        >
          {/* Top Header */}
          <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#2c2c2c] px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <PageNavigationTabs
                variant="overlay"
                compact
                tabs={[
                  {
                    id: 'examen-blanc-cia',
                    label: 'Examen Blanc CIA',
                    icon: <Timer className="h-3 w-3" />,
                    active: true,
                  },
                ]}
              />

              <div className="hidden items-center gap-2 text-xs text-[#a8a8a8] tabular-nums lg:flex">
                <span>Partie 1 · 125 questions</span>
                <span aria-hidden="true">·</span>
                <span>
                  {answeredCount} / {questions.length} répondues
                </span>
              </div>
            </div>

            {/* Live Chronometer Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-bold tabular-nums ${
                  isTimeUp
                    ? 'border-rose-500/70 bg-rose-950/60 text-rose-200'
                    : isTimeWarning
                      ? 'border-amber-400/70 bg-amber-950/50 text-amber-200'
                      : 'border-[#2c2c2c] bg-[#141414] text-[#f5f5f5]'
                }`}
              >
                <Clock className="h-3.5 w-3.5 text-[#ec4899]" />
                <span>Restant {formatChrono(remainingSec)}</span>
                <span className="text-[#737373]" aria-hidden="true">
                  /
                </span>
                <span className="text-[#a8a8a8]">Écoulé {formatChrono(elapsedSec)}</span>
              </div>

              <button
                type="button"
                disabled={examSubmitted || isTimeUp}
                onClick={onToggleTimer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {timerRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[#ec4899]" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-[#ec4899]" />
                    <span>{sessionStarted || elapsedSec > 0 ? 'Reprendre' : 'Démarrer'}</span>
                  </>
                )}
              </button>

              <label
                title={
                  sessionRecorded
                    ? 'Session enregistrée : ses paramètres et statistiques sont pris en compte dans le Dashboard CIA. Décochez pour ignorer les statistiques de cette session.'
                    : 'Cochez pour enregistrer cette session et prendre en compte ses statistiques (activée automatiquement au clic sur Démarrer).'
                }
                className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer select-none ${
                  sessionRecorded
                    ? 'border-emerald-500/60 bg-emerald-950/45 text-emerald-200 hover:border-emerald-400'
                    : 'border-[#2c2c2c] bg-[#141414] text-[#a8a8a8] hover:border-[#ec4899] hover:text-white'
                }`}
              >
                <input
                  type="checkbox"
                  checked={sessionRecorded}
                  onChange={(e) => onToggleSessionRecorded(e.target.checked)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    sessionRecorded
                      ? 'border-emerald-400 bg-emerald-500 text-white'
                      : 'border-[#525252] bg-[#1e1e1e] text-transparent'
                  }`}
                >
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
                <span>Session enregistrée</span>
              </label>

              <div
                role="tablist"
                aria-label="Affichage examen blanc"
                className="flex items-center gap-1 rounded-lg bg-[#141414] p-0.5 border border-[#2c2c2c]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'questionnaire'}
                  onClick={() => onChangeTab('questionnaire')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'questionnaire'
                      ? 'bg-[#2c2c2c] text-white'
                      : 'text-[#a8a8a8] hover:text-white'
                  }`}
                >
                  Questionnaire
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'corrige'}
                  onClick={() => onChangeTab('corrige')}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'corrige'
                      ? 'bg-[#ec4899] text-white'
                      : 'text-[#d4d4d4] hover:text-white'
                  }`}
                >
                  <ClipboardCheck className="h-3 w-3" />
                  <span>Corrigé</span>
                </button>
              </div>

              {nav && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      nav.goToDashboardCia();
                    }}
                    className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BarChart3 className="h-3.5 w-3.5 text-[#ec4899]" />
                    <span>Dashboard CIA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      nav.goToNotes();
                    }}
                    className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <StickyNote className="h-3.5 w-3.5 text-[#ec4899]" />
                    <span>Notes ({notes.length})</span>
                  </button>
                </>
              )}

              <ToolsMenuButton variant="overlay" compact />

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#ec4899] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#db2777] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Fermer</span>
              </button>
            </div>
          </div>

          {/* Body: Left Section/Question Navigator + Right Question Stage */}
          <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-hidden md:grid-cols-[310px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
            {/* Left Sidebar Navigator */}
            <aside className="flex min-h-0 max-h-56 flex-col overflow-hidden border-b border-[#2c2c2c] bg-[#141414]/65 md:h-full md:max-h-none md:border-r md:border-b-0">
              <div className="shrink-0 space-y-2 border-b border-[#2c2c2c] p-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#a8a8a8]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setQuestionIndex(0);
                    }}
                    placeholder="Rechercher (EB1-012, Norme 7.1...)"
                    aria-label="Rechercher une question d'examen blanc"
                    className="h-8 w-full rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] pr-8 pl-8 text-xs text-[#f5f5f5] placeholder:text-[#737373] focus:border-[#ec4899] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Effacer"
                      className="absolute top-1/2 right-2 -translate-y-1/2 text-[#a8a8a8] hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeSectionFilter('all');
                      setQuestionIndex(0);
                    }}
                    className={`rounded border px-2 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                      sectionFilter === 'all'
                        ? 'border-[#ec4899] bg-[#ec4899]/15 text-[#ec4899]'
                        : 'border-[#2c2c2c] bg-[#1e1e1e] text-[#a8a8a8] hover:text-white'
                    }`}
                  >
                    Toutes ({questions.length})
                  </button>
                  {EXAMEN_BLANC_PARTIE_1_SECTIONS.map((sec) => (
                    <button
                      key={sec.section}
                      type="button"
                      onClick={() => {
                        onChangeSectionFilter(sec.section);
                        setQuestionIndex(0);
                      }}
                      className={`rounded border px-2 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                        sectionFilter === sec.section
                          ? 'border-[#ec4899] bg-[#ec4899]/15 text-[#ec4899]'
                          : 'border-[#2c2c2c] bg-[#1e1e1e] text-[#a8a8a8] hover:text-white'
                      }`}
                    >
                      {sec.section.replace('Section ', 'Sec. ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2.5 space-y-1.5">
                {EXAMEN_BLANC_PARTIE_1_SECTIONS.filter(
                  (s) => sectionFilter === 'all' || s.section === sectionFilter
                ).map((sec) => {
                  const secItems = filteredQuestions.filter((q) => q.section === sec.section);
                  if (secItems.length === 0) return null;
                  const isOpenSec =
                    Boolean(searchQuery.trim()) ||
                    sectionFilter !== 'all' ||
                    Boolean(expandedSections[sec.section]);

                  return (
                    <div key={sec.section}>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSections((prev) => ({
                            ...prev,
                            [sec.section]: !prev[sec.section],
                          }))
                        }
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-[#e5e5e5] hover:bg-[#242424] cursor-pointer"
                      >
                        <span className="truncate">{sec.section}</span>
                        <span className="flex items-center gap-1.5 font-mono text-[10px] text-[#a8a8a8] tabular-nums">
                          <span>{secItems.length}</span>
                          {isOpenSec ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>

                      {isOpenSec && (
                        <div className="mt-1 ml-2 space-y-0.5 border-l border-[#2c2c2c] pl-2">
                          {secItems.map((item) => {
                            const fIdx = filteredQuestions.findIndex((x) => x.id === item.id);
                            const isCurrent = fIdx === safeIdx;
                            const ans = selectedAnswers[item.id];
                            const itemRevealed =
                              activeTab === 'corrige' ||
                              examSubmitted ||
                              (runMode === 'entrainement' &&
                                (Boolean(correctedQuestions[item.id]) || ans !== undefined));
                            const itemOk = ans === item.correctKey;

                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setQuestionIndex(fIdx)}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] transition-colors cursor-pointer ${
                                  isCurrent
                                    ? 'bg-[#ec4899] font-bold text-white'
                                    : 'text-[#d4d4d4] hover:bg-[#262626]'
                                }`}
                              >
                                <span className="truncate">
                                  <span className="mr-1.5 font-mono text-[10px] tabular-nums opacity-85">
                                    {item.code}
                                  </span>
                                  <span>{item.chapitre}</span>
                                </span>
                                {ans && (
                                  <span
                                    className={`shrink-0 font-mono text-[10px] font-bold ${
                                      isCurrent
                                        ? 'text-white'
                                        : itemRevealed
                                          ? itemOk
                                            ? 'text-emerald-400'
                                            : 'text-rose-400'
                                          : 'text-[#ec4899]'
                                    }`}
                                  >
                                    {itemRevealed ? (itemOk ? 'OK' : 'Rev.') : ans}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="shrink-0 border-t border-[#2c2c2c] bg-[#1b1b1b] px-3 py-2.5 text-[11px] text-[#a8a8a8] space-y-1.5">
                <div className="flex items-center justify-between tabular-nums">
                  <span>Mode résultat :</span>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeRunMode(runMode === 'examen' ? 'entrainement' : 'examen')
                    }
                    className="font-semibold text-[#ec4899] hover:underline cursor-pointer"
                  >
                    {runMode === 'examen' ? 'Plus tard (Examen réel)' : 'Immédiat (Entraînement)'}
                  </button>
                </div>
                <div className="flex items-center justify-between tabular-nums">
                  <span>Périmètre :</span>
                  <span className="font-mono text-[#f5f5f5]">
                    {sectionFilter === 'all' ? 'Toutes sections' : sectionFilter}
                  </span>
                </div>
                <div className="flex items-center justify-between tabular-nums">
                  <span>Cadence moyenne :</span>
                  <span className="font-mono text-[#f5f5f5]">
                    {avgPaceSec > 0 ? `${avgPaceSec} s / q` : '1 min 12 s cible'}
                  </span>
                </div>
                <div className="flex items-center justify-between tabular-nums">
                  <span>Statistiques :</span>
                  <span
                    className={`font-semibold ${
                      sessionRecorded ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {sessionRecorded
                      ? sessionNumber
                        ? `Session #${sessionNumber} suivie`
                        : 'Session enregistrée'
                      : 'Non prise en compte'}
                  </span>
                </div>
              </div>
            </aside>

            {/* Right Focused Question Stage */}
            <div className="flex min-h-0 flex-col overflow-hidden">
              {currentQuestion ? (
                <>
                  <div
                    ref={contentScrollRef}
                    className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 pb-8 sm:p-8"
                  >
                    <div className="mx-auto max-w-4xl space-y-5">
                      {/* Metadata Line (Zero Pill) */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2c2c2c] pb-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#a8a8a8]">
                          <span className="font-mono font-bold text-[#ec4899] tabular-nums">
                            {currentQuestion.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{currentQuestion.partie}</span>
                          <span aria-hidden="true">·</span>
                          <span>{currentQuestion.section}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#f5f5f5] font-medium">
                            {currentQuestion.chapitre}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openNoteComposer({
                                sourceType: 'examen-blanc',
                                itemId: currentQuestion.id,
                                itemCode: currentQuestion.code,
                                partie: currentQuestion.partie,
                                section: currentQuestion.section,
                                chapitre: currentQuestion.chapitre,
                                titre: currentQuestion.title,
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-2.5 py-1 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <StickyNote className="h-3.5 w-3.5 text-[#ec4899]" />
                            <span>
                              Note
                              {(() => {
                                const cnt = notes.filter(
                                  (n) => n.itemId === currentQuestion.id
                                ).length;
                                return cnt > 0 ? ` (${cnt})` : '';
                              })()}
                            </span>
                          </button>

                          {isRevealed && chosen && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                isCorrect ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {isCorrect ? (
                                <CheckCircle2 className="h-4 w-4" />
                              ) : (
                                <XCircle className="h-4 w-4" />
                              )}
                              <span>{isCorrect ? 'Bonne réponse' : 'À revoir'}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <h2 className="text-lg font-bold leading-snug text-[#f5f5f5] sm:text-xl">
                        {currentQuestion.title}
                      </h2>

                      <div className="space-y-2.5">
                        {CHOICE_KEYS.map((key) => {
                          const optionText = currentQuestion.choices[key];
                          const isSelected = chosen === key;
                          const isRight = currentQuestion.correctKey === key;

                          let btnCls =
                            'border-[#2c2c2c] bg-[#141414] text-[#e5e5e5] hover:border-[#ec4899]';
                          if (!isRevealed) {
                            if (isSelected) {
                              btnCls =
                                'border-[#ec4899] bg-[#ec4899]/15 text-white';
                            }
                          } else if (isRight) {
                            btnCls =
                              'border-emerald-500/70 bg-emerald-950/60 text-emerald-100';
                          } else if (isSelected && !isRight) {
                            btnCls = 'border-rose-500/70 bg-rose-950/60 text-rose-100';
                          } else {
                            btnCls = 'border-[#2c2c2c] bg-[#141414]/60 text-[#a8a8a8]';
                          }

                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => onSelectOption(currentQuestion.id, key)}
                              aria-pressed={isSelected}
                              className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${btnCls}`}
                            >
                              <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/30 font-mono text-xs font-bold">
                                {key}
                              </span>
                              <span className="flex-1 leading-snug">{optionText}</span>
                              {isRevealed && isRight && (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                              )}
                              {isRevealed && isSelected && !isRight && (
                                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {runMode === 'entrainement' && !isRevealed && (
                            <button
                              type="button"
                              onClick={() => onCorrectQuestion(currentQuestion.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] hover:border-[#ec4899] cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5 text-[#ec4899]" />
                              <span>Corriger cette question</span>
                            </button>
                          )}

                          {runMode === 'examen' && !examSubmitted && activeTab === 'questionnaire' && (
                            <span className="inline-flex items-center gap-1.5 text-xs text-[#a8a8a8]">
                              <EyeOff className="h-3.5 w-3.5 text-[#ec4899]" />
                              <span>
                                Mode Examen réel : corrigé masqué jusqu’au dépôt final.
                              </span>
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={onSubmitAndSave}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#ec4899] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#db2777] cursor-pointer"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>
                              {examSubmitted
                                ? 'Mettre à jour la session Toolbox CIA'
                                : 'Terminer & enregistrer l’examen'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={onResetExam}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-3 py-2 text-xs font-medium text-[#d4d4d4] hover:border-[#ec4899] hover:text-white cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Réinitialiser</span>
                          </button>
                        </div>
                      </div>

                      {!sessionRecorded ? (
                        <p className="text-[11px] text-amber-300">
                          Session non enregistrée : la coche « Session enregistrée » est décochée, les statistiques de cette session ne sont pas prises en compte dans le Dashboard CIA.
                        </p>
                      ) : (
                        <p className="text-[11px] text-emerald-300">
                          Session enregistrée{sessionNumber ? ` (#${sessionNumber})` : ''} — Paramètres ({runMode === 'examen' ? 'Examen réel' : 'Entraînement'}, {sectionFilter === 'all' ? 'Toutes sections' : sectionFilter}, cible 02:30:00) suivis dans le Dashboard CIA.
                        </p>
                      )}

                      {isRevealed && (
                        <div className="space-y-2 rounded-xl border border-emerald-500/60 bg-emerald-950/50 p-4 text-emerald-100">
                          <p className="text-xs font-bold text-emerald-300">
                            Bonne réponse ({currentQuestion.correctKey}) :{' '}
                            {currentQuestion.correctAnswerText}
                          </p>
                          <p className="text-sm leading-relaxed whitespace-pre-line">
                            {currentQuestion.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bottom Step Footer */}
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#2c2c2c] bg-[#1e1e1e] px-5 py-3.5 sm:px-8">
                    <button
                      type="button"
                      disabled={safeIdx === 0}
                      onClick={() => setQuestionIndex(Math.max(0, safeIdx - 1))}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Précédente</span>
                    </button>

                    <div className="flex items-center gap-3 font-mono text-xs text-[#a8a8a8] tabular-nums">
                      <span>
                        Question {safeIdx + 1} / {filteredQuestions.length}
                      </span>
                      {(examSubmitted || activeTab === 'corrige') && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-emerald-400">
                            Score : {correctCount} / {questions.length} (
                            {Math.round((correctCount / Math.max(questions.length, 1)) * 100)} %)
                          </span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={safeIdx >= filteredQuestions.length - 1}
                      onClick={() =>
                        setQuestionIndex(Math.min(filteredQuestions.length - 1, safeIdx + 1))
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] disabled:opacity-35 cursor-pointer"
                    >
                      <span>Suivante</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="m-auto p-6 text-center text-sm text-[#a8a8a8]">
                  Aucune question ne correspond à votre filtre.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
