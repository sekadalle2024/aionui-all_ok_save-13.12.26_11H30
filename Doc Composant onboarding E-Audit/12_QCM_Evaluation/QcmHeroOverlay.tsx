import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  StickyNote,
  Timer,
  X,
  XCircle,
} from 'lucide-react';
import { useAppNavigation } from '../contexts/AppNavigationContext';
import { QcmResultMode, useCiaToolbox } from '../contexts/CiaToolboxContext';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import { QCM_MODULES, QcmQuestion } from '../data/qcmData';
import { PageNavigationTabs } from './PageNavigationTabs';
import { ToolsMenuButton } from './ToolsMenuButton';

export type QcmTab = 'questionnaire' | 'corrige';

export interface FlatQcmQuestion extends QcmQuestion {
  globalNumero: number;
  globalCode: string;
  moduleId: string;
  moduleNumero: string;
  moduleShortTitle: string;
  moduleTitle: string;
}

export const ALL_QCM_QUESTIONS: FlatQcmQuestion[] = (() => {
  const list: FlatQcmQuestion[] = [];
  let counter = 1;
  QCM_MODULES.forEach((mod) => {
    mod.questions.forEach((q) => {
      list.push({
        ...q,
        globalNumero: counter,
        globalCode: `QCM-${String(counter).padStart(2, '0')}`,
        moduleId: mod.id,
        moduleNumero: mod.numero,
        moduleShortTitle: mod.shortTitle,
        moduleTitle: mod.title,
      });
      counter += 1;
    });
  });
  return list;
})();

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface QcmHeroOverlayProps {
  isOpen: boolean;
  questions: FlatQcmQuestion[];
  activeTab: QcmTab;
  resultMode: QcmResultMode;
  moduleFilter: 'all' | string;
  selectedAnswers: Record<string, number>;
  correctedQuestions: Record<string, boolean>;
  qcmSubmitted: boolean;
  initialQuestionIndex?: number;
  onChangeTab: (tab: QcmTab) => void;
  onChangeResultMode: (mode: QcmResultMode) => void;
  onChangeModuleFilter: (filter: 'all' | string) => void;
  onSelectOption: (question: FlatQcmQuestion, optionIndex: number) => void;
  onCorrectQuestion: (questionId: string) => void;
  onValidateAll: () => void;
  onResetAll: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onClose: () => void;
}

