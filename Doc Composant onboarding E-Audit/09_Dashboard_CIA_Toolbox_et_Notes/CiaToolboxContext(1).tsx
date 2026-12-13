import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type ToolboxCiaSwitchKey =
  | 'recordCours'
  | 'recordQcm'
  | 'recordExamenBlanc'
  | 'recordChronometre'
  | 'elearningAudioCia'
  | 'elearningAutoAdvanceCia'
  | 'elearningTranscriptCia';

export type QcmResultMode = 'immediatement' | 'plus_tard';
export type CiaElearningMediaMode = 'audio' | 'video';

export interface ToolboxCiaSettings {
  recordCours: boolean;
  recordQcm: boolean;
  recordExamenBlanc: boolean;
  recordChronometre: boolean;
  resultModeQcm: QcmResultMode;
  resultModeExamenBlanc: QcmResultMode;
  elearningAudioCia: boolean;
  elearningAutoAdvanceCia: boolean;
  elearningTranscriptCia: boolean;
  elearningMediaModeCia: CiaElearningMediaMode;
}

export const DEFAULT_TOOLBOX_CIA_SETTINGS: ToolboxCiaSettings = {
  recordCours: true,
  recordQcm: true,
  recordExamenBlanc: true,
  recordChronometre: true,
  resultModeQcm: 'immediatement',
  resultModeExamenBlanc: 'plus_tard',
  elearningAudioCia: false,
  elearningAutoAdvanceCia: true,
  elearningTranscriptCia: false,
  elearningMediaModeCia: 'audio',
};

export type CiaChronoActivity = 'cours' | 'qcm' | 'examen-blanc' | 'libre';

export type CiaNoteSourceType = 'cours' | 'qcm' | 'examen-blanc' | 'libre';
export type CiaNoteTag = 'important' | 'a_revoir' | 'astuce' | 'synthese';

export interface CiaUserNote {
  id: string;
  sourceType: CiaNoteSourceType;
  itemId?: string;
  itemCode?: string;
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
  content: string;
  tag: CiaNoteTag;
  createdAt: string;
  updatedAt: string;
}

export interface CiaNoteComposerContext {
  sourceType: CiaNoteSourceType;
  itemId?: string;
  itemCode?: string;
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
  editingNoteId?: string;
}

export interface CiaCoursSessionLog {
  id: string;
  entryId: string;
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
  viewCount: number;
  sessionTimeSec?: number;
  recordedAt: string;
}

export interface CiaQcmSessionLog {
  id: string;
  qcmId: string;
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
  qcmCode: string;
  isCorrect: boolean;
  correctCount: number;
  wrongCount: number;
  correctRate: number;
  wrongRate: number;
  sessionTimeSec?: number;
  recordedAt: string;
}

export interface CiaExamenBlancQuestionResult {
  qcmId: string;
  qcmCode: string;
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
  isCorrect: boolean;
}

export interface CiaExamenBlancSessionLog {
  id: string;
  sessionNumber?: number;
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
  mode: 'examen' | 'entrainement';
  sectionFilter?: string;
  durationTargetSec?: number;
  chronometreActif?: boolean;
  startedAt?: string;
  status?: 'en_cours' | 'terminee';
  includedInStats?: boolean;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  correctRate: number;
  wrongRate: number;
  sessionTimeSec: number;
  recordedAt: string;
  questionResults: CiaExamenBlancQuestionResult[];
}

export interface CiaChronoSessionLog {
  id: string;
  activity: CiaChronoActivity;
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
  durationSec: number;
  recordedAt: string;
}

export interface CiaToolboxTelemetryState {
  coursLogs: CiaCoursSessionLog[];
  qcmLogs: CiaQcmSessionLog[];
  examenBlancLogs: CiaExamenBlancSessionLog[];
  chronoLogs: CiaChronoSessionLog[];
}

const EMPTY_TELEMETRY: CiaToolboxTelemetryState = {
  coursLogs: [],
  qcmLogs: [],
  examenBlancLogs: [],
  chronoLogs: [],
};

const SETTINGS_STORAGE_KEY = 'eaudit_toolbox_cia_settings_v1';
const TELEMETRY_STORAGE_KEY = 'eaudit_toolbox_cia_telemetry_v1';
const NOTES_STORAGE_KEY = 'eaudit_toolbox_cia_notes_v1';

