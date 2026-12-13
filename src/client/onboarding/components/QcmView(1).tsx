import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  Grid3X3,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Save,
  Search,
  StickyNote,
  X,
  XCircle,
} from 'lucide-react';
import { useAppNavigation } from '../contexts/AppNavigationContext';
import { QcmResultMode, useCiaToolbox } from '../contexts/CiaToolboxContext';
import { QCM_MODULES, TOTAL_QCM_QUESTIONS } from '../data/qcmData';
import { PageNavigationTabs } from './PageNavigationTabs';
import {
  ALL_QCM_QUESTIONS,
  FlatQcmQuestion,
  QcmHeroOverlay,
  QcmTab,
} from './QcmHeroOverlay';

interface QcmViewProps {
  activeModuleIndex: number;
  onSelectModule: (index: number) => void;
  slideOpen: boolean;
  onOpenSlide: (index: number) => void;
  onCloseSlide: () => void;
  onOpenAtelier?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function QcmView({
  activeModuleIndex,
  onSelectModule,
  slideOpen,
  onOpenSlide,
  onCloseSlide,
  theme = 'light',
  onToggleTheme,
}: QcmViewProps) {
  const nav = useAppNavigation();
  const {
    settings,
    toggleSetting,
    setResultModeQcm,
    recordQcmAttempt,
    chronoRunning,
    chronoElapsedSec,
    toggleChrono,
    commitChronoSession,
    notes,
    openNoteComposer,
  } = useCiaToolbox();

  const [activeTab, setActiveTab] = useState<QcmTab>('questionnaire');
  const [moduleFilter, setModuleFilter] = useState<'all' | string>('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'unanswered' | 'answered' | 'correct' | 'wrong'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNavigatorGrid, setShowNavigatorGrid] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [correctedQuestions, setCorrectedQuestions] = useState<Record<string, boolean>>({});
  const [qcmSubmitted, setQcmSubmitted] = useState(false);
  const [overlayStartIdx, setOverlayStartIdx] = useState(0);

  const lastInteractionAtRef = useRef<number>(Date.now());
  const prevExternalModuleIdxRef = useRef<number>(activeModuleIndex);

  useEffect(() => {
    if (prevExternalModuleIdxRef.current !== activeModuleIndex) {
      prevExternalModuleIdxRef.current = activeModuleIndex;
      const mod = QCM_MODULES[activeModuleIndex];
      if (mod) {
        setModuleFilter(mod.id);
      }
    }
  }, [activeModuleIndex]);

  const resultMode: QcmResultMode = settings.resultModeQcm;

  const handleChangeResultMode = (nextMode: QcmResultMode) => {
    setResultModeQcm(nextMode);
    if (nextMode === 'immediatement') {
      // Reveal already answered questions when switching to Immediate mode
      setCorrectedQuestions((prev) => {
        const next = { ...prev };
        Object.keys(selectedAnswers).forEach((qId) => {
          next[qId] = true;
        });
        return next;
      });
    }
  };

  const handleSelectOption = (question: FlatQcmQuestion, optionIndex: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [question.id]: optionIndex }));

    if (resultMode === 'immediatement') {
      setCorrectedQuestions((prev) => ({ ...prev, [question.id]: true }));
    }

    const now = Date.now();
    const elapsedSec = settings.recordChronometre
      ? Math.max(1, Math.min(300, Math.round((now - lastInteractionAtRef.current) / 1000)))
      : 0;
    lastInteractionAtRef.current = now;