export function QcmHeroOverlay({
  isOpen,
  questions,
  activeTab,
  resultMode,
  moduleFilter,
  selectedAnswers,
  correctedQuestions,
  qcmSubmitted,
  initialQuestionIndex = 0,
  onChangeTab,
  onChangeResultMode,
  onChangeModuleFilter,
  onSelectOption,
  onCorrectQuestion,
  onValidateAll,
  onResetAll,
  theme = 'dark',
  onClose,
}: QcmHeroOverlayProps) {
  const nav = useAppNavigation();
  const {
    settings: toolboxSettings,
    chronoRunning,
    chronoElapsedSec,
    toggleChrono,
    notes,
    openNoteComposer,
  } = useCiaToolbox();
  const {
    isFullscreen,
    applyAutoFullscreenForView,
    registerFullscreenHost,
    updateRecordingContext,
  } = useScreenRecorder();

  const [questionIndex, setQuestionIndex] = useState(initialQuestionIndex);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    QCM_MODULES.forEach((m, i) => {
      initial[m.id] = i === 0;
    });
    return initial;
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
      if (moduleFilter !== 'all' && item.moduleId !== moduleFilter) return false;
      if (!q) return true;
      const hay =
        `${item.globalCode} ${item.moduleNumero} ${item.moduleShortTitle} ${item.reference} ${item.question} ${item.options.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [questions, moduleFilter, searchQuery]);

  const safeIdx = Math.max(
    0,
    Math.min(Math.max(filteredQuestions.length - 1, 0), questionIndex)
  );
  const currentQuestion = filteredQuestions[safeIdx] ?? questions[0];

  useEffect(() => {
    if (!isOpen || !currentQuestion) return;
    updateRecordingContext(
      'QCM & Évaluation · Liste unique',
      `${currentQuestion.globalCode} — ${currentQuestion.moduleShortTitle}`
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
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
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
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;
  const revealedCount = questions.filter(
    (q) =>
      activeTab === 'corrige' ||
      qcmSubmitted ||
      (resultMode === 'immediatement' && selectedAnswers[q.id] !== undefined) ||
      Boolean(correctedQuestions[q.id])
  ).length;

  const chosen = currentQuestion ? selectedAnswers[currentQuestion.id] : undefined;
  const isRevealed = currentQuestion
    ? activeTab === 'corrige' ||
      qcmSubmitted ||
      (resultMode === 'immediatement' && chosen !== undefined) ||
      Boolean(correctedQuestions[currentQuestion.id])
    : false;
  const isCorrect = currentQuestion ? chosen === currentQuestion.correctIndex : false;
  const currentNotesCount = currentQuestion
    ? notes.filter(
        (n) => n.itemId === currentQuestion.id || n.itemCode === currentQuestion.globalCode
      ).length
    : 0;

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 bg-[#141414] text-[#f5f5f5] overflow-hidden ${
        theme === 'light' ? 'theme-light-overlay' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="QCM & Évaluation — Liste unique (Mode plein écran)"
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
                    id: 'qcm',
                    label: 'QCM & Évaluation',
                    icon: <ClipboardCheck className="h-3 w-3" />,
                    active: true,
                  },
                ]}
              />

              <div className="hidden items-center gap-2 text-xs text-[#a8a8a8] tabular-nums lg:flex">
                <span>Liste unique · {questions.length} questions</span>
                <span aria-hidden="true">·</span>
                <span>
                  {answeredCount} / {questions.length} répondues
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {toolboxSettings.recordChronometre && (
                <button
                  type="button"
                  onClick={toggleChrono}
                  title={chronoRunning ? 'Mettre le chrono en pause' : 'Démarrer le chrono'}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-2.5 py-1.5 font-mono text-xs font-bold text-[#f5f5f5] hover:border-[#ec4899] tabular-nums cursor-pointer"
                >
                  <Clock className="h-3.5 w-3.5 text-[#ec4899]" />
                  <span>{formatClock(chronoElapsedSec)}</span>
                </button>
              )}

              {/* Switch Mode Résultat */}
              <div
                role="group"
                aria-label="Mode résultat QCM"
                className="inline-flex items-center gap-1 rounded-lg border border-[#2c2c2c] bg-[#141414] p-0.5 text-[11px] font-semibold"
              >
                <button
                  type="button"
                  onClick={() => onChangeResultMode('immediatement')}
                  className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap cursor-pointer ${
                    resultMode === 'immediatement'
                      ? 'bg-[#ec4899] text-white'
                      : 'text-[#a8a8a8] hover:text-white'
                  }`}
                >
                  Résultat immédiat
                </button>
                <button
                  type="button"
                  onClick={() => onChangeResultMode('plus_tard')}
                  className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap cursor-pointer ${
                    resultMode === 'plus_tard'
                      ? 'bg-[#ec4899] text-white'
                      : 'text-[#a8a8a8] hover:text-white'
                  }`}
                >
                  Plus tard
                </button>
              </div>

              <div
                role="tablist"
                aria-label="Affichage QCM"
                className="flex items-center gap-1 rounded-lg border border-[#2c2c2c] bg-[#141414] p-0.5"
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
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    nav.goToNotes();
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-2.5 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <StickyNote className="h-3.5 w-3.5 text-[#ec4899]" />
                  <span>Notes ({notes.length})</span>
                </button>
              )}

              {nav && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    nav.goToDashboardCia();
                  }}
                  className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-2.5 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-[#ec4899]" />
                  <span>Dashboard CIA</span>
                </button>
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

          {/* Body: Left Liste-Unique Navigator + Right Focused Question Stage */}
          <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-hidden md:grid-cols-[310px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
            {/* Left Sidebar */}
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
                    placeholder="Rechercher (QCM-04, balance, FRAP...)"
                    aria-label="Rechercher une question QCM"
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
                      onChangeModuleFilter('all');
                      setQuestionIndex(0);
                    }}
                    className={`rounded border px-2 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                      moduleFilter === 'all'
                        ? 'border-[#ec4899] bg-[#ec4899]/15 text-[#ec4899]'
                        : 'border-[#2c2c2c] bg-[#1e1e1e] text-[#a8a8a8] hover:text-white'
                    }`}
                  >
                    Toutes ({questions.length})
                  </button>
                  {QCM_MODULES.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => {
                        onChangeModuleFilter(mod.id);
                        setQuestionIndex(0);
                      }}
                      className={`rounded border px-2 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                        moduleFilter === mod.id
                          ? 'border-[#ec4899] bg-[#ec4899]/15 text-[#ec4899]'
                          : 'border-[#2c2c2c] bg-[#1e1e1e] text-[#a8a8a8] hover:text-white'
                      }`}
                    >
                      Mod. {mod.numero}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2.5 space-y-1.5">
                {QCM_MODULES.filter(
                  (m) => moduleFilter === 'all' || m.id === moduleFilter
                ).map((mod) => {
                  const modItems = filteredQuestions.filter((q) => q.moduleId === mod.id);
                  if (modItems.length === 0) return null;
                  const isOpenMod =
                    Boolean(searchQuery.trim()) ||
                    moduleFilter !== 'all' ||
                    expandedModules[mod.id] !== false;

                  return (
                    <div key={mod.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedModules((prev) => ({
                            ...prev,
                            [mod.id]: !isOpenMod,
                          }))
                        }
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-[#e5e5e5] hover:bg-[#242424] cursor-pointer"
                      >
                        <span className="truncate">
                          <span className="mr-1.5 font-mono text-[11px] text-[#ec4899] tabular-nums">
                            {mod.numero}
                          </span>
                          <span>{mod.shortTitle}</span>
                        </span>
                        <span className="flex items-center gap-1.5 font-mono text-[10px] text-[#a8a8a8] tabular-nums">
                          <span>{modItems.length}</span>
                          {isOpenMod ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>

                      {isOpenMod && (
                        <div className="mt-1 ml-2 space-y-0.5 border-l border-[#2c2c2c] pl-2">
                          {modItems.map((item) => {
                            const fIdx = filteredQuestions.findIndex((x) => x.id === item.id);
                            const isCurrent = fIdx === safeIdx;
                            const ansIdx = selectedAnswers[item.id];
                            const itemRevealed =
                              activeTab === 'corrige' ||
                              qcmSubmitted ||
                              (resultMode === 'immediatement' && ansIdx !== undefined) ||
                              Boolean(correctedQuestions[item.id]);
                            const itemOk = ansIdx === item.correctIndex;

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
                                    {item.globalCode}
                                  </span>
                                  <span>{item.question}</span>
                                </span>
                                {ansIdx !== undefined && (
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
                                    {itemRevealed
                                      ? itemOk
                                        ? 'OK'
                                        : 'Rev.'
                                      : OPTION_LETTERS[ansIdx]}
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
                      onChangeResultMode(
                        resultMode === 'immediatement' ? 'plus_tard' : 'immediatement'
                      )
                    }
                    className="font-semibold text-[#ec4899] hover:underline cursor-pointer"
                  >
                    {resultMode === 'immediatement' ? 'Immédiatement' : 'Plus tard'}
                  </button>
                </div>
                <div className="flex items-center justify-between tabular-nums">
                  <span>Périmètre :</span>
                  <span className="font-mono text-[#f5f5f5]">
                    {moduleFilter === 'all'
                      ? 'Liste unique (25)'
                      : `Mod. ${QCM_MODULES.find((m) => m.id === moduleFilter)?.numero ?? ''}`}
                  </span>
                </div>
                <div className="flex items-center justify-between tabular-nums">
                  <span>Score visible :</span>
                  <span className="font-mono text-[#f5f5f5]">
                    {revealedCount > 0 ? `${correctCount} / ${questions.length}` : 'Masqué'}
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
                      {/* Metadata Line + Note Button (Zero Pill) */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2c2c2c] pb-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#a8a8a8]">
                          <span className="font-mono font-bold text-[#ec4899] tabular-nums">
                            {currentQuestion.globalCode}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            Module {currentQuestion.moduleNumero} — {currentQuestion.moduleShortTitle}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#f5f5f5] font-medium">
                            {currentQuestion.reference}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {isRevealed && chosen !== undefined && (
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

                          <button
                            type="button"
                            onClick={() =>
                              openNoteComposer({
                                sourceType: 'qcm',
                                itemId: currentQuestion.id,
                                itemCode: currentQuestion.globalCode,
                                partie: 'Suite E-audit · QCM',
                                section: `Module ${currentQuestion.moduleNumero} · ${currentQuestion.moduleShortTitle}`,
                                chapitre: currentQuestion.reference,
                                titre: currentQuestion.question,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-[#2c2c2c] bg-[#141414] px-2.5 py-1 text-[11px] font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] cursor-pointer"
                          >
                            <StickyNote className="h-3 w-3 text-[#ec4899]" />
                            <span>
                              Note{currentNotesCount > 0 ? ` (${currentNotesCount})` : ''}
                            </span>
                          </button>
                        </div>
                      </div>

                      <h2 className="text-lg font-bold leading-snug text-[#f5f5f5] sm:text-xl">
                        {currentQuestion.question}
                      </h2>

                      <div className="space-y-2.5">
                        {currentQuestion.options.map((optText, idx) => {
                          const isSelected = chosen === idx;
                          const isRight = currentQuestion.correctIndex === idx;

                          let btnCls =
                            'border-[#2c2c2c] bg-[#141414] text-[#e5e5e5] hover:border-[#ec4899]';
                          if (!isRevealed) {
                            if (isSelected) {
                              btnCls = 'border-[#ec4899] bg-[#ec4899]/15 text-white';
                            }
                          } else if (isRight) {
                            btnCls = 'border-emerald-500/70 bg-emerald-950/60 text-emerald-100';
                          } else if (isSelected && !isRight) {
                            btnCls = 'border-rose-500/70 bg-rose-950/60 text-rose-100';
                          } else {
                            btnCls = 'border-[#2c2c2c] bg-[#141414]/60 text-[#a8a8a8]';
                          }

                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => onSelectOption(currentQuestion, idx)}
                              aria-pressed={isSelected}
                              className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${btnCls}`}
                            >
                              <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/30 font-mono text-xs font-bold">
                                {OPTION_LETTERS[idx]}
                              </span>
                              <span className="flex-1 leading-snug">{optText}</span>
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
                          {resultMode === 'plus_tard' && !isRevealed && (
                            <>
                              <button
                                type="button"
                                onClick={() => onCorrectQuestion(currentQuestion.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] hover:border-[#ec4899] cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5 text-[#ec4899]" />
                                <span>Corriger cette question</span>
                              </button>
                              <span className="inline-flex items-center gap-1.5 text-xs text-[#a8a8a8]">
                                <EyeOff className="h-3.5 w-3.5 text-[#ec4899]" />
                                <span>Mode Plus tard : correction masquée jusqu’à validation.</span>
                              </span>
                            </>
                          )}
                          {resultMode === 'immediatement' && !isRevealed && (
                            <span className="inline-flex items-center gap-1.5 text-xs text-[#a8a8a8]">
                              <Timer className="h-3.5 w-3.5 text-[#ec4899]" />
                              <span>
                                Mode Immédiat : cliquez sur une réponse pour afficher la correction.
                              </span>
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={onValidateAll}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#ec4899] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#db2777] cursor-pointer"
                          >
                            <Award className="h-3.5 w-3.5" />
                            <span>
                              {qcmSubmitted
                                ? 'Corrigé complet affiché'
                                : 'Terminer & valider la série'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={onResetAll}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-3 py-2 text-xs font-medium text-[#d4d4d4] hover:border-[#ec4899] hover:text-white cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Réinitialiser</span>
                          </button>
                        </div>
                      </div>

                      {isRevealed && (
                        <div className="space-y-2 rounded-xl border border-emerald-500/60 bg-emerald-950/50 p-4 text-emerald-100">
                          <p className="text-xs font-bold text-emerald-300">
                            Bonne réponse ({OPTION_LETTERS[currentQuestion.correctIndex]}) :{' '}
                            {currentQuestion.options[currentQuestion.correctIndex]}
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
                      {(qcmSubmitted || activeTab === 'corrige' || revealedCount > 0) && (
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