function loadSettings(): ToolboxCiaSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_TOOLBOX_CIA_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ToolboxCiaSettings>;
    return {
      recordCours:
        typeof parsed.recordCours === 'boolean'
          ? parsed.recordCours
          : DEFAULT_TOOLBOX_CIA_SETTINGS.recordCours,
      recordQcm:
        typeof parsed.recordQcm === 'boolean'
          ? parsed.recordQcm
          : DEFAULT_TOOLBOX_CIA_SETTINGS.recordQcm,
      recordExamenBlanc:
        typeof parsed.recordExamenBlanc === 'boolean'
          ? parsed.recordExamenBlanc
          : DEFAULT_TOOLBOX_CIA_SETTINGS.recordExamenBlanc,
      recordChronometre:
        typeof parsed.recordChronometre === 'boolean'
          ? parsed.recordChronometre
          : DEFAULT_TOOLBOX_CIA_SETTINGS.recordChronometre,
      resultModeQcm:
        parsed.resultModeQcm === 'plus_tard' || parsed.resultModeQcm === 'immediatement'
          ? parsed.resultModeQcm
          : DEFAULT_TOOLBOX_CIA_SETTINGS.resultModeQcm,
      resultModeExamenBlanc:
        parsed.resultModeExamenBlanc === 'plus_tard' ||
        parsed.resultModeExamenBlanc === 'immediatement'
          ? parsed.resultModeExamenBlanc
          : DEFAULT_TOOLBOX_CIA_SETTINGS.resultModeExamenBlanc,
      elearningAudioCia:
        typeof parsed.elearningAudioCia === 'boolean'
          ? parsed.elearningAudioCia
          : DEFAULT_TOOLBOX_CIA_SETTINGS.elearningAudioCia,
      elearningAutoAdvanceCia:
        typeof parsed.elearningAutoAdvanceCia === 'boolean'
          ? parsed.elearningAutoAdvanceCia
          : DEFAULT_TOOLBOX_CIA_SETTINGS.elearningAutoAdvanceCia,
      elearningTranscriptCia:
        typeof parsed.elearningTranscriptCia === 'boolean'
          ? parsed.elearningTranscriptCia
          : DEFAULT_TOOLBOX_CIA_SETTINGS.elearningTranscriptCia,
      elearningMediaModeCia:
        parsed.elearningMediaModeCia === 'video' || parsed.elearningMediaModeCia === 'audio'
          ? parsed.elearningMediaModeCia
          : DEFAULT_TOOLBOX_CIA_SETTINGS.elearningMediaModeCia,
    };
  } catch {
    return DEFAULT_TOOLBOX_CIA_SETTINGS;
  }
}

function loadTelemetry(): CiaToolboxTelemetryState {
  try {
    const raw = window.localStorage.getItem(TELEMETRY_STORAGE_KEY);
    if (!raw) return EMPTY_TELEMETRY;
    const parsed = JSON.parse(raw) as Partial<CiaToolboxTelemetryState>;
    return {
      coursLogs: Array.isArray(parsed.coursLogs) ? parsed.coursLogs : [],
      qcmLogs: Array.isArray(parsed.qcmLogs) ? parsed.qcmLogs : [],
      examenBlancLogs: Array.isArray(parsed.examenBlancLogs) ? parsed.examenBlancLogs : [],
      chronoLogs: Array.isArray(parsed.chronoLogs) ? parsed.chronoLogs : [],
    };
  } catch {
    return EMPTY_TELEMETRY;
  }
}

function loadNotes(): CiaUserNote[] {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (n): n is CiaUserNote =>
        Boolean(n && typeof n.id === 'string' && typeof n.content === 'string')
    );
  } catch {
    return [];
  }
}

export interface CiaAggregatedMetrics {
  coursViewsCount: number;
  uniqueCoursCount: number;
  coursTotalTimeSec: number;
  qcmAnsweredCount: number;
  qcmCorrectCount: number;
  qcmWrongCount: number;
  qcmCorrectRate: number;
  qcmWrongRate: number;
  qcmTotalTimeSec: number;
  examSessionsCount: number;
  examQuestionsAnswered: number;
  examCorrectCount: number;
  examWrongCount: number;
  examCorrectRate: number;
  examWrongRate: number;
  examTotalTimeSec: number;
  examAvgTimeSec: number;
  chronoSessionsCount: number;
  chronoLibreTimeSec: number;
  totalStudyTimeSec: number;
  avgQuestionPaceSec: number;
}

export interface CiaPartieMetricRow {
  partie: string;
  coursCount: number;
  coursTimeSec: number;
  qcmAnswered: number;
  qcmCorrect: number;
  qcmWrong: number;
  qcmCorrectRate: number;
  qcmTimeSec: number;
  examSessions: number;
  examAnswered: number;
  examCorrect: number;
  examWrong: number;
  examCorrectRate: number;
  examTimeSec: number;
  totalTimeSec: number;
}

export interface CiaChapterMetricRow {
  key: string;
  partie: string;
  section: string;
  chapitre: string;
  coursCount: number;
  coursTimeSec: number;
  qcmAnswered: number;
  qcmCorrect: number;
  qcmWrong: number;
  qcmCorrectRate: number;
  qcmTimeSec: number;
  examAnswered: number;
  examCorrect: number;
  examWrong: number;
  examCorrectRate: number;
  examTimeSec: number;
  totalTimeSec: number;
  combinedAnswered: number;
  combinedCorrect: number;
  combinedWrong: number;
  combinedCorrectRate: number;
  combinedWrongRate: number;
  lastActivityAt: string;
}

interface ChronoContextMeta {
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
}

interface RecordCoursInput {
  entryId: string;
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
  sessionTimeSec?: number;
}

interface RecordQcmInput {
  qcmId: string;
  qcmCode: string;
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
  isCorrect: boolean;
  sessionTimeSec?: number;
}

interface RecordExamenBlancInput {
  id?: string;
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
  mode: 'examen' | 'entrainement';
  sectionFilter?: string;
  durationTargetSec?: number;
  chronometreActif?: boolean;
  startedAt?: string;
  status?: 'en_cours' | 'terminee';
  includedInStats?: boolean;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  sessionTimeSec: number;
  questionResults: CiaExamenBlancQuestionResult[];
}