    recordQcmAttempt({
      qcmId: question.id,
      qcmCode: question.globalCode,
      partie: 'Suite E-audit · QCM',
      section: `Module ${question.moduleNumero} · ${question.moduleShortTitle}`,
      chapitre: question.reference,
      titre: question.question,
      isCorrect: optionIndex === question.correctIndex,
      sessionTimeSec: elapsedSec,
    });
  };

  const handleCorrectQuestion = (questionId: string) => {
    setCorrectedQuestions((prev) => ({ ...prev, [questionId]: true }));
  };

  const handleValidateAll = () => {
    setQcmSubmitted(true);
    setActiveTab('corrige');
    setCorrectedQuestions((prev) => {
      const next = { ...prev };
      ALL_QCM_QUESTIONS.forEach((q) => {
        next[q.id] = true;
      });
      return next;
    });
  };

  const handleResetAll = () => {
    setSelectedAnswers({});
    setCorrectedQuestions({});
    setQcmSubmitted(false);
    setActiveTab('questionnaire');
  };

  const handleSelectModuleFilter = (filter: 'all' | string) => {
    setModuleFilter(filter);
    if (filter !== 'all') {
      const idx = QCM_MODULES.findIndex((m) => m.id === filter);
      if (idx >= 0) {
        prevExternalModuleIdxRef.current = idx;
        onSelectModule(idx);
      }
    }
  };

  const stats = useMemo(() => {
    const answered = ALL_QCM_QUESTIONS.filter(
      (q) => selectedAnswers[q.id] !== undefined
    ).length;
    const revealedList = ALL_QCM_QUESTIONS.filter(
      (q) =>
        activeTab === 'corrige' ||
        qcmSubmitted ||
        (resultMode === 'immediatement' && selectedAnswers[q.id] !== undefined) ||
        Boolean(correctedQuestions[q.id])
    );
    const correct = ALL_QCM_QUESTIONS.filter(
      (q) => selectedAnswers[q.id] === q.correctIndex
    ).length;
    const visibleCorrect = revealedList.filter(
      (q) => selectedAnswers[q.id] === q.correctIndex
    ).length;
    const rate =
      ALL_QCM_QUESTIONS.length > 0
        ? Math.round((correct / ALL_QCM_QUESTIONS.length) * 100)
        : 0;
    return {
      answered,
      revealedCount: revealedList.length,
      correct,
      visibleCorrect,
      rate,
      total: ALL_QCM_QUESTIONS.length,
    };
  }, [selectedAnswers, correctedQuestions, activeTab, qcmSubmitted, resultMode]);

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return ALL_QCM_QUESTIONS.filter((item) => {
      if (moduleFilter !== 'all' && item.moduleId !== moduleFilter) return false;
      const chosen = selectedAnswers[item.id];
      const itemRevealed =
        activeTab === 'corrige' ||
        qcmSubmitted ||
        (resultMode === 'immediatement' && chosen !== undefined) ||
        Boolean(correctedQuestions[item.id]);

      if (statusFilter === 'unanswered' && chosen !== undefined) return false;
      if (statusFilter === 'answered' && chosen === undefined) return false;
      if (statusFilter === 'correct' && (!itemRevealed || chosen !== item.correctIndex)) {
        return false;
      }
      if (
        statusFilter === 'wrong' &&
        (!itemRevealed || chosen === undefined || chosen === item.correctIndex)
      ) {
        return false;
      }

      if (!query) return true;
      const hay =
        `${item.globalCode} ${item.moduleNumero} ${item.moduleShortTitle} ${item.reference} ${item.question} ${item.options.join(' ')}`.toLowerCase();
      return hay.includes(query);
    });
  }, [
    moduleFilter,
    statusFilter,
    searchQuery,
    selectedAnswers,
    activeTab,
    qcmSubmitted,
    resultMode,
    correctedQuestions,
  ]);

  const renderQuestionCard = (q: FlatQcmQuestion) => {
    const chosen = selectedAnswers[q.id];
    const isRevealed =
      activeTab === 'corrige' ||
      qcmSubmitted ||
      (resultMode === 'immediatement' && chosen !== undefined) ||
      Boolean(correctedQuestions[q.id]);
    const isCorrect = chosen === q.correctIndex;
    const hasAnswered = chosen !== undefined;
    const qNotesCount = notes.filter(
      (n) => n.itemId === q.id || n.itemCode === q.globalCode
    ).length;

    return (
      <article key={q.id} className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-bold text-[#8B0000] tabular-nums">
                {q.globalCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Module {q.moduleNumero} — {q.moduleShortTitle}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700">{q.reference}</span>
              {isRevealed && (
                <>
                  <span aria-hidden="true">·</span>
                  {hasAnswered ? (
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isCorrect ? 'text-emerald-700' : 'text-[#8B0000]'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      <span>{isCorrect ? 'Bonne réponse' : 'À revoir'}</span>
                    </span>
                  ) : (
                    <span className="font-medium text-slate-500">Corrigé affiché</span>
                  )}
                </>
              )}
            </div>
            <h3 className="mt-1.5 text-sm font-bold leading-snug text-slate-900 sm:text-[15px]">
              {q.question}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                openNoteComposer({
                  sourceType: 'qcm',
                  itemId: q.id,
                  itemCode: q.globalCode,
                  partie: 'Suite E-audit · QCM',
                  section: `Module ${q.moduleNumero} · ${q.moduleShortTitle}`,
                  chapitre: q.reference,
                  titre: q.question,
                })
              }
              title="Prendre une note sur cette question"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
            >
              <StickyNote className="h-3 w-3 text-[#8B0000]" />
              <span>Note{qNotesCount > 0 ? ` (${qNotesCount})` : ''}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOverlayStartIdx(q.globalNumero - 1);
                onOpenSlide(Math.max(0, Number(q.moduleNumero) - 1));
              }}
              title="Ouvrir cette question en mode plein écran"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
            >
              <Maximize2 className="h-3 w-3" />
              <span>Focus</span>
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {q.options.map((opt, idx) => {
            const isSelected = chosen === idx;
            const isRightAnswer = q.correctIndex === idx;

            let optionClasses =
              'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50';
            let letterClasses = 'border-slate-300 bg-slate-50 text-slate-700';

            if (!isRevealed) {
              if (isSelected) {
                optionClasses = 'border-[#8B0000] bg-rose-50/70 text-slate-900';
                letterClasses = 'border-[#8B0000] bg-[#8B0000] text-white';
              }
            } else if (isRightAnswer) {
              optionClasses = 'border-emerald-300 bg-emerald-50/70 text-emerald-950';
              letterClasses = 'border-emerald-700 bg-emerald-700 text-white';
            } else if (isSelected && !isRightAnswer) {
              optionClasses = 'border-rose-300 bg-rose-50/70 text-[#8B0000]';
              letterClasses = 'border-[#8B0000] bg-[#8B0000] text-white';
            } else {
              optionClasses = 'border-slate-200 bg-slate-50/40 text-slate-500';
              letterClasses = 'border-slate-200 bg-slate-100 text-slate-400';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(q, idx)}
                aria-pressed={isSelected}
                className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs leading-relaxed transition-colors sm:text-[13px] cursor-pointer ${optionClasses}`}
              >
                <span
                  className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border font-mono text-[11px] font-bold ${letterClasses}`}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span className="flex-1">{opt}</span>
                {isRevealed && isRightAnswer && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                )}
                {isRevealed && isSelected && !isRightAnswer && (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8B0000]" />
                )}
              </button>
            );
          })}
        </div>

        {!isRevealed ? (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500">
              {hasAnswered
                ? `Choix sélectionné : ${OPTION_LETTERS[chosen]} — ${
                    resultMode === 'plus_tard'
                      ? 'Mode Plus tard actif : validez la série ou cliquez sur Corriger.'
                      : 'Cliquez sur une option pour révéler la correction.'
                  }`
                : resultMode === 'immediatement'
                  ? 'Mode Immédiat : la correction s’affichera dès votre clic.'
                  : 'Mode Plus tard : sélectionnez vos réponses puis validez à la fin.'}
            </span>
            {resultMode === 'plus_tard' && (
              <button
                type="button"
                onClick={() => handleCorrectQuestion(q.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:bg-rose-50/50 hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>Corriger</span>
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
            <p className="font-semibold text-slate-900">
              Réponse attendue ({OPTION_LETTERS[q.correctIndex]}) :{' '}
              {q.options[q.correctIndex]}
            </p>
            <p className="mt-1.5">{q.explanation}</p>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header Overview + Pilotage Cards (Modeled after Examen Blanc CIA) */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#8B0000] tabular-nums">
              <span>QCM &amp; Évaluation · Liste unique</span>
              <span aria-hidden="true">·</span>
              <span>{QCM_MODULES.length} modules</span>
              <span aria-hidden="true">·</span>
              <span>{TOTAL_QCM_QUESTIONS} questions</span>
            </div>
            <h1 className="mt-1.5 text-balance text-2xl font-bold tracking-tight text-slate-900">
              Testez vos connaissances sur la Suite E-audit
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              Toutes les questions sont regroupées en liste unique. Par défaut, le résultat
              s’affiche immédiatement, et vous pouvez basculer en mode « Plus tard » à tout
              moment pour n’afficher votre score qu’à la fin.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setOverlayStartIdx(0);
                  onOpenSlide(0);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Passer le test (Simulateur plein écran)</span>
              </button>

              {nav && (
                <>
                  <button
                    type="button"
                    onClick={() => nav.goToNotes()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <StickyNote className="h-3.5 w-3.5 text-[#8B0000]" />
                    <span>Mes Notes ({notes.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => nav.goToDashboardCia()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BarChart3 className="h-3.5 w-3.5 text-[#8B0000]" />
                    <span>Dashboard CIA</span>
                  </button>
                </>
              )}
            </div>

            <PageNavigationTabs
              variant="default"
              compact
              alignMenu="right"
              tabs={[
                {
                  id: 'qcm',
                  label: 'QCM & Évaluation',
                  icon: <ClipboardCheck className="h-3 w-3" />,
                  active: true,
                },
              ]}
            />
          </div>
        </div>

        {/* Pilotage 4-Card Strip matching Examen Blanc */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-200 pt-5 md:grid-cols-4">
          {/* Card 1: Progression */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Avancement global</span>
              <ClipboardCheck className="h-3.5 w-3.5 text-[#8B0000]" />
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {stats.answered} / {stats.total}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-[#8B0000] transition-all"
                style={{ width: `${Math.round((stats.answered / stats.total) * 100)}%` }}
              />
            </div>
          </div>

          {/* Card 2: Mode Résultat Switch */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Mode résultat QCM</span>
                <Eye className="h-3.5 w-3.5 text-[#8B0000]" />
              </div>
              <div className="mt-2 inline-flex w-full rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => handleChangeResultMode('immediatement')}
                  className={`flex-1 rounded-md px-2.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    resultMode === 'immediatement'
                      ? 'bg-[#8B0000] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Immédiatement
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeResultMode('plus_tard')}
                  className={`flex-1 rounded-md px-2.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    resultMode === 'plus_tard'
                      ? 'bg-[#8B0000] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Plus tard
                </button>
              </div>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              {resultMode === 'immediatement'
                ? 'Par défaut : corrigé affiché à chaque réponse.'
                : 'Corrigé masqué jusqu’à validation finale.'}
            </p>
          </div>

          {/* Card 3: Résultat session */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Résultat série</span>
              <Award className="h-3.5 w-3.5 text-[#8B0000]" />
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {qcmSubmitted || activeTab === 'corrige' || resultMode === 'immediatement'
                ? `${stats.visibleCorrect} / ${stats.total}`
                : 'En cours'}
            </div>
            <div className="mt-1 text-[11px] text-slate-600 tabular-nums">
              {qcmSubmitted || activeTab === 'corrige'
                ? `Taux global : ${stats.rate} %`
                : resultMode === 'immediatement'
                  ? `${stats.revealedCount} question(s) corrigée(s)`
                  : 'Cliquez sur « Terminer & valider » pour voir le score'}
            </div>
          </div>

          {/* Card 4: Chronomètre Toolbox */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>Chrono Toolbox</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.recordChronometre}
                onClick={() => toggleSetting('recordChronometre')}
                className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  settings.recordChronometre ? 'bg-[#8B0000]' : 'bg-slate-300'
                }`}
                title="Activer ou désactiver le chronomètre Toolbox CIA"
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                    settings.recordChronometre ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
              {formatClock(chronoElapsedSec)}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              <button
                type="button"
                disabled={!settings.recordChronometre}
                onClick={toggleChrono}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:border-[#8B0000] hover:text-[#8B0000] disabled:opacity-40 cursor-pointer"
              >
                {chronoRunning ? (
                  <>
                    <Pause className="h-3 w-3 text-[#8B0000]" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 text-[#8B0000]" />
                    <span>{chronoElapsedSec > 0 ? 'Reprendre' : 'Démarrer'}</span>
                  </>
                )}
              </button>
              {chronoElapsedSec > 0 && (
                <button
                  type="button"
                  disabled={!settings.recordChronometre}
                  onClick={() => commitChronoSession('qcm')}
                  title="Enregistrer ce temps dans Dashboard CIA"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#8B0000] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#700000] disabled:opacity-40 cursor-pointer"
                >
                  <Save className="h-3 w-3" />
                  <span>Log</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main QCM Liste Unique Workspace (Modeled after Examen Blanc CIA) */}
      <section className="rounded-xl border border-slate-200 bg-white">
        {/* Toolbar: Questionnaire vs Corrigé + Mode Résultat + Grille 1–25 + Terminer & valider */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-6 py-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Affichage QCM"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'questionnaire'}
                onClick={() => setActiveTab('questionnaire')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'questionnaire'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Questionnaire ({TOTAL_QCM_QUESTIONS})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'corrige'}
                onClick={() => setActiveTab('corrige')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'corrige'
                    ? 'bg-[#8B0000] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#8B0000]'
                }`}
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>Corrigé intégral</span>
              </button>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleChangeResultMode('immediatement')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  resultMode === 'immediatement'
                    ? 'bg-white text-[#8B0000] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Résultat immédiat
              </button>
              <button
                type="button"
                onClick={() => handleChangeResultMode('plus_tard')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  resultMode === 'plus_tard'
                    ? 'bg-white text-[#8B0000] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Résultat plus tard
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowNavigatorGrid((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                showNavigatorGrid
                  ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              <span>Grille 1–{TOTAL_QCM_QUESTIONS}</span>
            </button>

            <button
              type="button"
              onClick={handleValidateAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#700000] cursor-pointer"
            >
              <Award className="h-3.5 w-3.5" />
              <span>Terminer &amp; valider</span>
            </button>

            {(stats.answered > 0 || stats.revealedCount > 0 || qcmSubmitted) && (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Réinitialiser</span>
              </button>
            )}
          </div>
        </div>

        {/* Toggleable 1..25 Question Quick Jump Grid */}
        {showNavigatorGrid && (
          <div className="border-b border-slate-200 bg-slate-50/70 px-6 py-4">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-600">
              <span className="font-semibold">
                Accès rapide aux {TOTAL_QCM_QUESTIONS} questions (Modules 01 à 05)
              </span>
              <span className="tabular-nums">
                {stats.answered} / {TOTAL_QCM_QUESTIONS} répondues
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10 md:grid-cols-[repeat(25,minmax(0,1fr))]">
              {ALL_QCM_QUESTIONS.map((q) => {
                const ans = selectedAnswers[q.id];
                const isRevealed =
                  activeTab === 'corrige' ||
                  qcmSubmitted ||
                  (resultMode === 'immediatement' && ans !== undefined) ||
                  Boolean(correctedQuestions[q.id]);
                const ok = ans === q.correctIndex;

                let cellCls = 'border-slate-200 bg-white text-slate-600 hover:border-[#8B0000]';
                if (isRevealed && ans !== undefined) {
                  cellCls = ok
                    ? 'border-emerald-300 bg-emerald-50 font-bold text-emerald-800'
                    : 'border-rose-300 bg-rose-50 font-bold text-[#8B0000]';
                } else if (ans !== undefined) {
                  cellCls = 'border-[#8B0000] bg-rose-50 font-bold text-[#8B0000]';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setOverlayStartIdx(q.globalNumero - 1);
                      onOpenSlide(Math.max(0, Number(q.moduleNumero) - 1));
                    }}
                    title={`${q.globalCode} · Module ${q.moduleNumero} — ${q.moduleShortTitle}`}
                    className={`rounded border py-1 font-mono text-[10px] tabular-nums transition-colors cursor-pointer ${cellCls}`}
                  >
                    {q.globalNumero}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Filters & Search Bar */}
        <div className="space-y-3 border-b border-slate-200 bg-slate-50/50 px-6 py-3.5">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher par thème, mot-clé (FRAP, balance, wide screen) ou code (QCM-04)..."
                aria-label="Rechercher dans les QCM"
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-8 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#8B0000] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
              <select
                aria-label="Filtrer par statut"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as 'all' | 'unanswered' | 'answered' | 'correct' | 'wrong'
                  )
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#8B0000] focus:outline-none cursor-pointer"
              >
                <option value="all">Statut : Toutes</option>
                <option value="unanswered">Non répondues</option>
                <option value="answered">Répondues</option>
                <option value="correct">Bonnes réponses</option>
                <option value="wrong">À revoir</option>
              </select>
            </div>
          </div>

          {/* Liste Unique + Module Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleSelectModuleFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                moduleFilter === 'all'
                  ? 'bg-white font-semibold text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Liste unique ({TOTAL_QCM_QUESTIONS})
            </button>
            {QCM_MODULES.map((mod) => {
              const isActive = moduleFilter === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectModuleFilter(mod.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white font-semibold text-[#8B0000] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="font-mono tabular-nums">{mod.numero}</span>
                  {' · '}
                  {mod.shortTitle} ({mod.questions.length})
                </button>
              );
            })}
          </div>
        </div>

        {/* Questions List */}
        {filteredQuestions.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-slate-900">
              Aucune question ne correspond à ces critères
            </p>
            <button
              type="button"
              onClick={() => {
                setModuleFilter('all');
                setStatusFilter('all');
                setSearchQuery('');
              }}
              className="mt-3 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white hover:bg-[#700000] cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredQuestions.map((q) => renderQuestionCard(q))}
          </div>
        )}

        {/* Footer Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4 text-xs text-slate-600">
          <div className="tabular-nums">
            <span>
              Affichage en liste unique :{' '}
              <strong className="text-slate-900">{filteredQuestions.length}</strong> sur{' '}
              <strong className="text-slate-900">{ALL_QCM_QUESTIONS.length}</strong> questions
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!qcmSubmitted && activeTab !== 'corrige' && (
              <button
                type="button"
                onClick={handleValidateAll}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#700000] cursor-pointer"
              >
                <Award className="h-3.5 w-3.5" />
                <span>Terminer &amp; valider le QCM</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Recommencer</span>
            </button>
          </div>
        </div>
      </section>

      {slideOpen && (
        <QcmHeroOverlay
          isOpen={slideOpen}
          questions={ALL_QCM_QUESTIONS}
          activeTab={activeTab}
          resultMode={resultMode}
          moduleFilter={moduleFilter}
          selectedAnswers={selectedAnswers}
          correctedQuestions={correctedQuestions}
          qcmSubmitted={qcmSubmitted}
          initialQuestionIndex={overlayStartIdx}
          onChangeTab={setActiveTab}
          onChangeResultMode={handleChangeResultMode}
          onChangeModuleFilter={handleSelectModuleFilter}
          onSelectOption={handleSelectOption}
          onCorrectQuestion={handleCorrectQuestion}
          onValidateAll={handleValidateAll}
          onResetAll={handleResetAll}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onClose={onCloseSlide}
        />
      )}
    </div>
  );
}
