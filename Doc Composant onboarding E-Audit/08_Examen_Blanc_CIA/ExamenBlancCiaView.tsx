import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
  Grid3X3,
  Info,
  Maximize2,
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
import {
  CIA_EXAM_PARTIE_SPECS,
  CiaExamPartieId,
  CiaMockChoiceKey,
  CiaMockSectionCode,
  EXAMEN_BLANC_PARTIE_1_QUESTIONS,
  EXAMEN_BLANC_PARTIE_1_SECTIONS,
  EXAMEN_BLANC_PARTIE_1_SPEC,
  ExamenBlancQuestion,
} from '../data/examenBlancCiaData';
import {
  ExamenBlancCiaHeroOverlay,
  ExamenBlancRunMode,
  ExamenBlancTab,
} from './ExamenBlancCiaHeroOverlay';
import { PageNavigationTabs } from './PageNavigationTabs';

const CHOICE_KEYS: CiaMockChoiceKey[] = ['A', 'B', 'C', 'D'];
const EXAMEN_BLANC_DRAFT_STORAGE_KEY = 'eaudit_examen_blanc_draft_v1';

function createSessionId(): string {
  return `eb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

interface ExamenBlancDraftState {
  activeSessionId: string;
  selectedPartieId: CiaExamPartieId;
  activeTab: ExamenBlancTab;
  runMode: ExamenBlancRunMode;
  sectionFilter: 'all' | CiaMockSectionCode;
  selectedAnswers: Record<string, CiaMockChoiceKey>;
  correctedQuestions: Record<string, boolean>;
  elapsedSec: number;
  examSubmitted: boolean;
  sessionRecorded: boolean;
  sessionStarted: boolean;
  startedAt: string | null;
}

function loadDraftState(): ExamenBlancDraftState {
  const fallback: ExamenBlancDraftState = {
    activeSessionId: createSessionId(),
    selectedPartieId: 'partie-1',
    activeTab: 'questionnaire',
    runMode: 'examen',
    sectionFilter: 'all',
    selectedAnswers: {},
    correctedQuestions: {},
    elapsedSec: 0,
    examSubmitted: false,
    sessionRecorded: false,
    sessionStarted: false,
    startedAt: null,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(EXAMEN_BLANC_DRAFT_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ExamenBlancDraftState>;
    return {
      activeSessionId:
        typeof parsed.activeSessionId === 'string' && parsed.activeSessionId.trim()
          ? parsed.activeSessionId
          : fallback.activeSessionId,
      selectedPartieId: parsed.selectedPartieId ?? fallback.selectedPartieId,
      activeTab: parsed.activeTab === 'corrige' ? 'corrige' : 'questionnaire',
      runMode: parsed.runMode === 'entrainement' ? 'entrainement' : 'examen',
      sectionFilter: parsed.sectionFilter ?? 'all',
      selectedAnswers:
        parsed.selectedAnswers && typeof parsed.selectedAnswers === 'object'
          ? parsed.selectedAnswers
          : {},
      correctedQuestions:
        parsed.correctedQuestions && typeof parsed.correctedQuestions === 'object'
          ? parsed.correctedQuestions
          : {},
      elapsedSec:
        typeof parsed.elapsedSec === 'number' && parsed.elapsedSec >= 0
          ? parsed.elapsedSec
          : 0,
      examSubmitted: Boolean(parsed.examSubmitted),
      sessionRecorded: Boolean(parsed.sessionRecorded),
      sessionStarted: Boolean(parsed.sessionStarted),
      startedAt: typeof parsed.startedAt === 'string' ? parsed.startedAt : null,
    };
  } catch {
    return fallback;
  }
}

interface ExamenBlancCiaViewProps {
  slideOpen: boolean;
  onOpenSlide: () => void;
  onCloseSlide: () => void;
  theme?: 'light' | 'dark';
  embeddedInStaticMode?: boolean;
}

function formatChrono(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ExamenBlancCiaView({
  slideOpen,
  onOpenSlide,
  onCloseSlide,
  theme = 'light',
  embeddedInStaticMode = false,
}: ExamenBlancCiaViewProps) {
  const nav = useAppNavigation();
  const {
    settings,
    toggleSetting,
    setResultModeExamenBlanc,
    notes,
    openNoteComposer,
    telemetry,
    upsertExamenBlancSession,
    setExamenBlancSessionIncluded,
  } = useCiaToolbox();

  const initialDraft = useMemo(() => loadDraftState(), []);

  const [activeSessionId, setActiveSessionId] = useState<string>(initialDraft.activeSessionId);
  const [selectedPartieId, setSelectedPartieId] = useState<CiaExamPartieId>(
    initialDraft.selectedPartieId
  );
  const [activeTab, setActiveTab] = useState<ExamenBlancTab>(initialDraft.activeTab);
  const [runMode, setRunMode] = useState<ExamenBlancRunMode>(
    settings.resultModeExamenBlanc === 'immediatement' ? 'entrainement' : 'examen'
  );
  const [sectionFilter, setSectionFilter] = useState<'all' | CiaMockSectionCode>(
    initialDraft.sectionFilter
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, CiaMockChoiceKey>>(
    initialDraft.selectedAnswers
  );
  const [correctedQuestions, setCorrectedQuestions] = useState<Record<string, boolean>>(
    initialDraft.correctedQuestions
  );
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'unanswered' | 'answered' | 'correct' | 'wrong'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pageSize, setPageSize] = useState<25 | 50 | 125>(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [showOfficialSpecs, setShowOfficialSpecs] = useState(false);
  const [showNavigatorGrid, setShowNavigatorGrid] = useState(false);
  const [overlayStartIdx, setOverlayStartIdx] = useState(0);

  // Chronometer & Session recording state (official 2h30 = 9000s for Partie 1)
  const durationSec = EXAMEN_BLANC_PARTIE_1_SPEC.dureeSecondes;
  const [elapsedSec, setElapsedSec] = useState(initialDraft.elapsedSec);
  const [timerRunning, setTimerRunning] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(initialDraft.examSubmitted);
  const [sessionRecorded, setSessionRecorded] = useState(initialDraft.sessionRecorded);
  const [sessionStarted, setSessionStarted] = useState(initialDraft.sessionStarted);
  const [startedAt, setStartedAt] = useState<string | null>(initialDraft.startedAt);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const questions = EXAMEN_BLANC_PARTIE_1_QUESTIONS;
  const activeSpec =
    CIA_EXAM_PARTIE_SPECS.find((p) => p.id === selectedPartieId) ??
    EXAMEN_BLANC_PARTIE_1_SPEC;

  const activeSessionNumber = useMemo(
    () => telemetry.examenBlancLogs.find((e) => e.id === activeSessionId)?.sessionNumber,
    [telemetry.examenBlancLogs, activeSessionId]
  );

  useEffect(() => {
    try {
      const draft: ExamenBlancDraftState = {
        activeSessionId,
        selectedPartieId,
        activeTab,
        runMode,
        sectionFilter,
        selectedAnswers,
        correctedQuestions,
        elapsedSec,
        examSubmitted,
        sessionRecorded,
        sessionStarted,
        startedAt,
      };
      window.localStorage.setItem(EXAMEN_BLANC_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage errors
    }
  }, [
    activeSessionId,
    selectedPartieId,
    activeTab,
    runMode,
    sectionFilter,
    selectedAnswers,
    correctedQuestions,
    elapsedSec,
    examSubmitted,
    sessionRecorded,
    sessionStarted,
    startedAt,
  ]);

  const syncSessionToToolbox = useCallback(
    (opts?: {
      elapsed?: number;
      answers?: Record<string, CiaMockChoiceKey>;
      mode?: ExamenBlancRunMode;
      secFilter?: 'all' | CiaMockSectionCode;
      status?: 'en_cours' | 'terminee';
      included?: boolean;
      startedAtOverride?: string | null;
    }) => {
      const answersMap = opts?.answers ?? selectedAnswers;
      const modeVal = opts?.mode ?? runMode;
      const secVal = opts?.secFilter ?? sectionFilter;
      const elapsedVal = opts?.elapsed ?? elapsedSec;
      const statusVal = opts?.status ?? (examSubmitted ? 'terminee' : 'en_cours');
      const includedVal = opts?.included ?? sessionRecorded;
      const startIso = opts?.startedAtOverride ?? startedAt ?? new Date().toISOString();

      const answeredItems = questions.filter((q) => answersMap[q.id] !== undefined);
      const correctItems = answeredItems.filter(
        (q) => answersMap[q.id] === q.correctKey
      );
      const wrongCount = answeredItems.length - correctItems.length;

      return upsertExamenBlancSession({
        id: activeSessionId,
        partie: activeSpec.code,
        section: secVal === 'all' ? 'Sections A–D' : secVal,
        chapitre:
          secVal === 'all'
            ? `Examen complet ${activeSpec.code} (${questions.length} Q)`
            : `Examen ciblé · ${secVal}`,
        titre: `Examen blanc ${activeSpec.code} — ${
          modeVal === 'examen' ? 'Examen réel' : 'Entraînement'
        }${secVal !== 'all' ? ` (${secVal})` : ''}`,
        mode: modeVal,
        sectionFilter: secVal,
        durationTargetSec: durationSec,
        chronometreActif: settings.recordChronometre,
        startedAt: startIso,
        status: statusVal,
        includedInStats: includedVal,
        totalQuestions: questions.length,
        answeredCount: answeredItems.length,
        correctCount: correctItems.length,
        wrongCount,
        sessionTimeSec: settings.recordChronometre ? elapsedVal : 0,
        questionResults: answeredItems.map((q) => ({
          qcmId: q.id,
          qcmCode: q.code,
          partie: q.partie,
          section: q.section,
          chapitre: q.chapitre,
          titre: q.title,
          isCorrect: answersMap[q.id] === q.correctKey,
        })),
      });
    },
    [
      selectedAnswers,
      runMode,
      sectionFilter,
      elapsedSec,
      examSubmitted,
      sessionRecorded,
      startedAt,
      questions,
      upsertExamenBlancSession,
      activeSessionId,
      activeSpec.code,
      durationSec,
      settings.recordChronometre,
    ]
  );

  const syncLatestRef = useRef(syncSessionToToolbox);
  syncLatestRef.current = syncSessionToToolbox;
  const sessionRecordedRef = useRef(sessionRecorded);
  sessionRecordedRef.current = sessionRecorded;

  // Live chronometer tick
  useEffect(() => {
    if (!timerRunning || examSubmitted) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= durationSec) {
          setTimerRunning(false);
          setExamSubmitted(true);
          setActiveTab('corrige');
          return durationSec;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, examSubmitted, durationSec]);

  // Periodic sync every 5 seconds while session is recorded and running
  useEffect(() => {
    if (!sessionRecorded || !sessionStarted || !timerRunning) return;
    if (elapsedSec > 0 && elapsedSec % 5 === 0) {
      syncLatestRef.current({ elapsed: elapsedSec, included: true });
    }
  }, [elapsedSec, sessionRecorded, sessionStarted, timerRunning]);

  // Auto-finalize when time reaches official duration
  useEffect(() => {
    if (elapsedSec >= durationSec && examSubmitted) {
      if (sessionRecordedRef.current) {
        const saved = syncLatestRef.current({
          elapsed: durationSec,
          status: 'terminee',
          included: true,
        });
        setSavedNotice(
          `Temps écoulé — Session #${saved.sessionNumber ?? ''} enregistrée (${saved.correctCount}/${saved.answeredCount} · ${saved.correctRate} %).`
        );
      } else {
        setExamenBlancSessionIncluded(activeSessionId, false);
        setSavedNotice(
          'Temps écoulé. La coche « Session enregistrée » étant décochée, les statistiques de cette session ne sont pas prises en compte.'
        );
      }
    }
  }, [elapsedSec, durationSec, examSubmitted, activeSessionId, setExamenBlancSessionIncluded]);

  // Flush elapsed time on unmount if sessionRecorded is active
  useEffect(() => {
    return () => {
      if (sessionRecordedRef.current) {
        syncLatestRef.current({ included: true });
      }
    };
  }, []);

  useEffect(() => {
    const targetMode: ExamenBlancRunMode =
      settings.resultModeExamenBlanc === 'immediatement' ? 'entrainement' : 'examen';
    setRunMode(targetMode);
  }, [settings.resultModeExamenBlanc]);

  const handleSelectOption = (questionId: string, key: CiaMockChoiceKey) => {
    const nextAnswers = { ...selectedAnswers, [questionId]: key };
    setSelectedAnswers(nextAnswers);
    if (runMode === 'entrainement' || settings.resultModeExamenBlanc === 'immediatement') {
      setCorrectedQuestions((prev) => ({ ...prev, [questionId]: true }));
    }
    if (sessionRecorded) {
      syncSessionToToolbox({ answers: nextAnswers, included: true });
    }
  };

  const handleChangeRunMode = (mode: ExamenBlancRunMode) => {
    setRunMode(mode);
    setResultModeExamenBlanc(mode === 'entrainement' ? 'immediatement' : 'plus_tard');
    if (sessionRecorded) {
      syncSessionToToolbox({ mode, included: true });
    }
  };

  const handleChangeSectionFilter = (nextFilter: 'all' | CiaMockSectionCode) => {
    setSectionFilter(nextFilter);
    setCurrentPage(1);
    if (sessionRecorded) {
      syncSessionToToolbox({ secFilter: nextFilter, included: true });
    }
  };

  const handleCorrectQuestion = (questionId: string) => {
    setCorrectedQuestions((prev) => ({ ...prev, [questionId]: true }));
  };

  const handleSubmitAndSave = () => {
    setTimerRunning(false);
    setExamSubmitted(true);
    setActiveTab('corrige');

    if (sessionRecorded) {
      const nowIso = startedAt ?? new Date().toISOString();
      if (!startedAt) setStartedAt(nowIso);
      setSessionStarted(true);
      const saved = syncSessionToToolbox({
        status: 'terminee',
        included: true,
        startedAtOverride: nowIso,
      });
      const chronoSummary = settings.recordChronometre
        ? ` · ${formatChrono(saved.sessionTimeSec)}`
        : ' · Chrono désactivé';
      setSavedNotice(
        `Session #${saved.sessionNumber ?? ''} enregistrée dans Dashboard CIA (${saved.correctCount}/${saved.answeredCount} · ${saved.correctRate} %${chronoSummary}).`
      );
    } else {
      setExamenBlancSessionIncluded(activeSessionId, false);
      setSavedNotice(
        'Session terminée. La coche « Session enregistrée » est décochée : les statistiques de cette session ne sont pas prises en compte.'
      );
    }
  };

  const handleResetExam = () => {
    setActiveSessionId(createSessionId());
    setSelectedAnswers({});
    setCorrectedQuestions({});
    setTimerRunning(false);
    setElapsedSec(0);
    setExamSubmitted(false);
    setSessionRecorded(false);
    setSessionStarted(false);
    setStartedAt(null);
    setActiveTab('questionnaire');
    setSavedNotice(null);
    setCurrentPage(1);
  };

  const handleToggleTimer = () => {
    if (examSubmitted || elapsedSec >= durationSec) return;
    if (!timerRunning) {
      if (!sessionStarted) {
        const nowIso = startedAt ?? new Date().toISOString();
        setSessionStarted(true);
        setStartedAt(nowIso);
        setSessionRecorded(true);
        setTimerRunning(true);
        syncSessionToToolbox({
          included: true,
          startedAtOverride: nowIso,
          status: 'en_cours',
        });
        return;
      }
      setTimerRunning(true);
    } else {
      setTimerRunning(false);
      if (sessionRecorded) {
        syncSessionToToolbox({ included: true });
      }
    }
  };

  const handleToggleSessionRecorded = (checked: boolean) => {
    setSessionRecorded(checked);
    if (checked) {
      const nowIso = startedAt ?? new Date().toISOString();
      if (!sessionStarted) setSessionStarted(true);
      if (!startedAt) setStartedAt(nowIso);
      const saved = syncSessionToToolbox({
        included: true,
        startedAtOverride: nowIso,
        status: examSubmitted ? 'terminee' : 'en_cours',
      });
      if (examSubmitted) {
        setSavedNotice(
          `Session #${saved.sessionNumber ?? ''} prise en compte dans le Dashboard CIA.`
        );
      }
    } else {
      setExamenBlancSessionIncluded(activeSessionId, false);
      setSavedNotice(
        'Coche « Session enregistrée » décochée : les statistiques de cette session ne sont pas prises en compte.'
      );
    }
  };

  const stats = useMemo(() => {
    const answered = questions.filter((q) => selectedAnswers[q.id] !== undefined).length;
    const correct = questions.filter(
      (q) => selectedAnswers[q.id] === q.correctKey
    ).length;
    const wrong = answered - correct;
    const correctRate = answered > 0 ? Math.round((correct / answered) * 1000) / 10 : 0;
    const wrongRate = answered > 0 ? Math.round((wrong / answered) * 1000) / 10 : 0;
    const totalRate = Math.round((correct / questions.length) * 1000) / 10;
    const estimatedCiaScore = Math.round((correct / questions.length) * 750);
    return {
      answered,
      correct,
      wrong,
      correctRate,
      wrongRate,
      totalRate,
      estimatedCiaScore,
      total: questions.length,
    };
  }, [questions, selectedAnswers]);

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return questions.filter((item) => {
      if (sectionFilter !== 'all' && item.section !== sectionFilter) return false;
      const chosen = selectedAnswers[item.id];
      const itemRevealed =
        activeTab === 'corrige' ||
        examSubmitted ||
        (runMode === 'entrainement' &&
          (Boolean(correctedQuestions[item.id]) || chosen !== undefined));

      if (statusFilter === 'unanswered' && chosen !== undefined) return false;
      if (statusFilter === 'answered' && chosen === undefined) return false;
      if (
        statusFilter === 'correct' &&
        (!itemRevealed || chosen !== item.correctKey)
      ) {
        return false;
      }
      if (
        statusFilter === 'wrong' &&
        (!itemRevealed || chosen === undefined || chosen === item.correctKey)
      ) {
        return false;
      }

      if (!q) return true;
      const hay = `${item.code} ${item.section} ${item.chapitre} ${item.title} ${item.choices.A} ${item.choices.B} ${item.choices.C} ${item.choices.D}`.toLowerCase();
      return hay.includes(q);
    });
  }, [
    questions,
    sectionFilter,
    statusFilter,
    searchQuery,
    selectedAnswers,
    activeTab,
    examSubmitted,
    runMode,
    correctedQuestions,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedQuestions = useMemo(() => {
    if (pageSize === 125) return filteredQuestions;
    const start = (safePage - 1) * pageSize;
    return filteredQuestions.slice(start, start + pageSize);
  }, [filteredQuestions, pageSize, safePage]);

  const remainingSec = Math.max(0, durationSec - elapsedSec);
  const isTimeWarning = remainingSec <= 600 && remainingSec > 0;
  const isTimeUp = remainingSec === 0;
  const avgPaceSec = stats.answered > 0 ? Math.round(elapsedSec / stats.answered) : 0;

  const renderQuestionCard = (q: ExamenBlancQuestion) => {
    const chosen = selectedAnswers[q.id];
    const isRevealed =
      activeTab === 'corrige' ||
      examSubmitted ||
      (runMode === 'entrainement' &&
        (Boolean(correctedQuestions[q.id]) || chosen !== undefined));
    const isCorrect = chosen === q.correctKey;
    const hasAnswered = chosen !== undefined;
    const itemNotesCount = notes.filter((n) => n.itemId === q.id).length;

    return (
      <article key={q.id} className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-bold text-[#8B0000] tabular-nums">
                {q.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{q.section}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700">{q.chapitre}</span>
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
                    <span className="font-medium text-slate-500">Non répondue</span>
                  )}
                </>
              )}
            </div>

            <h3 className="mt-1.5 text-sm font-bold leading-snug text-slate-900 sm:text-[15px]">
              {q.title}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                openNoteComposer({
                  sourceType: 'examen-blanc',
                  itemId: q.id,
                  itemCode: q.code,
                  partie: q.partie,
                  section: q.section,
                  chapitre: q.chapitre,
                  titre: q.title,
                })
              }
              title={`Prendre une note sur ${q.code}`}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-[#8B0000] hover:bg-rose-50 hover:text-[#8B0000] shrink-0 cursor-pointer"
            >
              <StickyNote className="h-3 w-3 text-[#8B0000]" />
              <span>Note{itemNotesCount > 0 ? ` (${itemNotesCount})` : ''}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOverlayStartIdx(q.numero - 1);
                onOpenSlide();
              }}
              title="Ouvrir cette question en mode plein écran"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] shrink-0 cursor-pointer"
            >
              <Maximize2 className="h-3 w-3" />
              <span>Focus</span>
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {CHOICE_KEYS.map((key) => {
            const optionText = q.choices[key];
            const isSelected = chosen === key;
            const isRightAnswer = q.correctKey === key;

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
                key={key}
                type="button"
                onClick={() => handleSelectOption(q.id, key)}
                aria-pressed={isSelected}
                className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs leading-relaxed transition-colors sm:text-[13px] cursor-pointer ${optionClasses}`}
              >
                <span
                  className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border font-mono text-[11px] font-bold ${letterClasses}`}
                >
                  {key}
                </span>
                <span className="flex-1">{optionText}</span>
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
                ? `Réponse choisie : ${chosen}`
                : runMode === 'examen'
                  ? 'Mode Examen réel : la correction est révélée au dépôt final.'
                  : 'Sélectionnez une réponse puis cliquez sur Corriger.'}
            </span>
            {runMode === 'entrainement' && (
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
              Bonne réponse ({q.correctKey}) : {q.correctAnswerText}
            </p>
            <p className="mt-1.5 whitespace-pre-line">{q.explanation}</p>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header Overview + Official Context + Chronometer */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#8B0000] tabular-nums">
              <span>E-CIA EXAM · Examen Blanc Officiel</span>
              <span aria-hidden="true">·</span>
              <span>{activeSpec.code}</span>
              <span aria-hidden="true">·</span>
              <span>{activeSpec.nombreQuestions} questions</span>
              <span aria-hidden="true">·</span>
              <span>{activeSpec.dureeLabel}</span>
            </div>
            <h1 className="mt-1.5 text-balance text-2xl font-bold tracking-tight text-slate-900">
              Examen Blanc CIA — Partie 1 ({EXAMEN_BLANC_PARTIE_1_SPEC.themePrincipal})
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              Simulation chronométrée sur le programme officiel de la Partie 1 (125 questions en
              2 h 30, soit 1 min 12 s par question en moyenne). Vos sessions et résultats par
              section et chapitre alimentent automatiquement votre Dashboard CIA.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              {!embeddedInStaticMode && nav && (
                <button
                  type="button"
                  onClick={() => nav.goToChapter('sommaire')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Retour au manuel</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setOverlayStartIdx(0);
                  onOpenSlide();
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

              <button
                type="button"
                onClick={() => setShowOfficialSpecs((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Info className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>{showOfficialSpecs ? 'Masquer barème CIA' : 'Barème Parties 1–3'}</span>
              </button>
            </div>

            {embeddedInStaticMode && nav ? (
              <button
                type="button"
                onClick={() => nav.goToExamenBlancCia(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B0000]/30 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-[#8B0000] transition-colors hover:bg-rose-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Timer className="h-3.5 w-3.5" />
                <span>Interface dédiée</span>
              </button>
            ) : (
              <PageNavigationTabs
                variant="default"
                compact
                alignMenu="right"
                tabs={[
                  {
                    id: 'examen-blanc-cia',
                    label: 'Examen Blanc CIA',
                    icon: <Timer className="h-3 w-3" />,
                    active: true,
                  },
                ]}
              />
            )}
          </div>
        </div>

        {/* Official CIA Exam Format Table (Parties 1, 2, 3) */}
        {showOfficialSpecs && (
          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Partie de l’examen</th>
                  <th className="px-4 py-2.5 font-semibold">Thème principal</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Questions</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Durée</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Temps moyen / Q</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {CIA_EXAM_PARTIE_SPECS.map((spec) => (
                  <tr
                    key={spec.id}
                    className={
                      spec.id === selectedPartieId ? 'bg-rose-50/40' : 'hover:bg-slate-50/60'
                    }
                  >
                    <td className="px-4 py-2.5 font-bold text-slate-900">{spec.code}</td>
                    <td className="px-4 py-2.5 text-slate-700">{spec.themePrincipal}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-900">
                      {spec.nombreQuestions} questions
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {spec.dureeLabel}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {spec.tempsMoyenQuestionLabel}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {spec.available ? (
                        <button
                          type="button"
                          onClick={() => setSelectedPartieId(spec.id)}
                          className="font-semibold text-[#8B0000] hover:underline cursor-pointer"
                        >
                          Disponible (125 Q)
                        </button>
                      ) : (
                        <span className="text-slate-400">Programme officiel prévu</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Chronomètre & Session Pilotage Strip */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-200 pt-5 md:grid-cols-4">
          <div
            className={`rounded-xl border p-3.5 ${
              isTimeUp
                ? 'border-rose-300 bg-rose-50/60'
                : isTimeWarning
                  ? 'border-amber-300 bg-amber-50/60'
                  : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>Chronomètre · Temps restant</span>
              <Clock className="h-3.5 w-3.5 text-[#8B0000]" />
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatChrono(remainingSec)}
            </div>
            <div className="mt-1 text-[11px] text-slate-600 tabular-nums">
              Écoulé : <span className="font-mono font-semibold">{formatChrono(elapsedSec)}</span>{' '}
              · Cible : 02:30:00
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">
              Avancement &amp; Cadence
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {stats.answered} / {stats.total}
            </div>
            <div className="mt-1 text-[11px] text-slate-600 tabular-nums">
              Rythme :{' '}
              <span className="font-mono font-semibold">
                {avgPaceSec > 0 ? `${avgPaceSec} s / question` : '72 s / question'}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">
              Résultat session
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {examSubmitted || activeTab === 'corrige'
                ? `${stats.correct} / ${stats.total}`
                : 'En cours'}
            </div>
            <div className="mt-1 text-[11px] text-slate-600 tabular-nums">
              {examSubmitted || activeTab === 'corrige'
                ? `Taux : ${stats.totalRate} % · Score CIA ~ ${stats.estimatedCiaScore}/750`
                : 'Validez l’examen pour révéler le score'}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="space-y-1.5">
              <label className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-700 cursor-pointer select-none">
                <span className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={sessionRecorded}
                    onChange={(e) => handleToggleSessionRecorded(e.target.checked)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      sessionRecorded
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                  <span>Session enregistrée</span>
                </span>
                <span
                  className={`font-mono text-[10px] ${
                    sessionRecorded ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  {sessionRecorded
                    ? activeSessionNumber
                      ? `#${activeSessionNumber}`
                      : 'Active'
                    : 'Exclue'}
                </span>
              </label>

              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-600">
                <span>Toolbox · Chronomètre</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.recordChronometre}
                  onClick={() => toggleSetting('recordChronometre')}
                  className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    settings.recordChronometre ? 'bg-[#8B0000]' : 'bg-slate-300'
                  }`}
                  title="Activer ou désactiver la collecte du temps dans les métriques"
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                      settings.recordChronometre ? 'translate-x-3.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={examSubmitted || isTimeUp}
                onClick={handleToggleTimer}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] disabled:opacity-40 cursor-pointer"
              >
                {timerRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[#8B0000]" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-[#8B0000]" />
                    <span>{sessionStarted || elapsedSec > 0 ? 'Reprendre' : 'Démarrer'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSubmitAndSave}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#8B0000] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#700000] cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Valider</span>
              </button>
            </div>
          </div>
        </div>

        {savedNotice && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-950">
            <span className="font-medium">{savedNotice}</span>
            {nav && (
              <button
                type="button"
                onClick={() => nav.goToDashboardCia()}
                className="font-bold text-emerald-800 hover:underline cursor-pointer"
              >
                Consulter Dashboard CIA →
              </button>
            )}
          </div>
        )}
      </section>

      {/* Main QCM / Examen Blanc Workspace */}
      <section className="rounded-xl border border-slate-200 bg-white">
        {/* Toolbar: Questionnaire vs Corrigé + Mode Examen/Entraînement */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-6 py-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Affichage Examen Blanc"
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
                Questionnaire (125)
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
                onClick={() => handleChangeRunMode('examen')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  runMode === 'examen'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Plus tard (Examen réel)
              </button>
              <button
                type="button"
                onClick={() => handleChangeRunMode('entrainement')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  runMode === 'entrainement'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Immédiat (Entraînement)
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
              <span>Grille 1–125</span>
            </button>

            <button
              type="button"
              onClick={handleSubmitAndSave}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#700000] cursor-pointer"
            >
              <Award className="h-3.5 w-3.5" />
              <span>Terminer &amp; enregistrer</span>
            </button>

            {(stats.answered > 0 || elapsedSec > 0 || examSubmitted) && (
              <button
                type="button"
                onClick={handleResetExam}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Réinitialiser</span>
              </button>
            )}
          </div>
        </div>

        {/* Toggleable 1..125 Question Quick Jump Grid */}
        {showNavigatorGrid && (
          <div className="border-b border-slate-200 bg-slate-50/70 px-6 py-4">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-600">
              <span className="font-semibold">
                Accès rapide aux 125 questions (Section A : 1–44 · B : 45–68 · C : 69–106 · D : 107–125)
              </span>
              <span className="tabular-nums">{stats.answered} / 125 répondues</span>
            </div>
            <div className="grid grid-cols-10 gap-1 sm:grid-cols-[repeat(15,minmax(0,1fr))] md:grid-cols-[repeat(25,minmax(0,1fr))]">
              {questions.map((q, idx) => {
                const ans = selectedAnswers[q.id];
                const isRevealed =
                  activeTab === 'corrige' ||
                  examSubmitted ||
                  (runMode === 'entrainement' &&
                    (Boolean(correctedQuestions[q.id]) || ans !== undefined));
                const ok = ans === q.correctKey;

                let cellCls = 'border-slate-200 bg-white text-slate-600 hover:border-[#8B0000]';
                if (isRevealed && ans) {
                  cellCls = ok
                    ? 'border-emerald-300 bg-emerald-50 font-bold text-emerald-800'
                    : 'border-rose-300 bg-rose-50 font-bold text-[#8B0000]';
                } else if (ans) {
                  cellCls = 'border-[#8B0000] bg-rose-50 font-bold text-[#8B0000]';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setOverlayStartIdx(idx);
                      onOpenSlide();
                    }}
                    title={`${q.code} · ${q.section} — ${q.chapitre}`}
                    className={`rounded border py-1 font-mono text-[10px] tabular-nums transition-colors cursor-pointer ${cellCls}`}
                  >
                    {q.numero}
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
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Rechercher par thème, norme (6.1, 7.1, COSO, fraude) ou code (EB1-015)..."
                aria-label="Rechercher dans l'examen blanc CIA"
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-8 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#8B0000] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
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
                onChange={(e) => {
                  setStatusFilter(
                    e.target.value as 'all' | 'unanswered' | 'answered' | 'correct' | 'wrong'
                  );
                  setCurrentPage(1);
                }}
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#8B0000] focus:outline-none cursor-pointer"
              >
                <option value="all">Statut : Toutes</option>
                <option value="unanswered">Non répondues</option>
                <option value="answered">Répondues</option>
                <option value="correct">Bonnes réponses</option>
                <option value="wrong">À revoir</option>
              </select>

              <select
                aria-label="Questions par page"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value) as 25 | 50 | 125);
                  setCurrentPage(1);
                }}
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#8B0000] focus:outline-none cursor-pointer"
              >
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
                <option value={125}>Afficher 125</option>
              </select>
            </div>
          </div>

          {/* Section Filter Tabs (A / B / C / D) */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleChangeSectionFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sectionFilter === 'all'
                  ? 'bg-white font-semibold text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Toutes les sections ({questions.length})
            </button>
            {EXAMEN_BLANC_PARTIE_1_SECTIONS.map((sec) => {
              const isActive = sectionFilter === sec.section;
              return (
                <button
                  key={sec.section}
                  type="button"
                  onClick={() => handleChangeSectionFilter(sec.section)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white font-semibold text-[#8B0000] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sec.section} ({sec.questionCount})
                </button>
              );
            })}
          </div>
        </div>

        {/* Questions List */}
        {paginatedQuestions.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-slate-900">
              Aucune question ne correspond à ces critères
            </p>
            <button
              type="button"
              onClick={() => {
                setSectionFilter('all');
                setStatusFilter('all');
                setSearchQuery('');
                setCurrentPage(1);
              }}
              className="mt-3 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white hover:bg-[#700000] cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {paginatedQuestions.map((q) => renderQuestionCard(q))}
          </div>
        )}

        {/* Pagination & Footer Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4 text-xs text-slate-600">
          <div className="tabular-nums">
            <span>
              Affichage :{' '}
              <strong className="text-slate-900">{paginatedQuestions.length}</strong> sur{' '}
              <strong className="text-slate-900">{filteredQuestions.length}</strong> questions
            </span>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Préc.</span>
              </button>
              <span className="px-2 font-mono font-semibold text-slate-800 tabular-nums">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <span>Suiv.</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {slideOpen && (
        <ExamenBlancCiaHeroOverlay
          isOpen={slideOpen}
          questions={questions}
          activeTab={activeTab}
          runMode={runMode}
          sectionFilter={sectionFilter}
          selectedAnswers={selectedAnswers}
          correctedQuestions={correctedQuestions}
          elapsedSec={elapsedSec}
          durationSec={durationSec}
          timerRunning={timerRunning}
          examSubmitted={examSubmitted}
          sessionRecorded={sessionRecorded}
          sessionStarted={sessionStarted}
          sessionNumber={activeSessionNumber}
          initialQuestionIndex={overlayStartIdx}
          onChangeTab={setActiveTab}
          onChangeRunMode={handleChangeRunMode}
          onChangeSectionFilter={handleChangeSectionFilter}
          onSelectOption={handleSelectOption}
          onCorrectQuestion={handleCorrectQuestion}
          onToggleTimer={handleToggleTimer}
          onToggleSessionRecorded={handleToggleSessionRecorded}
          onResetExam={handleResetExam}
          onSubmitAndSave={handleSubmitAndSave}
          theme={theme}
          onClose={onCloseSlide}
        />
      )}
    </div>
  );
}