interface CiaToolboxContextValue {
  settings: ToolboxCiaSettings;
  toggleSetting: (key: ToolboxCiaSwitchKey) => void;
  setSetting: (key: ToolboxCiaSwitchKey, enabled: boolean) => void;
  setAllSettings: (enabled: boolean) => void;
  setResultModeQcm: (mode: QcmResultMode) => void;
  setResultModeExamenBlanc: (mode: QcmResultMode) => void;
  toggleResultModeQcm: () => void;
  toggleResultModeExamenBlanc: () => void;
  setElearningMediaModeCia: (mode: CiaElearningMediaMode) => void;
  setElearningAudioCia: (enabled: boolean) => void;
  telemetry: CiaToolboxTelemetryState;
  aggregated: CiaAggregatedMetrics;
  partieRows: CiaPartieMetricRow[];
  chapterRows: CiaChapterMetricRow[];
  // Live Chronometer inside Toolbox CIA
  chronoRunning: boolean;
  chronoElapsedSec: number;
  chronoActivity: CiaChronoActivity;
  chronoContext: ChronoContextMeta;
  startChrono: (activity?: CiaChronoActivity, context?: Partial<ChronoContextMeta>) => void;
  pauseChrono: () => void;
  toggleChrono: () => void;
  resetChrono: () => void;
  setChronoActivity: (activity: CiaChronoActivity) => void;
  commitChronoSession: (
    customActivity?: CiaChronoActivity,
    customContext?: Partial<ChronoContextMeta>
  ) => CiaChronoSessionLog | null;
  // Metric recorders
  recordCoursView: (input: RecordCoursInput) => void;
  addCoursTimeSec: (entryId: string, deltaSec: number, meta?: Omit<RecordCoursInput, 'entryId' | 'sessionTimeSec'>) => void;
  recordQcmAttempt: (input: RecordQcmInput) => void;
  recordExamenBlancSession: (input: RecordExamenBlancInput) => CiaExamenBlancSessionLog | null;
  upsertExamenBlancSession: (input: RecordExamenBlancInput) => CiaExamenBlancSessionLog;
  setExamenBlancSessionIncluded: (sessionId: string, included: boolean) => void;
  deleteExamenBlancSession: (sessionId: string) => void;
  clearTelemetry: () => void;
  exportTelemetryJson: () => void;
  exportTelemetryCsv: () => void;
  // Notes CIA
  notes: CiaUserNote[];
  addNote: (input: Omit<CiaUserNote, 'id' | 'createdAt' | 'updatedAt'>) => CiaUserNote;
  updateNote: (
    id: string,
    patch: Partial<
      Pick<CiaUserNote, 'content' | 'tag' | 'titre' | 'partie' | 'section' | 'chapitre' | 'sourceType'>
    >
  ) => void;
  deleteNote: (id: string) => void;
  clearNotes: () => void;
  exportNotesMarkdown: (subset?: CiaUserNote[]) => void;
  exportNotesCsv: (subset?: CiaUserNote[]) => void;
  noteComposerOpen: boolean;
  noteComposerContext: CiaNoteComposerContext | null;
  openNoteComposer: (ctx?: Partial<CiaNoteComposerContext>) => void;
  closeNoteComposer: () => void;
}

const DEFAULT_CHRONO_CONTEXT: ChronoContextMeta = {
  partie: 'Partie 1',
  section: 'Toutes sections',
  chapitre: 'Révision libre',
  titre: 'Session chronométrée Toolbox CIA',
};

const CiaToolboxContext = createContext<CiaToolboxContextValue | null>(null);

function calcRate(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsvCell(val: string | number | boolean): string {
  const str = String(val);
  if (/[",;\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function CiaToolboxProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ToolboxCiaSettings>(() => loadSettings());
  const [telemetry, setTelemetry] = useState<CiaToolboxTelemetryState>(() => loadTelemetry());
  const [notes, setNotes] = useState<CiaUserNote[]>(() => loadNotes());
  const [noteComposerOpen, setNoteComposerOpen] = useState(false);
  const [noteComposerContext, setNoteComposerContext] = useState<CiaNoteComposerContext | null>(
    null
  );

  const [chronoRunning, setChronoRunning] = useState(false);
  const [chronoElapsedSec, setChronoElapsedSec] = useState(0);
  const [chronoActivity, setChronoActivity] = useState<CiaChronoActivity>('libre');
  const [chronoContext, setChronoContext] = useState<ChronoContextMeta>(DEFAULT_CHRONO_CONTEXT);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(telemetry));
    } catch {
      // Ignore storage errors
    }
  }, [telemetry]);

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage errors
    }
  }, [notes]);

  // If recordChronometre switch is disabled, stop live ticking immediately
  useEffect(() => {
    if (!settings.recordChronometre && chronoRunning) {
      setChronoRunning(false);
    }
  }, [settings.recordChronometre, chronoRunning]);

  // Live 1-second tick when chronometer is running and Toolbox switch is active
  useEffect(() => {
    if (!settings.recordChronometre || !chronoRunning) return;
    const id = window.setInterval(() => {
      setChronoElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [settings.recordChronometre, chronoRunning]);

  const toggleSetting = useCallback((key: ToolboxCiaSwitchKey) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const setSetting = useCallback((key: ToolboxCiaSwitchKey, enabled: boolean) => {
    setSettings((prev) => ({ ...prev, [key]: enabled }));
  }, []);

  const setAllSettings = useCallback((enabled: boolean) => {
    setSettings((prev) => ({
      ...prev,
      recordCours: enabled,
      recordQcm: enabled,
      recordExamenBlanc: enabled,
      recordChronometre: enabled,
    }));
  }, []);

  const setResultModeQcm = useCallback((mode: QcmResultMode) => {
    setSettings((prev) => ({ ...prev, resultModeQcm: mode }));
  }, []);

  const setResultModeExamenBlanc = useCallback((mode: QcmResultMode) => {
    setSettings((prev) => ({ ...prev, resultModeExamenBlanc: mode }));
  }, []);

  const toggleResultModeQcm = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      resultModeQcm: prev.resultModeQcm === 'immediatement' ? 'plus_tard' : 'immediatement',
    }));
  }, []);

  const toggleResultModeExamenBlanc = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      resultModeExamenBlanc:
        prev.resultModeExamenBlanc === 'immediatement' ? 'plus_tard' : 'immediatement',
    }));
  }, []);

  const setElearningMediaModeCia = useCallback((mode: CiaElearningMediaMode) => {
    setSettings((prev) => ({ ...prev, elearningMediaModeCia: mode }));
  }, []);

  const setElearningAudioCia = useCallback((enabled: boolean) => {
    setSettings((prev) => ({ ...prev, elearningAudioCia: enabled }));
  }, []);

  const startChrono = useCallback(
    (activity?: CiaChronoActivity, context?: Partial<ChronoContextMeta>) => {
      if (!settings.recordChronometre) return;
      if (activity) setChronoActivity(activity);
      if (context) {
        setChronoContext((prev) => ({ ...prev, ...context }));
      }
      setChronoRunning(true);
    },
    [settings.recordChronometre]
  );

  const pauseChrono = useCallback(() => {
    setChronoRunning(false);
  }, []);

  const toggleChrono = useCallback(() => {
    if (!settings.recordChronometre) return;
    setChronoRunning((prev) => !prev);
  }, [settings.recordChronometre]);

  const resetChrono = useCallback(() => {
    setChronoRunning(false);
    setChronoElapsedSec(0);
  }, []);

  const commitChronoSession = useCallback(
    (
      customActivity?: CiaChronoActivity,
      customContext?: Partial<ChronoContextMeta>
    ): CiaChronoSessionLog | null => {
      if (!settings.recordChronometre) return null;
      const duration = Math.max(0, Math.round(chronoElapsedSec));
      if (duration <= 0) return null;
      const act = customActivity ?? chronoActivity;
      const ctx = { ...chronoContext, ...customContext };
      const entry: CiaChronoSessionLog = {
        id: `chrono-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        activity: act,
        partie: ctx.partie,
        section: ctx.section,
        chapitre: ctx.chapitre,
        titre: ctx.titre,
        durationSec: duration,
        recordedAt: new Date().toISOString(),
      };
      setTelemetry((prev) => ({
        ...prev,
        chronoLogs: [entry, ...prev.chronoLogs],
      }));
      setChronoRunning(false);
      setChronoElapsedSec(0);
      return entry;
    },
    [settings.recordChronometre, chronoElapsedSec, chronoActivity, chronoContext]
  );

  const recordCoursView = useCallback(
    (input: RecordCoursInput) => {
      if (!settings.recordCours) return;
      const now = new Date().toISOString();
      const timeIncrement =
        settings.recordChronometre && input.sessionTimeSec && input.sessionTimeSec > 0
          ? Math.round(input.sessionTimeSec)
          : 0;

      setTelemetry((prev) => {
        const idx = prev.coursLogs.findIndex((c) => c.entryId === input.entryId);
        if (idx >= 0) {
          const existing = prev.coursLogs[idx];
          const updated: CiaCoursSessionLog = {
            ...existing,
            partie: input.partie,
            section: input.section,
            chapitre: input.chapitre,
            titre: input.titre,
            viewCount: existing.viewCount + 1,
            sessionTimeSec: (existing.sessionTimeSec ?? 0) + timeIncrement,
            recordedAt: now,
          };
          const next = [updated, ...prev.coursLogs.filter((_, i) => i !== idx)];
          return { ...prev, coursLogs: next };
        }
        const created: CiaCoursSessionLog = {
          id: `cours-${input.entryId}-${Date.now()}`,
          entryId: input.entryId,
          partie: input.partie,
          section: input.section,
          chapitre: input.chapitre,
          titre: input.titre,
          viewCount: 1,
          sessionTimeSec: timeIncrement,
          recordedAt: now,
        };
        return { ...prev, coursLogs: [created, ...prev.coursLogs] };
      });
    },
    [settings.recordCours, settings.recordChronometre]
  );

  const addCoursTimeSec = useCallback(
    (
      entryId: string,
      deltaSec: number,
      meta?: Omit<RecordCoursInput, 'entryId' | 'sessionTimeSec'>
    ) => {
      if (!settings.recordCours || !settings.recordChronometre) return;
      const safeDelta = Math.max(0, Math.round(deltaSec));
      if (safeDelta <= 0) return;
      const now = new Date().toISOString();
      setTelemetry((prev) => {
        const idx = prev.coursLogs.findIndex((c) => c.entryId === entryId);
        if (idx >= 0) {
          const existing = prev.coursLogs[idx];
          const updated: CiaCoursSessionLog = {
            ...existing,
            sessionTimeSec: (existing.sessionTimeSec ?? 0) + safeDelta,
            recordedAt: now,
          };
          const next = [...prev.coursLogs];
          next[idx] = updated;
          return { ...prev, coursLogs: next };
        }
        if (!meta) return prev;
        const created: CiaCoursSessionLog = {
          id: `cours-${entryId}-${Date.now()}`,
          entryId,
          partie: meta.partie,
          section: meta.section,
          chapitre: meta.chapitre,
          titre: meta.titre,
          viewCount: 1,
          sessionTimeSec: safeDelta,
          recordedAt: now,
        };
        return { ...prev, coursLogs: [created, ...prev.coursLogs] };
      });
    },
    [settings.recordCours, settings.recordChronometre]
  );

  const recordQcmAttempt = useCallback(
    (input: RecordQcmInput) => {
      if (!settings.recordQcm) return;
      const now = new Date().toISOString();
      const timeSec =
        settings.recordChronometre && input.sessionTimeSec && input.sessionTimeSec > 0
          ? Math.round(input.sessionTimeSec)
          : 0;
      setTelemetry((prev) => {
        const correctCount = input.isCorrect ? 1 : 0;
        const wrongCount = input.isCorrect ? 0 : 1;
        const existing = prev.qcmLogs.find((q) => q.qcmId === input.qcmId);
        const accumulatedTime = settings.recordChronometre
          ? (existing?.sessionTimeSec ?? 0) + timeSec
          : existing?.sessionTimeSec ?? 0;

        const entry: CiaQcmSessionLog = {
          id: `qcm-${input.qcmId}`,
          qcmId: input.qcmId,
          partie: input.partie,
          section: input.section,
          chapitre: input.chapitre,
          titre: input.titre,
          qcmCode: input.qcmCode,
          isCorrect: input.isCorrect,
          correctCount,
          wrongCount,
          correctRate: input.isCorrect ? 100 : 0,
          wrongRate: input.isCorrect ? 0 : 100,
          sessionTimeSec: accumulatedTime,
          recordedAt: now,
        };
        const remaining = prev.qcmLogs.filter((q) => q.qcmId !== input.qcmId);
        return { ...prev, qcmLogs: [entry, ...remaining] };
      });
    },
    [settings.recordQcm, settings.recordChronometre]
  );

  const upsertExamenBlancSession = useCallback(
    (input: RecordExamenBlancInput): CiaExamenBlancSessionLog => {
      const now = new Date().toISOString();
      const base = Math.max(input.answeredCount, 0);
      const collectedTimeSec = settings.recordChronometre
        ? Math.max(0, Math.round(input.sessionTimeSec))
        : 0;
      const targetId =
        input.id ?? `eb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      let resultEntry: CiaExamenBlancSessionLog = {
        id: targetId,
        partie: input.partie,
        section: input.section,
        chapitre: input.chapitre,
        titre: input.titre,
        mode: input.mode,
        sectionFilter: input.sectionFilter ?? 'all',
        durationTargetSec: input.durationTargetSec ?? 9000,
        chronometreActif: input.chronometreActif ?? settings.recordChronometre,
        startedAt: input.startedAt ?? now,
        status: input.status ?? 'en_cours',
        includedInStats: input.includedInStats ?? true,
        totalQuestions: input.totalQuestions,
        answeredCount: input.answeredCount,
        correctCount: input.correctCount,
        wrongCount: input.wrongCount,
        correctRate: calcRate(input.correctCount, base),
        wrongRate: calcRate(input.wrongCount, base),
        sessionTimeSec: collectedTimeSec,
        recordedAt: now,
        questionResults: input.questionResults,
      };

      setTelemetry((prev) => {
        const idx = prev.examenBlancLogs.findIndex((e) => e.id === targetId);
        if (idx >= 0) {
          const existing = prev.examenBlancLogs[idx];
          const nextEntry: CiaExamenBlancSessionLog = {
            ...resultEntry,
            sessionNumber: existing.sessionNumber ?? prev.examenBlancLogs.length - idx,
            startedAt: existing.startedAt ?? resultEntry.startedAt,
          };
          resultEntry = nextEntry;
          const nextLogs = [...prev.examenBlancLogs];
          nextLogs[idx] = nextEntry;
          return { ...prev, examenBlancLogs: nextLogs };
        }
        const maxNum = prev.examenBlancLogs.reduce(
          (max, item, i) => Math.max(max, item.sessionNumber ?? prev.examenBlancLogs.length - i),
          0
        );
        resultEntry = {
          ...resultEntry,
          sessionNumber: maxNum + 1,
        };
        return {
          ...prev,
          examenBlancLogs: [resultEntry, ...prev.examenBlancLogs],
        };
      });

      return resultEntry;
    },
    [settings.recordChronometre]
  );

  const setExamenBlancSessionIncluded = useCallback(
    (sessionId: string, included: boolean) => {
      setTelemetry((prev) => {
        const idx = prev.examenBlancLogs.findIndex((e) => e.id === sessionId);
        if (idx < 0) return prev;
        const nextLogs = [...prev.examenBlancLogs];
        nextLogs[idx] = {
          ...nextLogs[idx],
          includedInStats: included,
        };
        return { ...prev, examenBlancLogs: nextLogs };
      });
    },
    []
  );

  const deleteExamenBlancSession = useCallback((sessionId: string) => {
    setTelemetry((prev) => ({
      ...prev,
      examenBlancLogs: prev.examenBlancLogs.filter((e) => e.id !== sessionId),
    }));
  }, []);

  const recordExamenBlancSession = useCallback(
    (input: RecordExamenBlancInput): CiaExamenBlancSessionLog | null => {
      if (!settings.recordExamenBlanc && input.includedInStats !== true) return null;
      return upsertExamenBlancSession({
        ...input,
        status: input.status ?? 'terminee',
        includedInStats: input.includedInStats ?? true,
      });
    },
    [settings.recordExamenBlanc, upsertExamenBlancSession]
  );

  const clearTelemetry = useCallback(() => {
    setTelemetry(EMPTY_TELEMETRY);
  }, []);

  const includedExamLogs = useMemo(
    () => telemetry.examenBlancLogs.filter((e) => e.includedInStats !== false),
    [telemetry.examenBlancLogs]
  );

  const aggregated = useMemo<CiaAggregatedMetrics>(() => {
    const coursViewsCount = telemetry.coursLogs.reduce((s, c) => s + c.viewCount, 0);
    const uniqueCoursCount = telemetry.coursLogs.length;
    const coursTotalTimeSec = telemetry.coursLogs.reduce(
      (s, c) => s + (c.sessionTimeSec ?? 0),
      0
    );

    const qcmAnsweredCount = telemetry.qcmLogs.length;
    const qcmCorrectCount = telemetry.qcmLogs.filter((q) => q.isCorrect).length;
    const qcmWrongCount = qcmAnsweredCount - qcmCorrectCount;
    const qcmTotalTimeSec = telemetry.qcmLogs.reduce((s, q) => s + (q.sessionTimeSec ?? 0), 0);

    const examSessionsCount = includedExamLogs.length;
    const examQuestionsAnswered = includedExamLogs.reduce(
      (s, e) => s + e.answeredCount,
      0
    );
    const examCorrectCount = includedExamLogs.reduce(
      (s, e) => s + e.correctCount,
      0
    );
    const examWrongCount = includedExamLogs.reduce((s, e) => s + e.wrongCount, 0);
    const examTotalTimeSec = includedExamLogs.reduce(
      (s, e) => s + e.sessionTimeSec,
      0
    );

    const chronoSessionsCount = telemetry.chronoLogs.length;
    const chronoLibreTimeSec = telemetry.chronoLogs.reduce((s, c) => s + c.durationSec, 0);
    const totalStudyTimeSec =
      coursTotalTimeSec + qcmTotalTimeSec + examTotalTimeSec + chronoLibreTimeSec;

    const totalTimedQuestions = qcmAnsweredCount + examQuestionsAnswered;
    const avgQuestionPaceSec =
      totalTimedQuestions > 0
        ? Math.round((qcmTotalTimeSec + examTotalTimeSec) / totalTimedQuestions)
        : 0;

    return {
      coursViewsCount,
      uniqueCoursCount,
      coursTotalTimeSec,
      qcmAnsweredCount,
      qcmCorrectCount,
      qcmWrongCount,
      qcmCorrectRate: calcRate(qcmCorrectCount, qcmAnsweredCount),
      qcmWrongRate: calcRate(qcmWrongCount, qcmAnsweredCount),
      qcmTotalTimeSec,
      examSessionsCount,
      examQuestionsAnswered,
      examCorrectCount,
      examWrongCount,
      examCorrectRate: calcRate(examCorrectCount, examQuestionsAnswered),
      examWrongRate: calcRate(examWrongCount, examQuestionsAnswered),
      examTotalTimeSec,
      examAvgTimeSec:
        examSessionsCount > 0 ? Math.round(examTotalTimeSec / examSessionsCount) : 0,
      chronoSessionsCount,
      chronoLibreTimeSec,
      totalStudyTimeSec,
      avgQuestionPaceSec,
    };
  }, [telemetry]);

  const partieRows = useMemo<CiaPartieMetricRow[]>(() => {
    const parts = ['Partie 1', 'Partie 2', 'Partie 3'];
    return parts.map((partie) => {
      const cours = telemetry.coursLogs.filter((c) => c.partie === partie);
      const qcms = telemetry.qcmLogs.filter((q) => q.partie === partie);
      const exams = includedExamLogs.filter((e) => e.partie === partie);
      const chronos = telemetry.chronoLogs.filter((c) => c.partie === partie);

      const coursTimeSec = cours.reduce((s, c) => s + (c.sessionTimeSec ?? 0), 0);
      const qcmCorrect = qcms.filter((q) => q.isCorrect).length;
      const qcmWrong = qcms.length - qcmCorrect;
      const qcmTimeSec = qcms.reduce((s, q) => s + (q.sessionTimeSec ?? 0), 0);

      const examAnswered = exams.reduce((s, e) => s + e.answeredCount, 0);
      const examCorrect = exams.reduce((s, e) => s + e.correctCount, 0);
      const examWrong = exams.reduce((s, e) => s + e.wrongCount, 0);
      const examTimeSec = exams.reduce((s, e) => s + e.sessionTimeSec, 0);
      const chronoTimeSec = chronos.reduce((s, c) => s + c.durationSec, 0);

      return {
        partie,
        coursCount: cours.length,
        coursTimeSec,
        qcmAnswered: qcms.length,
        qcmCorrect,
        qcmWrong,
        qcmCorrectRate: calcRate(qcmCorrect, qcms.length),
        qcmTimeSec,
        examSessions: exams.length,
        examAnswered,
        examCorrect,
        examWrong,
        examCorrectRate: calcRate(examCorrect, examAnswered),
        examTimeSec,
        totalTimeSec: coursTimeSec + qcmTimeSec + examTimeSec + chronoTimeSec,
      };
    });
  }, [telemetry.coursLogs, telemetry.qcmLogs, telemetry.chronoLogs, includedExamLogs]);

  const chapterRows = useMemo<CiaChapterMetricRow[]>(() => {
    const map = new Map<string, CiaChapterMetricRow>();

    const ensureRow = (
      partie: string,
      section: string,
      chapitre: string,
      recordedAt: string
    ): CiaChapterMetricRow => {
      const key = `${partie}__${section}__${chapitre}`;
      const existing = map.get(key);
      if (existing) {
        if (recordedAt > existing.lastActivityAt) {
          existing.lastActivityAt = recordedAt;
        }
        return existing;
      }
      const created: CiaChapterMetricRow = {
        key,
        partie,
        section,
        chapitre,
        coursCount: 0,
        coursTimeSec: 0,
        qcmAnswered: 0,
        qcmCorrect: 0,
        qcmWrong: 0,
        qcmCorrectRate: 0,
        qcmTimeSec: 0,
        examAnswered: 0,
        examCorrect: 0,
        examWrong: 0,
        examCorrectRate: 0,
        examTimeSec: 0,
        totalTimeSec: 0,
        combinedAnswered: 0,
        combinedCorrect: 0,
        combinedWrong: 0,
        combinedCorrectRate: 0,
        combinedWrongRate: 0,
        lastActivityAt: recordedAt,
      };
      map.set(key, created);
      return created;
    };

    telemetry.coursLogs.forEach((c) => {
      const row = ensureRow(c.partie, c.section, c.chapitre, c.recordedAt);
      row.coursCount += 1;
      row.coursTimeSec += c.sessionTimeSec ?? 0;
    });

    telemetry.qcmLogs.forEach((q) => {
      const row = ensureRow(q.partie, q.section, q.chapitre, q.recordedAt);
      row.qcmAnswered += 1;
      row.qcmTimeSec += q.sessionTimeSec ?? 0;
      if (q.isCorrect) row.qcmCorrect += 1;
      else row.qcmWrong += 1;
    });

    includedExamLogs.forEach((ex) => {
      const perQuestionAvgSec =
        ex.answeredCount > 0 ? Math.round(ex.sessionTimeSec / ex.answeredCount) : 0;
      ex.questionResults.forEach((qr) => {
        const row = ensureRow(qr.partie, qr.section, qr.chapitre, ex.recordedAt);
        row.examAnswered += 1;
        row.examTimeSec += perQuestionAvgSec;
        if (qr.isCorrect) row.examCorrect += 1;
        else row.examWrong += 1;
      });
    });

    const list = Array.from(map.values()).map((row) => {
      const combinedAnswered = row.qcmAnswered + row.examAnswered;
      const combinedCorrect = row.qcmCorrect + row.examCorrect;
      const combinedWrong = row.qcmWrong + row.examWrong;
      return {
        ...row,
        qcmCorrectRate: calcRate(row.qcmCorrect, row.qcmAnswered),
        examCorrectRate: calcRate(row.examCorrect, row.examAnswered),
        totalTimeSec: row.coursTimeSec + row.qcmTimeSec + row.examTimeSec,
        combinedAnswered,
        combinedCorrect,
        combinedWrong,
        combinedCorrectRate: calcRate(combinedCorrect, combinedAnswered),
        combinedWrongRate: calcRate(combinedWrong, combinedAnswered),
      };
    });

    return list.sort(
      (a, b) => a.section.localeCompare(b.section) || a.chapitre.localeCompare(b.chapitre)
    );
  }, [telemetry.coursLogs, telemetry.qcmLogs, includedExamLogs]);

  const addNote = useCallback(
    (input: Omit<CiaUserNote, 'id' | 'createdAt' | 'updatedAt'>): CiaUserNote => {
      const now = new Date().toISOString();
      const created: CiaUserNote = {
        ...input,
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateNote = useCallback(
    (
      id: string,
      patch: Partial<
        Pick<
          CiaUserNote,
          'content' | 'tag' | 'titre' | 'partie' | 'section' | 'chapitre' | 'sourceType'
        >
      >
    ) => {
      const now = new Date().toISOString();
      setNotes((prev) =>
        prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: now } : n))
      );
    },
    []
  );

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearNotes = useCallback(() => {
    setNotes([]);
  }, []);

  const openNoteComposer = useCallback((ctx?: Partial<CiaNoteComposerContext>) => {
    setNoteComposerContext({
      sourceType: ctx?.sourceType ?? 'libre',
      itemId: ctx?.itemId,
      itemCode: ctx?.itemCode,
      partie: ctx?.partie ?? 'Partie 1',
      section: ctx?.section ?? 'Général',
      chapitre: ctx?.chapitre ?? 'Notes personnelles',
      titre: ctx?.titre ?? 'Note de révision',
      editingNoteId: ctx?.editingNoteId,
    });
    setNoteComposerOpen(true);
  }, []);

  const closeNoteComposer = useCallback(() => {
    setNoteComposerOpen(false);
  }, []);

  const exportNotesMarkdown = useCallback(
    (subset?: CiaUserNote[]) => {
      const list = subset ?? notes;
      const lines: string[] = [
        `# Mes Notes CIA & E-audit (${list.length})`,
        `Exporté le ${new Date().toLocaleString('fr-FR')}`,
        '',
      ];
      list.forEach((n, idx) => {
        lines.push(`## ${idx + 1}. ${n.titre}${n.itemCode ? ` (${n.itemCode})` : ''}`);
        lines.push(
          `- **Nature** : ${n.sourceType} | **Partie** : ${n.partie} | **Section** : ${n.section} | **Chapitre** : ${n.chapitre} | **Tag** : ${n.tag}`
        );
        lines.push(`- **Mise à jour** : ${new Date(n.updatedAt).toLocaleString('fr-FR')}`);
        lines.push('');
        lines.push(n.content);
        lines.push('');
        lines.push('---');
        lines.push('');
      });
      triggerDownload(
        `mes_notes_cia_${new Date().toISOString().slice(0, 10)}.md`,
        lines.join('\n'),
        'text/markdown;charset=utf-8'
      );
    },
    [notes]
  );

  const exportNotesCsv = useCallback(
    (subset?: CiaUserNote[]) => {
      const list = subset ?? notes;
      const header = [
        'Nature',
        'Code',
        'Partie',
        'Section',
        'Chapitre',
        'Titre',
        'Tag',
        'Contenu',
        'Date_MAJ',
      ].join(';');
      const rows = list.map((n) =>
        [
          n.sourceType,
          n.itemCode ?? '',
          n.partie,
          n.section,
          n.chapitre,
          n.titre,
          n.tag,
          n.content,
          n.updatedAt,
        ]
          .map(escapeCsvCell)
          .join(';')
      );
      triggerDownload(
        `mes_notes_cia_${new Date().toISOString().slice(0, 10)}.csv`,
        '\uFEFF' + [header, ...rows].join('\n'),
        'text/csv;charset=utf-8'
      );
    },
    [notes]
  );

  const exportTelemetryJson = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      aggregated,
      telemetry: {
        ...telemetry,
        examenBlancLogs: includedExamLogs,
      },
      notes,
    };
    triggerDownload(
      `toolbox_cia_metrics_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  }, [settings, aggregated, telemetry, includedExamLogs, notes]);

  const exportTelemetryCsv = useCallback(() => {
    const header = [
      'Activite',
      'Partie',
      'Section',
      'Chapitre',
      'Titre',
      'QCM',
      'Nb_Bonne_Reponse',
      'Taux_Bonne_Reponse_Pct',
      'Nb_Mauvaise_Reponse',
      'Taux_Mauvaise_Reponse_Pct',
      'Temps_Session_Sec',
      'Date_ISO',
    ].join(';');

    const lines: string[] = [header];

    telemetry.coursLogs.forEach((c) => {
      lines.push(
        [
          'Cours',
          c.partie,
          c.section,
          c.chapitre,
          c.titre,
          '',
          '',
          '',
          '',
          '',
          c.sessionTimeSec ?? 0,
          c.recordedAt,
        ]
          .map(escapeCsvCell)
          .join(';')
      );
    });

    telemetry.qcmLogs.forEach((q) => {
      lines.push(
        [
          'QCM',
          q.partie,
          q.section,
          q.chapitre,
          q.titre,
          q.qcmCode,
          q.correctCount,
          q.correctRate,
          q.wrongCount,
          q.wrongRate,
          q.sessionTimeSec ?? 0,
          q.recordedAt,
        ]
          .map(escapeCsvCell)
          .join(';')
      );
    });

    includedExamLogs.forEach((e) => {
      lines.push(
        [
          'Examen Blanc',
          e.partie,
          e.section,
          e.chapitre,
          e.titre,
          `${e.answeredCount}/${e.totalQuestions}`,
          e.correctCount,
          e.correctRate,
          e.wrongCount,
          e.wrongRate,
          e.sessionTimeSec,
          e.recordedAt,
        ]
          .map(escapeCsvCell)
          .join(';')
      );
    });

    telemetry.chronoLogs.forEach((ch) => {
      lines.push(
        [
          `Chronometre (${ch.activity})`,
          ch.partie,
          ch.section,
          ch.chapitre,
          ch.titre,
          '',
          '',
          '',
          '',
          '',
          ch.durationSec,
          ch.recordedAt,
        ]
          .map(escapeCsvCell)
          .join(';')
      );
    });

    triggerDownload(
      `toolbox_cia_sessions_${new Date().toISOString().slice(0, 10)}.csv`,
      '\uFEFF' + lines.join('\n'),
      'text/csv;charset=utf-8'
    );
  }, [telemetry.coursLogs, telemetry.qcmLogs, telemetry.chronoLogs, includedExamLogs]);

  return (
    <CiaToolboxContext.Provider
      value={{
        settings,
        toggleSetting,
        setSetting,
        setAllSettings,
        setResultModeQcm,
        setResultModeExamenBlanc,
        toggleResultModeQcm,
        toggleResultModeExamenBlanc,
        setElearningMediaModeCia,
        setElearningAudioCia,
        telemetry,
        aggregated,
        partieRows,
        chapterRows,
        chronoRunning,
        chronoElapsedSec,
        chronoActivity,
        chronoContext,
        startChrono,
        pauseChrono,
        toggleChrono,
        resetChrono,
        setChronoActivity,
        commitChronoSession,
        recordCoursView,
        addCoursTimeSec,
        recordQcmAttempt,
        recordExamenBlancSession,
        upsertExamenBlancSession,
        setExamenBlancSessionIncluded,
        deleteExamenBlancSession,
        clearTelemetry,
        exportTelemetryJson,
        exportTelemetryCsv,
        notes,
        addNote,
        updateNote,
        deleteNote,
        clearNotes,
        exportNotesMarkdown,
        exportNotesCsv,
        noteComposerOpen,
        noteComposerContext,
        openNoteComposer,
        closeNoteComposer,
      }}
    >
      {children}
    </CiaToolboxContext.Provider>
  );
}

export function useCiaToolbox(): CiaToolboxContextValue {
  const ctx = useContext(CiaToolboxContext);
  if (!ctx) {
    throw new Error('useCiaToolbox must be used inside CiaToolboxProvider');
  }
  return ctx;
}
