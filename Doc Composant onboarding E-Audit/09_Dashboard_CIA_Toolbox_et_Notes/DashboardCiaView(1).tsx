import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Compass,
  Download,
  FileSpreadsheet,
  Layers,
  Palette,
  Pause,
  Play,
  Power,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  StickyNote,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppNavigation } from '../contexts/AppNavigationContext';
import {
  CiaChronoActivity,
  ToolboxCiaSwitchKey,
  useCiaToolbox,
} from '../contexts/CiaToolboxContext';
import { useProductDemo } from '../contexts/ProductDemoContext';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import { useTheme } from '../contexts/ThemeContext';
import {
  CIA_EXAM_PARTIE_SPECS,
  EXAMEN_BLANC_PARTIE_1_SECTIONS,
} from '../data/examenBlancCiaData';
import { PageNavigationTabs } from './PageNavigationTabs';
import { ToolsMenuButton } from './ToolsMenuButton';
import {
  D3ChronoBarPoint,
  D3ChronoCadenceChart,
  DashboardChartTooltip,
  formatDuration,
} from './DashboardCiaCharts';
import { DashboardCiaDescriptiveStatsModal } from './DashboardCiaDescriptiveStatsModal';
import {
  DASHBOARD_CIA_WIDGET_LIST,
  DEFAULT_DASHBOARD_CIA_WIDGETS,
  DashboardCiaSettingsModal,
  DashboardCiaVisibleWidgets,
  DashboardCiaWidgetKey,
} from './DashboardCiaSettingsModal';

const WIDGET_VISIBILITY_STORAGE_KEY = 'eaudit-dashboard-cia-visible-widgets-v1';

function loadVisibleWidgets(): DashboardCiaVisibleWidgets {
  if (typeof window === 'undefined') return { ...DEFAULT_DASHBOARD_CIA_WIDGETS };
  try {
    const raw = window.localStorage.getItem(WIDGET_VISIBILITY_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DASHBOARD_CIA_WIDGETS };
    const parsed = JSON.parse(raw) as Partial<DashboardCiaVisibleWidgets>;
    return { ...DEFAULT_DASHBOARD_CIA_WIDGETS, ...parsed };
  } catch {
    return { ...DEFAULT_DASHBOARD_CIA_WIDGETS };
  }
}

type DashboardTab = 'vue-globale' | 'sessions' | 'activite' | 'partie' | 'chapitre' | 'toolbox';
type ActivityFilter = 'all' | 'cours' | 'qcm' | 'examen-blanc' | 'chrono';
type StatusSliceFilter = 'all' | 'correct' | 'wrong' | 'cours';

function formatChronoClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function normalizeSectionCode(section: string): string {
  if (section.includes('Section A')) return 'Section A';
  if (section.includes('Section B')) return 'Section B';
  if (section.includes('Section C')) return 'Section C';
  if (section.includes('Section D')) return 'Section D';
  return section;
}

interface SwitchDescriptor {
  key: ToolboxCiaSwitchKey;
  title: string;
  fields: string;
}

const TOOLBOX_SWITCHES: SwitchDescriptor[] = [
  {
    key: 'recordCours',
    title: 'Session Cours',
    fields: 'Partie, section, chapitre, titre, consultations',
  },
  {
    key: 'recordQcm',
    title: 'Session QCM',
    fields: 'Partie, section, chapitre, QCM, bonnes/mauvaises rép. & taux',
  },
  {
    key: 'recordExamenBlanc',
    title: 'Session Examen Blanc',
    fields: 'Partie, QCM (125), taux de réussite & temps de session',
  },
  {
    key: 'recordChronometre',
    title: 'Chronomètre & Temps',
    fields: 'Collecte active des durées (Cours, QCM, Examen Blanc, Libre)',
  },
];

export function DashboardCiaView() {
  const nav = useAppNavigation();
  const { openDemo, isOpen: demoOpen } = useProductDemo();
  const { isFullscreen } = useScreenRecorder();
  const { themeId, themeDef, polarity, themes, setThemeId } = useTheme();
  const {
    settings,
    toggleSetting,
    setAllSettings,
    setResultModeQcm,
    setResultModeExamenBlanc,
    setElearningMediaModeCia,
    notes,
    openNoteComposer,
    telemetry,
    aggregated,
    partieRows,
    chapterRows,
    chronoRunning,
    chronoElapsedSec,
    chronoActivity,
    setChronoActivity,
    toggleChrono,
    resetChrono,
    commitChronoSession,
    setExamenBlancSessionIncluded,
    deleteExamenBlancSession,
    clearTelemetry,
    exportTelemetryCsv,
    exportTelemetryJson,
  } = useCiaToolbox();

  const [activeTab, setActiveTab] = useState<DashboardTab>('vue-globale');
  const [selectedSessionId, setSelectedSessionId] = useState<string | 'global'>('global');
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>('all');
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [statusSliceFilter, setStatusSliceFilter] = useState<StatusSliceFilter>('all');
  const [chapterSearch, setChapterSearch] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [descriptiveStatsOpen, setDescriptiveStatsOpen] = useState(false);
  const [dashboardSettingsOpen, setDashboardSettingsOpen] = useState(false);
  const [visibleWidgets, setVisibleWidgets] =
    useState<DashboardCiaVisibleWidgets>(loadVisibleWidgets);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);

  const isDark = polarity === 'dark';

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WIDGET_VISIBILITY_STORAGE_KEY,
        JSON.stringify(visibleWidgets)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [visibleWidgets]);

  const activeWidgetsCount = DASHBOARD_CIA_WIDGET_LIST.filter(
    (item) => visibleWidgets[item.key]
  ).length;

  const handleToggleWidget = (key: DashboardCiaWidgetKey) => {
    setVisibleWidgets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCheckAllWidgets = () => {
    const next = { ...DEFAULT_DASHBOARD_CIA_WIDGETS };
    DASHBOARD_CIA_WIDGET_LIST.forEach((item) => {
      next[item.key] = true;
    });
    setVisibleWidgets(next);
  };

  const handleUncheckAllWidgets = () => {
    const next = { ...DEFAULT_DASHBOARD_CIA_WIDGETS };
    DASHBOARD_CIA_WIDGET_LIST.forEach((item) => {
      next[item.key] = false;
    });
    setVisibleWidgets(next);
  };

  const handleResetDefaultWidgets = () => {
    setVisibleWidgets({ ...DEFAULT_DASHBOARD_CIA_WIDGETS });
  };

  useEffect(() => {
    if (!themeDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [themeDropdownOpen]);

  const includedExamLogs = useMemo(
    () => telemetry.examenBlancLogs.filter((e) => e.includedInStats !== false),
    [telemetry.examenBlancLogs]
  );

  const selectedSession = useMemo(() => {
    if (selectedSessionId === 'global') return null;
    return telemetry.examenBlancLogs.find((e) => e.id === selectedSessionId) ?? null;
  }, [selectedSessionId, telemetry.examenBlancLogs]);

  useEffect(() => {
    if (selectedSessionId !== 'global' && !selectedSession) {
      setSelectedSessionId('global');
    }
  }, [selectedSessionId, selectedSession]);

  const totalEventsCount =
    telemetry.coursLogs.length +
    telemetry.qcmLogs.length +
    includedExamLogs.length +
    telemetry.chronoLogs.length;

  const hasAnyData = totalEventsCount > 0 || telemetry.examenBlancLogs.length > 0;
  const allSwitchesEnabled =
    settings.recordCours &&
    settings.recordQcm &&
    settings.recordExamenBlanc &&
    settings.recordChronometre;

  const availableSections = useMemo(() => {
    const set = new Set<string>(['Section A', 'Section B', 'Section C', 'Section D']);
    chapterRows.forEach((r) => set.add(normalizeSectionCode(r.section)));
    return Array.from(set).sort();
  }, [chapterRows]);

  const filteredChapters = useMemo(() => {
    const q = chapterSearch.trim().toLowerCase();
    return chapterRows.filter((row) => {
      const secCode = normalizeSectionCode(row.section);
      if (sectionFilter !== 'all' && secCode !== sectionFilter) return false;
      if (statusSliceFilter === 'correct' && row.combinedCorrect === 0) return false;
      if (statusSliceFilter === 'wrong' && row.combinedWrong === 0) return false;
      if (statusSliceFilter === 'cours' && row.coursCount === 0) return false;
      if (!q) return true;
      return `${row.partie} ${row.section} ${row.chapitre}`.toLowerCase().includes(q);
    });
  }, [chapterRows, sectionFilter, statusSliceFilter, chapterSearch]);

  // Combined Section A..D breakdown (Cours, QCM + Examen Blanc, Temps)
  const sectionChartRows = useMemo(() => {
    const map = new Map<
      string,
      {
        section: string;
        shortLabel: string;
        title: string;
        coursCount: number;
        answered: number;
        correct: number;
        wrong: number;
        timeSec: number;
        totalTarget: number;
      }
    >();

    EXAMEN_BLANC_PARTIE_1_SECTIONS.forEach((sec) => {
      map.set(sec.section, {
        section: sec.section,
        shortLabel: sec.section.replace('Section ', 'Sec. '),
        title: sec.title,
        coursCount: 0,
        answered: 0,
        correct: 0,
        wrong: 0,
        timeSec: 0,
        totalTarget: sec.questionCount,
      });
    });

    chapterRows.forEach((row) => {
      const secKey = normalizeSectionCode(row.section);
      const existing = map.get(secKey) ?? {
        section: secKey,
        shortLabel: secKey,
        title: secKey,
        coursCount: 0,
        answered: 0,
        correct: 0,
        wrong: 0,
        timeSec: 0,
        totalTarget: 25,
      };
      existing.coursCount += row.coursCount;
      existing.answered += row.combinedAnswered;
      existing.correct += row.combinedCorrect;
      existing.wrong += row.combinedWrong;
      existing.timeSec += row.totalTimeSec;
      map.set(secKey, existing);
    });

    return Array.from(map.values()).map((item) => ({
      ...item,
      rate: item.answered > 0 ? Math.round((item.correct / item.answered) * 1000) / 10 : 0,
      wrongRate: item.answered > 0 ? Math.round((item.wrong / item.answered) * 1000) / 10 : 0,
      paceSec: item.answered > 0 ? Math.round(item.timeSec / item.answered) : 0,
    }));
  }, [chapterRows]);

  // Per-session Section A..D breakdown when inspecting a single session
  const activeSectionChartRows = useMemo(() => {
    if (!selectedSession) return sectionChartRows;
    const map = new Map<
      string,
      {
        section: string;
        shortLabel: string;
        title: string;
        coursCount: number;
        answered: number;
        correct: number;
        wrong: number;
        timeSec: number;
        totalTarget: number;
      }
    >();

    EXAMEN_BLANC_PARTIE_1_SECTIONS.forEach((sec) => {
      map.set(sec.section, {
        section: sec.section,
        shortLabel: sec.section.replace('Section ', 'Sec. '),
        title: sec.title,
        coursCount: 0,
        answered: 0,
        correct: 0,
        wrong: 0,
        timeSec: 0,
        totalTarget: sec.questionCount,
      });
    });

    const perQSec =
      selectedSession.answeredCount > 0
        ? Math.round(selectedSession.sessionTimeSec / selectedSession.answeredCount)
        : 0;

    selectedSession.questionResults.forEach((qr) => {
      const secKey = normalizeSectionCode(qr.section);
      const existing = map.get(secKey);
      if (!existing) return;
      existing.answered += 1;
      existing.timeSec += perQSec;
      if (qr.isCorrect) existing.correct += 1;
      else existing.wrong += 1;
    });

    return Array.from(map.values()).map((item) => ({
      ...item,
      rate: item.answered > 0 ? Math.round((item.correct / item.answered) * 1000) / 10 : 0,
      wrongRate: item.answered > 0 ? Math.round((item.wrong / item.answered) * 1000) / 10 : 0,
      paceSec: item.answered > 0 ? Math.round(item.timeSec / item.answered) : 0,
    }));
  }, [selectedSession, sectionChartRows]);

  // Scope-aware summary metrics (Global vs Selected Session)
  const totalQuestionsDone = selectedSession
    ? selectedSession.answeredCount
    : aggregated.qcmAnsweredCount + aggregated.examQuestionsAnswered;
  const totalCorrectCombined = selectedSession
    ? selectedSession.correctCount
    : aggregated.qcmCorrectCount + aggregated.examCorrectCount;
  const totalWrongCombined = selectedSession
    ? selectedSession.wrongCount
    : aggregated.qcmWrongCount + aggregated.examWrongCount;
  const globalSuccessRate =
    totalQuestionsDone > 0
      ? Math.round((totalCorrectCombined / totalQuestionsDone) * 1000) / 10
      : 0;

  // Recharts Donut data (Répartition par Statut de révision)
  const donutData = useMemo(() => {
    if (selectedSession) {
      const remaining = Math.max(0, selectedSession.totalQuestions - selectedSession.answeredCount);
      const items = [
        {
          id: 'correct' as StatusSliceFilter,
          name: 'Bonnes réponses',
          value: selectedSession.correctCount,
          color: '#10b981',
        },
        {
          id: 'wrong' as StatusSliceFilter,
          name: 'À revoir (mauvaises)',
          value: selectedSession.wrongCount,
          color: '#ef4444',
        },
        {
          id: 'all' as StatusSliceFilter,
          name: 'Restantes (non rép.)',
          value: remaining,
          color: isDark ? '#3f3f46' : '#cbd5e1',
        },
      ];
      const total = items.reduce((s, it) => s + it.value, 0);
      return items.map((it) => ({
        ...it,
        pct: total > 0 ? Math.round((it.value / total) * 100) : 0,
        isPlaceholder: false,
      }));
    }

    const items = [
      {
        id: 'correct' as StatusSliceFilter,
        name: 'Bonnes réponses',
        value: totalCorrectCombined,
        color: '#10b981',
      },
      {
        id: 'wrong' as StatusSliceFilter,
        name: 'À revoir (mauvaises)',
        value: totalWrongCombined,
        color: '#ef4444',
      },
      {
        id: 'cours' as StatusSliceFilter,
        name: 'Fiches Cours vues',
        value: aggregated.uniqueCoursCount,
        color: '#3b82f6',
      },
    ];
    const total = items.reduce((s, it) => s + it.value, 0);
    if (total === 0) {
      return [
        {
          id: 'all' as StatusSliceFilter,
          name: 'Cible Partie 1 (125 Q)',
          value: 125,
          color: isDark ? '#3f3f46' : '#cbd5e1',
          pct: 100,
          isPlaceholder: true,
        },
      ];
    }
    return items.map((it) => ({
      ...it,
      pct: total > 0 ? Math.round((it.value / total) * 100) : 0,
      isPlaceholder: false,
    }));
  }, [selectedSession, totalCorrectCombined, totalWrongCombined, aggregated.uniqueCoursCount, isDark]);

  // D3 Matrix heatmap scale
  const d3MatrixMax = useMemo(() => {
    let max = 1;
    activeSectionChartRows.forEach((r) => {
      max = Math.max(max, r.coursCount, r.correct, r.wrong, r.answered + r.coursCount);
    });
    return max;
  }, [activeSectionChartRows]);

  const d3ColorScaleCorrect = useMemo(
    () => d3.scaleLinear<string>().domain([0, d3MatrixMax]).range([isDark ? '#1e293b' : '#ecfdf5', '#10b981']),
    [d3MatrixMax, isDark]
  );
  const d3ColorScaleWrong = useMemo(
    () => d3.scaleLinear<string>().domain([0, d3MatrixMax]).range([isDark ? '#1e293b' : '#fef2f2', '#ef4444']),
    [d3MatrixMax, isDark]
  );
  const d3ColorScaleCours = useMemo(
    () => d3.scaleLinear<string>().domain([0, d3MatrixMax]).range([isDark ? '#1e293b' : '#eff6ff', '#2563eb']),
    [d3MatrixMax, isDark]
  );

  // D3 Chronometer & Cadence chart dataset (selected session per-section OR global included sessions)
  const d3ChronoData = useMemo<D3ChronoBarPoint[]>(() => {
    if (selectedSession) {
      return activeSectionChartRows.map((sec) => ({
        label: sec.shortLabel,
        fullLabel: `${sec.section} — ${sec.title} (Session #${selectedSession.sessionNumber ?? '?'})`,
        durationSec: sec.timeSec,
        paceSec: sec.paceSec,
        correctRate: sec.rate,
      }));
    }

    if (includedExamLogs.length > 0 || telemetry.chronoLogs.length > 0) {
      const points: D3ChronoBarPoint[] = [];
      includedExamLogs.slice(0, 5).forEach((ex, i) => {
        points.push({
          label: `S#${ex.sessionNumber ?? includedExamLogs.length - i}`,
          fullLabel: `${ex.titre} (${ex.answeredCount}/${ex.totalQuestions} Q)`,
          durationSec: ex.sessionTimeSec,
          paceSec: ex.answeredCount > 0 ? Math.round(ex.sessionTimeSec / ex.answeredCount) : 0,
          correctRate: ex.correctRate,
        });
      });
      telemetry.chronoLogs.slice(0, 5).forEach((ch, i) => {
        points.push({
          label: `Chr #${telemetry.chronoLogs.length - i}`,
          fullLabel: `${ch.titre} (${ch.activity})`,
          durationSec: ch.durationSec,
          paceSec: 0,
          correctRate: 100,
        });
      });
      if (points.length > 0) return points.reverse().slice(0, 8);
    }

    return activeSectionChartRows.map((sec) => ({
      label: sec.shortLabel,
      fullLabel: `${sec.section} — ${sec.title}`,
      durationSec: sec.timeSec,
      paceSec: sec.paceSec,
      correctRate: sec.rate,
    }));
  }, [selectedSession, includedExamLogs, telemetry.chronoLogs, activeSectionChartRows]);

  // Filtered session logs for tables
  const filteredExamLogs = useMemo(() => {
    return telemetry.examenBlancLogs.filter((ex) => {
      if (sectionFilter !== 'all' && !ex.section.includes(sectionFilter) && ex.section !== 'Sections A–D') {
        return false;
      }
      return true;
    });
  }, [telemetry.examenBlancLogs, sectionFilter]);

  const selectedSessionChapterRows = useMemo(() => {
    if (!selectedSession) return null;
    const perQSec =
      selectedSession.answeredCount > 0
        ? Math.round(selectedSession.sessionTimeSec / selectedSession.answeredCount)
        : 0;
    const map = new Map<
      string,
      {
        key: string;
        partie: string;
        section: string;
        chapitre: string;
        answered: number;
        correct: number;
        wrong: number;
        timeSec: number;
      }
    >();
    selectedSession.questionResults.forEach((qr) => {
      const secCode = normalizeSectionCode(qr.section);
      if (sectionFilter !== 'all' && secCode !== sectionFilter) return;
      const key = `${qr.partie}__${qr.section}__${qr.chapitre}`;
      const existing = map.get(key) ?? {
        key,
        partie: qr.partie,
        section: qr.section,
        chapitre: qr.chapitre,
        answered: 0,
        correct: 0,
        wrong: 0,
        timeSec: 0,
      };
      existing.answered += 1;
      existing.timeSec += perQSec;
      if (qr.isCorrect) existing.correct += 1;
      else existing.wrong += 1;
      map.set(key, existing);
    });
    return Array.from(map.values())
      .filter((r) => {
        if (statusSliceFilter === 'correct' && r.correct === 0) return false;
        if (statusSliceFilter === 'wrong' && r.wrong === 0) return false;
        return true;
      })
      .map((r) => ({
        key: r.key,
        partie: r.partie,
        section: r.section,
        chapitre: r.chapitre,
        coursCount: 0,
        combinedAnswered: r.answered,
        combinedCorrect: r.correct,
        combinedWrong: r.wrong,
        combinedCorrectRate:
          r.answered > 0 ? Math.round((r.correct / r.answered) * 1000) / 10 : 0,
        totalTimeSec: r.timeSec,
      }));
  }, [selectedSession, sectionFilter, statusSliceFilter]);

  const filteredQcmLogs = useMemo(() => {
    return telemetry.qcmLogs.filter((q) => {
      const secCode = normalizeSectionCode(q.section);
      if (sectionFilter !== 'all' && secCode !== sectionFilter) return false;
      if (statusSliceFilter === 'correct' && !q.isCorrect) return false;
      if (statusSliceFilter === 'wrong' && q.isCorrect) return false;
      return true;
    });
  }, [telemetry.qcmLogs, sectionFilter, statusSliceFilter]);

  const filteredCoursLogs = useMemo(() => {
    return telemetry.coursLogs.filter((c) => {
      const secCode = normalizeSectionCode(c.section);
      if (sectionFilter !== 'all' && secCode !== sectionFilter) return false;
      return true;
    });
  }, [telemetry.coursLogs, sectionFilter]);

  const handleCloseToManual = () => {
    nav?.goToChapter('sommaire');
  };

  return (
    <div className="min-h-screen w-full">
      {/* Dedicated Top Header Bar (modeled after D1 screenshot) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div
          className={`mx-auto flex min-h-15 flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 ${
            isFullscreen ? 'max-w-none' : 'max-w-[1480px]'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleCloseToManual}
              className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
            >
              <img
                src="/assets/aistudio/logo_e4805bde.png"
                alt="Logo E-audit CIA"
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-lg object-cover shadow-xs"
              />
              <span className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                E-audit CIA
              </span>
            </button>

            <span className="hidden h-5 w-px bg-slate-200 sm:inline-block" aria-hidden="true" />

            <button
              type="button"
              onClick={handleCloseToManual}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Espace Formation</span>
            </button>

            <PageNavigationTabs
              variant="default"
              compact
              tabs={[
                {
                  id: 'dashboard-cia',
                  label: 'Dashboard Pilotage CIA',
                  icon: <BarChart3 className="h-3.5 w-3.5" />,
                  active: true,
                },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {nav && (
              <>
                <button
                  type="button"
                  onClick={() => nav.goToExamenBlancCia(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Timer className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Examen Blanc (125 Q)</span>
                  <span className="sm:hidden">125 Q</span>
                </button>
                <button
                  type="button"
                  onClick={() => nav.goToExamenCia('statique', false)}
                  className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer md:inline-flex"
                >
                  <Award className="h-3.5 w-3.5 text-[#8B0000]" />
                  <span>Cours &amp; QCM</span>
                </button>
                <button
                  type="button"
                  onClick={() => nav.goToNotes()}
                  className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer md:inline-flex"
                >
                  <StickyNote className="h-3.5 w-3.5 text-[#8B0000]" />
                  <span>Notes ({notes.length})</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setDescriptiveStatsOpen(true)}
              title="Ouvrir l'explication statistique de chaque composant du Dashboard CIA"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                descriptiveStatsOpen
                  ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#8B0000] hover:text-[#8B0000]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>Statistique descriptive</span>
            </button>

            <button
              type="button"
              onClick={() => setDashboardSettingsOpen(true)}
              title="Configurer les composants affichés sur le Dashboard CIA"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                dashboardSettingsOpen
                  ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#8B0000] hover:text-[#8B0000]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>Paramètres</span>
              <span className="font-mono text-[11px] font-bold text-[#8B0000] tabular-nums">
                {activeWidgetsCount}/{DASHBOARD_CIA_WIDGET_LIST.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => openDemo()}
              title="Visite guidée"
              className={`hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:inline-flex ${
                demoOpen
                  ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#8B0000]'
              }`}
            >
              <Compass className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>Démo produit</span>
            </button>

            {/* Quick Theme Switcher (matches D1 screenshot) */}
            <div ref={themeMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setThemeDropdownOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Palette className="h-3.5 w-3.5 text-[#8B0000]" />
                <span
                  className="h-2.5 w-2.5 rounded-full border"
                  style={{
                    backgroundColor: themeDef.dotColor,
                    borderColor: themeDef.dotBorder,
                  }}
                />
                <span className="hidden md:inline">{themeDef.label}</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>

              {themeDropdownOpen && (
                <div className="absolute right-0 top-full z-50 mt-1.5 max-h-72 w-48 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  {themes.map((t) => {
                    const active = t.id === themeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setThemeId(t.id);
                          setThemeDropdownOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-rose-50 font-semibold text-[#8B0000]'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full border"
                            style={{ backgroundColor: t.dotColor, borderColor: t.dotBorder }}
                          />
                          <span className="truncate">{t.label}</span>
                        </span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#8B0000]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <ToolsMenuButton variant="default" compact />

            <button
              type="button"
              onClick={handleCloseToManual}
              aria-label="Fermer le Dashboard CIA"
              title="Revenir au manuel"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Full-Page Dedicated Dashboard Container */}
      <div
        className={`mx-auto space-y-4 px-4 py-5 sm:px-6 ${
          isFullscreen ? 'max-w-none' : 'max-w-[1480px]'
        }`}
      >
        {/* Title Row + View Tabs + Live Toolbox Chronomètre Bar */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#8B0000]">
                  <BarChart3 className="h-3.5 w-3.5" />
                  <span>E-CIA EXAM · Parties 1–3</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{totalEventsCount} enregistrement(s)</span>
                <span aria-hidden="true">·</span>
                <span>Réussite globale : {globalSuccessRate} %</span>
                <span aria-hidden="true">·</span>
                <span>Temps total : {formatDuration(aggregated.totalStudyTimeSec)}</span>
              </div>
              <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Dashboard Pilotage — Révision &amp; Préparation CIA
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* Live Toolbox Chronomètre Strip */}
              <div
                className={`inline-flex flex-wrap items-center gap-2 rounded-xl border px-3 py-1.5 text-xs ${
                  settings.recordChronometre
                    ? 'border-slate-200 bg-slate-50'
                    : 'border-slate-200 bg-slate-50 opacity-75'
                }`}
              >
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.recordChronometre}
                  onClick={() => toggleSetting('recordChronometre')}
                  title="Activer / désactiver le chronomètre et la collecte de temps Toolbox CIA"
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer"
                >
                  <Timer
                    className={`h-3.5 w-3.5 ${
                      settings.recordChronometre ? 'text-[#8B0000]' : 'text-slate-400'
                    }`}
                  />
                  <span>Chrono</span>
                  <span
                    className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                      settings.recordChronometre ? 'bg-[#8B0000]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        settings.recordChronometre ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                </button>

                <span className="h-4 w-px bg-slate-200" aria-hidden="true" />

                <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {formatChronoClock(chronoElapsedSec)}
                </span>

                <select
                  aria-label="Activité chronométrée"
                  disabled={!settings.recordChronometre}
                  value={chronoActivity}
                  onChange={(e) => setChronoActivity(e.target.value as CiaChronoActivity)}
                  className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-700 disabled:opacity-50"
                >
                  <option value="libre">Révision libre</option>
                  <option value="cours">Cours</option>
                  <option value="qcm">QCM</option>
                  <option value="examen-blanc">Examen Blanc</option>
                </select>

                <button
                  type="button"
                  disabled={!settings.recordChronometre}
                  onClick={toggleChrono}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors disabled:opacity-40 cursor-pointer ${
                    chronoRunning
                      ? 'bg-[#8B0000] text-white'
                      : 'border border-slate-200 bg-white text-slate-800 hover:border-[#8B0000]'
                  }`}
                >
                  {chronoRunning ? (
                    <>
                      <Pause className="h-3 w-3" />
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
                  <>
                    <button
                      type="button"
                      disabled={!settings.recordChronometre}
                      onClick={() => commitChronoSession()}
                      title="Enregistrer cette durée dans les métriques"
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      <Save className="h-3 w-3" />
                      <span>Enregistrer</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetChrono}
                      title="Réinitialiser le chronomètre"
                      className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white p-1 text-slate-500 hover:text-[#8B0000] cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Scope Selector: Performances globales vs Performance par session */}
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">Périmètre :</span>
              <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedSessionId('global')}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedSessionId === 'global'
                      ? 'bg-white text-[#8B0000] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Performances globales ({includedExamLogs.length} session{includedExamLogs.length > 1 ? 's' : ''})
                </button>
                <button
                  type="button"
                  disabled={telemetry.examenBlancLogs.length === 0}
                  onClick={() => {
                    if (selectedSessionId === 'global' && telemetry.examenBlancLogs[0]) {
                      setSelectedSessionId(telemetry.examenBlancLogs[0].id);
                    }
                  }}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-45 cursor-pointer ${
                    selectedSessionId !== 'global'
                      ? 'bg-white text-[#8B0000] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Par session ({telemetry.examenBlancLogs.length})
                </button>
              </div>

              {telemetry.examenBlancLogs.length > 0 && (
                <select
                  aria-label="Choisir une session enregistrée"
                  value={selectedSessionId}
                  onChange={(e) => setSelectedSessionId(e.target.value)}
                  className="h-8 max-w-sm rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 focus:border-[#8B0000] focus:outline-none cursor-pointer"
                >
                  <option value="global">
                    Toutes les sessions incluses (Performances globales)
                  </option>
                  {telemetry.examenBlancLogs.map((ex, i) => {
                    const num = ex.sessionNumber ?? telemetry.examenBlancLogs.length - i;
                    const excludedTag = ex.includedInStats === false ? ' [Non comptée]' : '';
                    return (
                      <option key={ex.id} value={ex.id}>
                        Session #{num} · {ex.mode === 'examen' ? 'Examen réel' : 'Entraînement'} ·{' '}
                        {ex.answeredCount}/{ex.totalQuestions} Q ({ex.correctRate} %) ·{' '}
                        {formatDuration(ex.sessionTimeSec)}
                        {excludedTag}
                      </option>
                    );
                  })}
                </select>
              )}
            </div>

            {selectedSession && (
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={selectedSession.includedInStats !== false}
                    onChange={(e) =>
                      setExamenBlancSessionIncluded(selectedSession.id, e.target.checked)
                    }
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      selectedSession.includedInStats !== false
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                  <span>Session enregistrée (incluse dans stats globales)</span>
                </label>

                <button
                  type="button"
                  onClick={() => setSelectedSessionId('global')}
                  className="font-semibold text-[#8B0000] hover:underline cursor-pointer"
                >
                  Revenir au global →
                </button>
              </div>
            )}
          </div>

          {/* Recorded Session Parameters Banner when inspecting a specific session */}
          {selectedSession && (
            <div
              className={`mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs ${
                selectedSession.includedInStats === false
                  ? 'border-amber-300 bg-amber-50/70 text-amber-950'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2.5 tabular-nums">
                <span className="font-bold text-[#8B0000]">
                  Session #{selectedSession.sessionNumber ?? '?'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Partie : <strong>{selectedSession.partie}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Mode :{' '}
                  <strong>
                    {selectedSession.mode === 'examen' ? 'Examen réel' : 'Entraînement'}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Périmètre :{' '}
                  <strong>
                    {selectedSession.sectionFilter && selectedSession.sectionFilter !== 'all'
                      ? selectedSession.sectionFilter
                      : 'Toutes sections'}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Cible :{' '}
                  <strong>
                    {formatDuration(selectedSession.durationTargetSec ?? 9000)}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Statut :{' '}
                  <strong>
                    {selectedSession.status === 'en_cours' ? 'En cours' : 'Terminée'}
                  </strong>
                </span>
              </div>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                Démarrée : {formatDateTime(selectedSession.startedAt ?? selectedSession.recordedAt)}
              </span>
            </div>
          )}

          {/* 4 KPI Summary Cards (adapt dynamically between Global and Selected Session) */}
          {visibleWidgets.kpiBandeau && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {selectedSession ? (
              <>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Paramètres Session #{selectedSession.sessionNumber ?? '?'}</span>
                    <SlidersHorizontal className="h-4 w-4 text-[#8B0000]" />
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                    <span className="text-lg font-bold text-slate-900">
                      {selectedSession.mode === 'examen' ? 'Examen réel' : 'Entraînement'}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        selectedSession.includedInStats === false
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {selectedSession.includedInStats === false ? 'Exclue' : 'Enregistrée'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {selectedSession.partie} ·{' '}
                    {selectedSession.sectionFilter && selectedSession.sectionFilter !== 'all'
                      ? selectedSession.sectionFilter
                      : 'Toutes sections'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Performance de la Session</span>
                    <ClipboardCheck className="h-4 w-4 text-[#8B0000]" />
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-mono text-2xl font-bold text-slate-900">
                      {selectedSession.correctRate} %
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      {selectedSession.correctCount}/{selectedSession.answeredCount} Q
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {selectedSession.wrongCount} à revoir ({selectedSession.wrongRate} %)
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Couverture Examen (125 Q)</span>
                    <Award className="h-4 w-4 text-[#8B0000]" />
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-mono text-2xl font-bold text-slate-900">
                      {selectedSession.answeredCount}/{selectedSession.totalQuestions}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      {Math.round(
                        (selectedSession.answeredCount /
                          Math.max(selectedSession.totalQuestions, 1)) *
                          100
                      )}{' '}
                      %
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    Score CIA estimé :{' '}
                    {Math.round(
                      (selectedSession.correctCount /
                        Math.max(selectedSession.totalQuestions, 1)) *
                        750
                    )}
                    /750
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Durée &amp; Cadence Session</span>
                    <Clock className="h-4 w-4 text-[#8B0000]" />
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-mono text-2xl font-bold text-slate-900">
                      {formatDuration(selectedSession.sessionTimeSec)}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      / {formatDuration(selectedSession.durationTargetSec ?? 9000)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    Cadence :{' '}
                    {selectedSession.answeredCount > 0
                      ? `${Math.round(
                          selectedSession.sessionTimeSec / selectedSession.answeredCount
                        )} s/Q`
                      : '—'}{' '}
                    (cible 72 s/Q)
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Fiches Cours &amp; Temps</span>
                    <BookOpen className="h-4 w-4 text-[#8B0000]" />
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-mono text-2xl font-bold text-slate-900">
                      {aggregated.uniqueCoursCount}
                    </span>
                    <span className="text-xs font-semibold text-blue-600">
                      {aggregated.coursViewsCount} vues
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    Temps lecture : {formatDuration(aggregated.coursTotalTimeSec)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Performance QCM &amp; Éval.</span>
                    <ClipboardCheck className="h-4 w-4 text-[#8B0000]" />
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-mono text-2xl font-bold text-slate-900">
                      {globalSuccessRate} %
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      {totalCorrectCombined}/{totalQuestionsDone} Q
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {totalWrongCombined} à revoir · Temps QCM : {formatDuration(aggregated.qcmTotalTimeSec)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Examens Blancs (125 Q)</span>
                    <Award className="h-4 w-4 text-[#8B0000]" />
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-mono text-2xl font-bold text-slate-900">
                      {aggregated.examSessionsCount}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      {aggregated.examQuestionsAnswered} questions
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    Taux examen : {aggregated.examCorrectRate} % · Moy. {formatDuration(aggregated.examAvgTimeSec)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Chronomètre &amp; Cadence</span>
                    <Clock className="h-4 w-4 text-[#8B0000]" />
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-mono text-2xl font-bold text-slate-900">
                      {formatDuration(aggregated.totalStudyTimeSec)}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        settings.recordChronometre ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      {settings.recordChronometre ? 'Collecte active' : 'Désactivé'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    Cadence moy. : {aggregated.avgQuestionPaceSec > 0 ? `${aggregated.avgQuestionPaceSec} s/Q` : '—'} (cible 72 s/Q)
                  </p>
                </div>
              </>
            )}
          </div>
          )}
        </section>

        {/* Filter Pills + Sub-View Tabs + Exports Bar (D1 style) */}
        {visibleWidgets.filterBar && (
        <section className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 xl:flex-row xl:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Section :</span>
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setSectionFilter('all');
                  setStatusSliceFilter('all');
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  sectionFilter === 'all' && statusSliceFilter === 'all'
                    ? 'bg-white text-[#8B0000] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Toutes ({activeSectionChartRows.length})
              </button>
              {activeSectionChartRows.map((sec) => (
                <button
                  key={sec.section}
                  type="button"
                  onClick={() =>
                    setSectionFilter((prev) => (prev === sec.section ? 'all' : sec.section))
                  }
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    sectionFilter === sec.section
                      ? 'bg-white text-[#8B0000] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sec.section}
                </button>
              ))}
            </div>

            {statusSliceFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setStatusSliceFilter('all')}
                className="inline-flex items-center gap-1 rounded-md border border-[#8B0000] bg-rose-50 px-2.5 py-1 text-xs font-semibold text-[#8B0000] cursor-pointer"
              >
                <span>
                  Filtre :{' '}
                  {statusSliceFilter === 'correct'
                    ? 'Bonnes réponses'
                    : statusSliceFilter === 'wrong'
                      ? 'À revoir'
                      : 'Cours'}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Vues du Dashboard CIA"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {(
                [
                  { id: 'vue-globale', label: 'Vue analytique' },
                  { id: 'sessions', label: `Par Session (${telemetry.examenBlancLogs.length})` },
                  { id: 'activite', label: 'Par Activité' },
                  { id: 'partie', label: 'Par Partie (1·2·3)' },
                  { id: 'chapitre', label: 'Par Chapitre' },
                  { id: 'toolbox', label: 'Toolbox (4/4)' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDescriptiveStatsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>Statistique descriptive</span>
            </button>

            <button
              type="button"
              disabled={!hasAnyData}
              onClick={exportTelemetryCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              disabled={!hasAnyData}
              onClick={exportTelemetryJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>JSON</span>
            </button>

            {hasAnyData &&
              (confirmReset ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      clearTelemetry();
                      setConfirmReset(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#8B0000] px-2.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Confirmer RAZ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-300 hover:text-[#8B0000] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>RAZ</span>
                </button>
              ))}
          </div>
        </section>
        )}

        {/* Empty onboarding banner when zero metrics yet */}
        {!hasAnyData && activeTab === 'vue-globale' && activeWidgetsCount > 0 && (
          <section className="flex flex-col items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-4 sm:flex-row">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-rose-50 text-[#8B0000]">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Prêt à collecter vos métriques CIA (Cours, QCM, Examen Blanc &amp; Chronomètre)
                </p>
                <p className="text-[11px] text-slate-500">
                  Les graphes Recharts et D3.js ci-dessous s’actualisent en direct dès votre première consultation, réponse ou session chronométrée.
                </p>
              </div>
            </div>
            {nav && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => nav.goToExamenCia('statique', false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#8B0000]" />
                  <span>Cours &amp; QCM</span>
                </button>
                <button
                  type="button"
                  onClick={() => nav.goToExamenBlancCia(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#700000] cursor-pointer"
                >
                  <Timer className="h-3.5 w-3.5" />
                  <span>Examen Blanc</span>
                </button>
              </div>
            )}
          </section>
        )}

        {/* Empty state when all 8 dashboard widgets are hidden */}
        {activeTab === 'vue-globale' && activeWidgetsCount === 0 && (
          <section className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-10 text-center">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-[#8B0000]">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <p className="text-sm font-bold text-slate-900">
              Tous les composants du tableau de bord sont masqués (0/{DASHBOARD_CIA_WIDGET_LIST.length})
            </p>
            <p className="max-w-md text-xs text-slate-500">
              Ouvrez le menu Paramètres pour cocher les indicateurs, graphiques et tableaux que vous souhaitez afficher.
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setDashboardSettingsOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#700000] cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Configurer Paramètres</span>
              </button>
              <button
                type="button"
                onClick={handleResetDefaultWidgets}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Tout réafficher (8/8)</span>
              </button>
            </div>
          </section>
        )}

        {/* TAB: VUE ANALYTIQUE (Default Dashboard inspired by D1 & D2) */}
        {activeTab === 'vue-globale' && (
          <>
            {/* Row 1 Charts: Left = Recharts Donut, Right = D3.js Matrix Section × Activité */}
            {(visibleWidgets.donutStatut || visibleWidgets.matrixSection) && (
            <div
              className={`grid grid-cols-1 gap-4 ${
                visibleWidgets.donutStatut && visibleWidgets.matrixSection
                  ? 'lg:grid-cols-2'
                  : 'lg:grid-cols-1'
              }`}
            >
              {/* Left Card: Recharts Donut Chart */}
              {visibleWidgets.donutStatut && (
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      {selectedSession
                        ? `Répartition Session #${selectedSession.sessionNumber ?? '?'} (Recharts)`
                        : 'Répartition par Statut de révision (Recharts)'}
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Cliquer sur un secteur ou une ligne pour filtrer les chapitres et QCM
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    Réussite moy. : <strong className="text-slate-900">{globalSuccessRate} %</strong>
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
                  <div className="relative h-48 w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={donutData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={80}
                          paddingAngle={2}
                          stroke="none"
                          onClick={(entry) => {
                            const id = (entry as { id?: StatusSliceFilter }).id;
                            if (id && id !== 'all') {
                              setStatusSliceFilter((prev) => (prev === id ? 'all' : id));
                            }
                          }}
                          style={{ cursor: 'pointer' }}
                        >
                          {donutData.map((item) => (
                            <Cell key={item.name} fill={item.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<DashboardChartTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                        {selectedSession
                          ? selectedSession.answeredCount
                          : totalQuestionsDone + aggregated.uniqueCoursCount}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {selectedSession ? 'Répondues' : 'Activités'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {donutData.map((item) => {
                      const active = statusSliceFilter === item.id;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          disabled={item.isPlaceholder}
                          onClick={() => {
                            if (!item.isPlaceholder) {
                              setStatusSliceFilter((prev) => (prev === item.id ? 'all' : item.id));
                            }
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer disabled:cursor-default ${
                            active
                              ? 'border-[#8B0000] bg-rose-50'
                              : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-2 font-semibold text-slate-800">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            <span>{item.name}</span>
                          </span>
                          <span className="font-mono font-bold text-slate-900 tabular-nums">
                            {item.value} ({item.pct}%)
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
              )}

              {/* Right Card: D3.js Interactive Heatmap Matrix (Section × Statut) */}
              {visibleWidgets.matrixSection && (
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Matrice Section × Statut &amp; Activité (D3.js)
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Cliquer sur une cellule pour filtrer le tableau et les graphes
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#8B0000] tabular-nums">
                    {selectedSession
                      ? `Session #${selectedSession.sessionNumber ?? '?'} · ${selectedSession.answeredCount}/${selectedSession.totalQuestions} Q`
                      : 'Partie 1 · 125 Q'}
                  </span>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-separate border-spacing-1.5 text-xs">
                    <thead>
                      <tr className="text-[11px] text-slate-500">
                        <th className="py-1 text-left font-semibold">Section</th>
                        <th className="py-1 text-center font-semibold">Cours</th>
                        <th className="py-1 text-center font-semibold">Bonnes rép.</th>
                        <th className="py-1 text-center font-semibold">À revoir</th>
                        <th className="py-1 text-right font-semibold">Cible / Réel</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeSectionChartRows.map((row) => {
                        const coursBg =
                          row.coursCount > 0
                            ? d3ColorScaleCours(row.coursCount)
                            : isDark
                              ? '#1e293b'
                              : '#f1f5f9';
                        const okBg =
                          row.correct > 0
                            ? d3ColorScaleCorrect(row.correct)
                            : isDark
                              ? '#1e293b'
                              : '#f1f5f9';
                        const koBg =
                          row.wrong > 0
                            ? d3ColorScaleWrong(row.wrong)
                            : isDark
                              ? '#1e293b'
                              : '#f1f5f9';

                        return (
                          <tr key={row.section}>
                            <td className="pr-2 font-semibold text-slate-900 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() =>
                                  setSectionFilter((prev) =>
                                    prev === row.section ? 'all' : row.section
                                  )
                                }
                                className={`text-left hover:text-[#8B0000] cursor-pointer ${
                                  sectionFilter === row.section ? 'text-[#8B0000] underline' : ''
                                }`}
                                title={row.title}
                              >
                                {row.section}
                              </button>
                            </td>
                            <td className="p-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setSectionFilter(row.section);
                                  setStatusSliceFilter('cours');
                                }}
                                style={{ backgroundColor: coursBg }}
                                className={`w-full rounded-md py-2 text-center font-mono text-xs font-bold tabular-nums transition-transform hover:scale-[1.02] cursor-pointer ${
                                  row.coursCount > 0 ? 'text-white' : 'text-slate-400'
                                }`}
                              >
                                {row.coursCount}
                              </button>
                            </td>
                            <td className="p-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setSectionFilter(row.section);
                                  setStatusSliceFilter('correct');
                                }}
                                style={{ backgroundColor: okBg }}
                                className={`w-full rounded-md py-2 text-center font-mono text-xs font-bold tabular-nums transition-transform hover:scale-[1.02] cursor-pointer ${
                                  row.correct > 0 ? 'text-white' : 'text-slate-400'
                                }`}
                              >
                                {row.correct}
                              </button>
                            </td>
                            <td className="p-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setSectionFilter(row.section);
                                  setStatusSliceFilter('wrong');
                                }}
                                style={{ backgroundColor: koBg }}
                                className={`w-full rounded-md py-2 text-center font-mono text-xs font-bold tabular-nums transition-transform hover:scale-[1.02] cursor-pointer ${
                                  row.wrong > 0 ? 'text-white' : 'text-slate-400'
                                }`}
                              >
                                {row.wrong}
                              </button>
                            </td>
                            <td className="pl-2 text-right font-mono text-xs font-bold text-slate-900 tabular-nums">
                              {row.answered}/{row.totalTarget}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
              )}
            </div>
            )}

            {/* Row 2 Charts: Left = Recharts BarChart, Right = D3.js Chronometer & Cadence Chart */}
            {(visibleWidgets.barSections || visibleWidgets.chronoCadence) && (
            <div
              className={`grid grid-cols-1 gap-4 ${
                visibleWidgets.barSections && visibleWidgets.chronoCadence
                  ? 'lg:grid-cols-2'
                  : 'lg:grid-cols-1'
              }`}
            >
              {/* Left Card: Recharts Grouped BarChart */}
              {visibleWidgets.barSections && (
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Volume &amp; Résultats par Section CIA (Recharts)
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Comparatif Cours consultés, Bonnes réponses et À revoir sur les 4 sections
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                    {totalCorrectCombined}/{totalQuestionsDone} Q
                  </span>
                </div>

                <div className="mt-4 h-60 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={activeSectionChartRows}
                      margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)'}
                      />
                      <XAxis
                        dataKey="shortLabel"
                        tick={{ fill: isDark ? '#9ca3af' : '#64748b', fontSize: 11 }}
                        axisLine={{ stroke: isDark ? '#2c2c2c' : '#e2e8f0' }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: isDark ? '#9ca3af' : '#64748b', fontSize: 11 }}
                        axisLine={{ stroke: isDark ? '#2c2c2c' : '#e2e8f0' }}
                      />
                      <Tooltip content={<DashboardChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      {!selectedSession && (
                        <Bar
                          dataKey="coursCount"
                          name="Cours vus"
                          fill="#3b82f6"
                          radius={[4, 4, 0, 0]}
                        />
                      )}
                      <Bar
                        dataKey="correct"
                        name="Bonnes rép."
                        fill="#10b981"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="wrong"
                        name="À revoir"
                        fill="#ef4444"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
              )}

              {/* Right Card: D3.js Chronomètre & Cadence + Section Progress */}
              {visibleWidgets.chronoCadence && (
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Chronomètre &amp; Temps de révision (D3.js)
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Durée collectée (lorsque l’option Chronomètre est active) vs cible 72 s/question
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('toolbox')}
                    className="text-xs font-semibold text-[#8B0000] hover:underline cursor-pointer shrink-0"
                  >
                    Paramètres →
                  </button>
                </div>

                <div className="mt-3">
                  <D3ChronoCadenceChart
                    data={d3ChronoData}
                    isDark={isDark}
                    accentColor={themeDef.vars.accentBtnBg}
                  />
                </div>
              </section>
              )}
            </div>
            )}

            {/* Row 3 Tables (matching D2 layout: Left = Avancement par Partie & Section, Right = Portefeuille / Chapitres & Sessions) */}
            {(visibleWidgets.tableSectionProgress || visibleWidgets.tableChapterPortfolio) && (
            <div
              className={`grid grid-cols-1 gap-4 ${
                visibleWidgets.tableSectionProgress && visibleWidgets.tableChapterPortfolio
                  ? 'lg:grid-cols-2'
                  : 'lg:grid-cols-1'
              }`}
            >
              {/* Left Table: Avancement par Section & Partie */}
              {visibleWidgets.tableSectionProgress && (
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900">
                    {selectedSession
                      ? `Avancement par Section — Session #${selectedSession.sessionNumber ?? '?'}`
                      : 'Avancement par Section CIA (Partie 1)'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('partie')}
                    className="text-xs font-semibold text-[#8B0000] hover:underline cursor-pointer"
                  >
                    Parties 1–3 →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-[11px] text-slate-500">
                      <tr>
                        <th className="py-2 pr-3 font-semibold">Section</th>
                        <th className="px-2 py-2 text-right font-semibold">Cours</th>
                        <th className="px-2 py-2 text-right font-semibold">Réussite</th>
                        <th className="px-2 py-2 text-right font-semibold">Temps cumulé</th>
                        <th className="py-2 pl-2 text-right font-semibold">À revoir</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {activeSectionChartRows.map((sec) => (
                        <tr key={sec.section} className="hover:bg-slate-50/70">
                          <td className="py-2.5 pr-3">
                            <p className="font-semibold text-slate-900">{sec.section}</p>
                            <p className="max-w-[230px] truncate text-[11px] text-slate-500">
                              {sec.title}
                            </p>
                          </td>
                          <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-700">
                            {sec.coursCount}
                          </td>
                          <td className="px-2 py-2.5 text-right font-mono font-bold tabular-nums text-slate-900">
                            {sec.rate} %
                          </td>
                          <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-600">
                            {formatDuration(sec.timeSec)}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-mono font-bold tabular-nums text-[#8B0000]">
                            {sec.wrong}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
              )}

              {/* Right Table: Chapitres & Sessions récentes (scrollable like D2 Portefeuille) */}
              {visibleWidgets.tableChapterPortfolio && (() => {
                const portfolioRows = selectedSessionChapterRows ?? filteredChapters;
                return (
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900">
                    {selectedSession
                      ? `Chapitres de la Session #${selectedSession.sessionNumber ?? '?'} (${portfolioRows.length})`
                      : `Portefeuille des chapitres & sessions (${portfolioRows.length})`}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab(selectedSession ? 'sessions' : 'chapitre')}
                    className="text-xs font-semibold text-[#8B0000] hover:underline cursor-pointer"
                  >
                    {selectedSession ? 'Toutes les sessions →' : 'Vue complète →'}
                  </button>
                </div>

                {portfolioRows.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-500">
                    {selectedSession
                      ? 'Aucune question répondue pour ces filtres dans cette session.'
                      : 'Aucun chapitre enregistré pour ces filtres. Consultez un cours ou passez un QCM pour alimenter cette vue.'}
                  </div>
                ) : (
                  <div className="max-h-64 overflow-y-auto pr-1">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 border-b border-slate-200 bg-white text-[11px] text-slate-500">
                        <tr>
                          <th className="py-2 pr-2 font-semibold">Chapitre</th>
                          <th className="px-2 py-2 text-right font-semibold">QCM</th>
                          <th className="px-2 py-2 text-right font-semibold">Temps</th>
                          <th className="py-2 pl-2 text-right font-semibold">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {portfolioRows.map((row) => (
                          <tr key={row.key} className="hover:bg-slate-50/70">
                            <td className="py-2.5 pr-2">
                              <p className="font-semibold text-slate-900">{row.chapitre}</p>
                              <p className="text-[11px] text-slate-500">
                                {row.partie} · {row.section}
                              </p>
                            </td>
                            <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-700">
                              {row.combinedCorrect}/{row.combinedAnswered}
                            </td>
                            <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-600">
                              {formatDuration(row.totalTimeSec)}
                            </td>
                            <td className="py-2.5 pl-2 text-right">
                              <span
                                className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                                  row.combinedAnswered === 0
                                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                                    : row.combinedCorrectRate >= 70
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                      : 'border-rose-200 bg-rose-50 text-[#8B0000]'
                                }`}
                              >
                                {row.combinedAnswered === 0
                                  ? `${row.coursCount} cours`
                                  : `${row.combinedCorrectRate} %`}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
                );
              })()}
            </div>
            )}
          </>
        )}

        {/* TAB: PAR SESSION */}
        {activeTab === 'sessions' && (
          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Gestion &amp; Analyse par Session d’Examen Blanc
                </h2>
                <p className="text-xs text-slate-500">
                  {includedExamLogs.length} session(s) incluse(s) dans les statistiques globales sur{' '}
                  {telemetry.examenBlancLogs.length} enregistrée(s). Décochez « Session enregistrée » pour exclure une session des calculs globaux.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {selectedSession && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSessionId('global');
                      setActiveTab('vue-globale');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
                  >
                    <BarChart3 className="h-3.5 w-3.5 text-[#8B0000]" />
                    <span>Voir Performances globales</span>
                  </button>
                )}
                {nav && (
                  <button
                    type="button"
                    onClick={() => nav.goToExamenBlancCia(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#700000] cursor-pointer"
                  >
                    <Timer className="h-3.5 w-3.5" />
                    <span>Ouvrir Simulateur 125 Q</span>
                  </button>
                )}
              </div>
            </div>

            {telemetry.examenBlancLogs.length === 0 ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
                <p className="text-sm font-semibold text-slate-800">
                  Aucune session d’Examen Blanc enregistrée pour le moment.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Cliquez sur « Démarrer » dans le simulateur Examen Blanc CIA : la coche « Session enregistrée » s’activera automatiquement avec les paramètres de la session.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Session</th>
                      <th className="px-3.5 py-2.5 font-semibold">Paramètres enregistrés</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Questions</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Réussite</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">À revoir</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Temps &amp; Cadence</th>
                      <th className="px-3.5 py-2.5 text-center font-semibold">Session enregistrée</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {telemetry.examenBlancLogs.map((ex, idx) => {
                      const num = ex.sessionNumber ?? telemetry.examenBlancLogs.length - idx;
                      const isIncluded = ex.includedInStats !== false;
                      const isSelected = selectedSessionId === ex.id;
                      const paceSec =
                        ex.answeredCount > 0 ? Math.round(ex.sessionTimeSec / ex.answeredCount) : 0;

                      return (
                        <tr
                          key={ex.id}
                          className={`transition-colors ${
                            isSelected
                              ? 'bg-rose-50/60'
                              : isIncluded
                                ? 'hover:bg-slate-50/70'
                                : 'bg-slate-50/40 opacity-65'
                          }`}
                        >
                          <td className="px-3.5 py-3">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-slate-900">#{num}</span>
                              <span
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                                  ex.status === 'en_cours'
                                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {ex.status === 'en_cours' ? 'En cours' : 'Terminée'}
                              </span>
                            </div>
                            <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                              {formatDateTime(ex.startedAt ?? ex.recordedAt)}
                            </p>
                          </td>
                          <td className="px-3.5 py-3">
                            <p className="font-semibold text-slate-900">
                              {ex.partie} · {ex.mode === 'examen' ? 'Examen réel' : 'Entraînement'}
                            </p>
                            <p className="text-[11px] text-slate-500 tabular-nums">
                              Périmètre :{' '}
                              {ex.sectionFilter && ex.sectionFilter !== 'all'
                                ? ex.sectionFilter
                                : 'Sections A–D'}{' '}
                              · Cible {formatDuration(ex.durationTargetSec ?? 9000)}
                            </p>
                          </td>
                          <td className="px-3.5 py-3 text-right font-mono tabular-nums text-slate-800">
                            {ex.answeredCount}/{ex.totalQuestions}
                          </td>
                          <td className="px-3.5 py-3 text-right font-mono font-bold tabular-nums text-emerald-700">
                            {ex.correctCount} ({ex.correctRate} %)
                          </td>
                          <td className="px-3.5 py-3 text-right font-mono tabular-nums text-[#8B0000]">
                            {ex.wrongCount} ({ex.wrongRate} %)
                          </td>
                          <td className="px-3.5 py-3 text-right font-mono tabular-nums text-slate-800">
                            <p className="font-semibold">{formatDuration(ex.sessionTimeSec)}</p>
                            <p className="text-[11px] text-slate-500">
                              {paceSec > 0 ? `${paceSec} s/Q` : '—'}
                            </p>
                          </td>
                          <td className="px-3.5 py-3 text-center">
                            <label className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isIncluded}
                                onChange={(e) =>
                                  setExamenBlancSessionIncluded(ex.id, e.target.checked)
                                }
                                className="h-3.5 w-3.5 accent-[#8B0000] cursor-pointer"
                              />
                              <span className={isIncluded ? 'text-emerald-700' : 'text-slate-500'}>
                                {isIncluded ? 'Incluse' : 'Exclue'}
                              </span>
                            </label>
                          </td>
                          <td className="px-3.5 py-3 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedSessionId(ex.id);
                                  setActiveTab('vue-globale');
                                }}
                                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'border-[#8B0000] bg-[#8B0000] text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#8B0000] hover:text-[#8B0000]'
                                }`}
                              >
                                {isSelected ? 'Affichée' : 'Analyser'}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteExamenBlancSession(ex.id)}
                                title="Supprimer cette session"
                                aria-label={`Supprimer la session #${num}`}
                                className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-rose-300 hover:text-[#8B0000] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB: PAR ACTIVITÉ */}
        {activeTab === 'activite' && (
          <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
                {(
                  [
                    { id: 'all', label: 'Toutes les activités' },
                    { id: 'cours', label: `Cours (${filteredCoursLogs.length})` },
                    { id: 'qcm', label: `QCM (${filteredQcmLogs.length})` },
                    {
                      id: 'examen-blanc',
                      label: `Examen Blanc (${filteredExamLogs.length})`,
                    },
                    { id: 'chrono', label: `Chronomètre (${telemetry.chronoLogs.length})` },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivityFilter(item.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activityFilter === item.id
                        ? 'bg-white text-[#8B0000] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Examen Blanc Activity */}
            {(activityFilter === 'all' || activityFilter === 'examen-blanc') && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Activité Examen Blanc (sessions chronométrées)
                  </h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {includedExamLogs.length} incluse(s) / {telemetry.examenBlancLogs.length} · Temps pris en compte :{' '}
                    <strong className="text-slate-900">
                      {formatDuration(aggregated.examTotalTimeSec)}
                    </strong>
                  </span>
                </div>

                {filteredExamLogs.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-6 text-center text-xs text-slate-500">
                    Aucune session d’examen blanc enregistrée.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">Session</th>
                          <th className="px-3.5 py-2.5 font-semibold">Paramètres</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">QCM</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Bonnes rép.</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Mauvaises rép.</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Temps session</th>
                          <th className="px-3.5 py-2.5 text-center font-semibold">Incluse</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Date / Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {filteredExamLogs.map((ex, idx) => {
                          const num = ex.sessionNumber ?? filteredExamLogs.length - idx;
                          const isIncluded = ex.includedInStats !== false;
                          return (
                            <tr
                              key={ex.id}
                              className={isIncluded ? 'hover:bg-slate-50/70' : 'bg-slate-50/40 opacity-65'}
                            >
                              <td className="px-3.5 py-2.5">
                                <span className="font-mono font-bold text-slate-900">#{num}</span>{' '}
                                <span className="text-[11px] text-slate-500">
                                  ({ex.status === 'en_cours' ? 'En cours' : 'Terminée'})
                                </span>
                              </td>
                              <td className="px-3.5 py-2.5 text-slate-700">
                                <p className="font-semibold text-slate-900">
                                  {ex.partie} · {ex.mode === 'examen' ? 'Examen réel' : 'Entraînement'}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {ex.sectionFilter && ex.sectionFilter !== 'all'
                                    ? ex.sectionFilter
                                    : ex.section}
                                </p>
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-slate-800">
                                {ex.answeredCount} / {ex.totalQuestions}
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-emerald-700">
                                {ex.correctCount} ({ex.correctRate} %)
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#8B0000]">
                                {ex.wrongCount} ({ex.wrongRate} %)
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                                {formatDuration(ex.sessionTimeSec)}
                              </td>
                              <td className="px-3.5 py-2.5 text-center">
                                <input
                                  type="checkbox"
                                  aria-label={`Inclure session #${num} dans les statistiques`}
                                  checked={isIncluded}
                                  onChange={(e) =>
                                    setExamenBlancSessionIncluded(ex.id, e.target.checked)
                                  }
                                  className="h-3.5 w-3.5 accent-[#8B0000] cursor-pointer"
                                />
                              </td>
                              <td className="px-3.5 py-2.5 text-right">
                                <div className="inline-flex items-center gap-2">
                                  <span className="font-mono text-[11px] tabular-nums text-slate-500">
                                    {formatDateTime(ex.recordedAt)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedSessionId(ex.id);
                                      setActiveTab('vue-globale');
                                    }}
                                    className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
                                  >
                                    Analyser
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteExamenBlancSession(ex.id)}
                                    title="Supprimer cette session"
                                    aria-label={`Supprimer session #${num}`}
                                    className="rounded border border-slate-200 bg-white p-1 text-slate-400 hover:border-rose-300 hover:text-[#8B0000] cursor-pointer"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* QCM Activity */}
            {(activityFilter === 'all' || activityFilter === 'qcm') && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Activité QCM (entraînements unitaires)
                  </h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {aggregated.qcmCorrectCount} bonnes ({aggregated.qcmCorrectRate} %) ·{' '}
                    {formatDuration(aggregated.qcmTotalTimeSec)}
                  </span>
                </div>

                {filteredQcmLogs.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-6 text-center text-xs text-slate-500">
                    Aucun QCM enregistré pour le moment.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">Partie</th>
                          <th className="px-3.5 py-2.5 font-semibold">Section</th>
                          <th className="px-3.5 py-2.5 font-semibold">Chapitre</th>
                          <th className="px-3.5 py-2.5 font-semibold">Titre</th>
                          <th className="px-3.5 py-2.5 font-semibold">QCM</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Bonne rép.</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Mauvaise rép.</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Temps</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {filteredQcmLogs.slice(0, 50).map((q) => (
                          <tr key={q.id} className="hover:bg-slate-50/70">
                            <td className="px-3.5 py-2.5 font-semibold text-slate-900">
                              {q.partie}
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-600">{q.section}</td>
                            <td className="px-3.5 py-2.5 text-slate-700">{q.chapitre}</td>
                            <td className="max-w-xs truncate px-3.5 py-2.5 font-medium text-slate-900">
                              {q.titre}
                            </td>
                            <td className="px-3.5 py-2.5 font-mono font-bold text-[#8B0000]">
                              {q.qcmCode}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-emerald-700">
                              {q.correctCount} ({q.correctRate} %)
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#8B0000]">
                              {q.wrongCount} ({q.wrongRate} %)
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-slate-700">
                              {formatDuration(q.sessionTimeSec ?? 0)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono text-[11px] tabular-nums text-slate-500">
                              {formatDateTime(q.recordedAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Cours Activity */}
            {(activityFilter === 'all' || activityFilter === 'cours') && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Activité Cours (fiches consultées)
                  </h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {aggregated.uniqueCoursCount} fiches · {aggregated.coursViewsCount} vues ·{' '}
                    {formatDuration(aggregated.coursTotalTimeSec)}
                  </span>
                </div>

                {filteredCoursLogs.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-6 text-center text-xs text-slate-500">
                    Aucune consultation de cours enregistrée.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">Partie</th>
                          <th className="px-3.5 py-2.5 font-semibold">Section</th>
                          <th className="px-3.5 py-2.5 font-semibold">Chapitre</th>
                          <th className="px-3.5 py-2.5 font-semibold">Titre</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Vues</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Temps lecture</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Dernière vue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {filteredCoursLogs.slice(0, 60).map((c) => (
                          <tr key={c.id} className="hover:bg-slate-50/70">
                            <td className="px-3.5 py-2.5 font-semibold text-slate-900">
                              {c.partie}
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-600">{c.section}</td>
                            <td className="px-3.5 py-2.5 text-slate-700">{c.chapitre}</td>
                            <td className="px-3.5 py-2.5 font-medium text-slate-900">{c.titre}</td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-slate-800">
                              {c.viewCount}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-slate-700">
                              {formatDuration(c.sessionTimeSec ?? 0)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono text-[11px] tabular-nums text-slate-500">
                              {formatDateTime(c.recordedAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Chrono Sessions */}
            {(activityFilter === 'all' || activityFilter === 'chrono') && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Sessions Chronomètre Toolbox CIA
                  </h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {aggregated.chronoSessionsCount} session(s) ·{' '}
                    {formatDuration(aggregated.chronoLibreTimeSec)}
                  </span>
                </div>

                {telemetry.chronoLogs.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-6 text-center text-xs text-slate-500">
                    Aucune session chronomètre enregistrée manuellement. Utilisez le chronomètre en haut du Dashboard ou dans Outils → Toolbox CIA.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">Activité</th>
                          <th className="px-3.5 py-2.5 font-semibold">Partie</th>
                          <th className="px-3.5 py-2.5 font-semibold">Section</th>
                          <th className="px-3.5 py-2.5 font-semibold">Titre</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Durée</th>
                          <th className="px-3.5 py-2.5 text-right font-semibold">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {telemetry.chronoLogs.map((ch) => (
                          <tr key={ch.id} className="hover:bg-slate-50/70">
                            <td className="px-3.5 py-2.5 font-bold uppercase text-[#8B0000]">
                              {ch.activity}
                            </td>
                            <td className="px-3.5 py-2.5 font-semibold text-slate-900">
                              {ch.partie}
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-600">{ch.section}</td>
                            <td className="px-3.5 py-2.5 text-slate-800">{ch.titre}</td>
                            <td className="px-3.5 py-2.5 text-right font-mono font-bold tabular-nums text-slate-900">
                              {formatDuration(ch.durationSec)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono text-[11px] tabular-nums text-slate-500">
                              {formatDateTime(ch.recordedAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* TAB: PAR PARTIE */}
        {activeTab === 'partie' && (
          <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {CIA_EXAM_PARTIE_SPECS.map((spec) => {
                const metric = partieRows.find((r) => r.partie === spec.code);
                return (
                  <div
                    key={spec.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold text-[#8B0000]">
                        <span>{spec.code}</span>
                        <span className="font-mono tabular-nums">
                          {spec.nombreQuestions} Q · {spec.dureeLabel}
                        </span>
                      </div>
                      <h3 className="mt-1 text-base font-bold text-slate-900">
                        {spec.themePrincipal}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Temps moyen officiel : {spec.tempsMoyenQuestionLabel} / question
                      </p>

                      <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-xs tabular-nums">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">Fiches cours vues</span>
                          <span className="font-mono font-bold text-slate-900">
                            {metric?.coursCount ?? 0} ({formatDuration(metric?.coursTimeSec ?? 0)})
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">QCM répondus (taux)</span>
                          <span className="font-mono font-bold text-slate-900">
                            {metric?.qcmAnswered ?? 0} ({metric?.qcmCorrectRate ?? 0} %)
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">Sessions Examen Blanc</span>
                          <span className="font-mono font-bold text-slate-900">
                            {metric?.examSessions ?? 0} ({metric?.examCorrectRate ?? 0} %)
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">Temps total collecté</span>
                          <span className="font-mono font-bold text-slate-900">
                            {formatDuration(metric?.totalTimeSec ?? 0)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {spec.available && nav ? (
                      <button
                        type="button"
                        onClick={() => nav.goToExamenBlancCia(true)}
                        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#8B0000] px-3 py-2 text-xs font-semibold text-white hover:bg-[#700000] cursor-pointer"
                      >
                        <Timer className="h-3.5 w-3.5" />
                        <span>Lancer Examen Blanc {spec.code}</span>
                      </button>
                    ) : (
                      <div className="mt-4 rounded-lg border border-slate-200 bg-white px-3 py-2 text-center text-[11px] font-medium text-slate-500">
                        Programme officiel {spec.code} prêt pour intégration
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Partie</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Cours vus</th>
                    <th className="px-4 py-2.5 text-right font-semibold">QCM répondus</th>
                    <th className="px-4 py-2.5 text-right font-semibold">QCM Bonnes</th>
                    <th className="px-4 py-2.5 text-right font-semibold">QCM Mauvaises</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Examens blancs</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Exam. Bonnes (%)</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Temps cumulé</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {partieRows.map((row) => (
                    <tr key={row.partie} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-bold text-slate-900">{row.partie}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                        {row.coursCount}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                        {row.qcmAnswered}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-emerald-700">
                        {row.qcmCorrect} ({row.qcmCorrectRate} %)
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#8B0000]">
                        {row.qcmWrong}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                        {row.examSessions} ({row.examAnswered} Q)
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-emerald-700">
                        {row.examCorrect} ({row.examCorrectRate} %)
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                        {formatDuration(row.totalTimeSec)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB: PAR SECTION & CHAPITRE */}
        {activeTab === 'chapitre' && (
          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={chapterSearch}
                  onChange={(e) => setChapterSearch(e.target.value)}
                  placeholder="Filtrer par chapitre, section ou partie..."
                  aria-label="Filtrer les chapitres CIA"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pr-8 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#8B0000] focus:bg-white focus:outline-none"
                />
                {chapterSearch && (
                  <button
                    type="button"
                    onClick={() => setChapterSearch('')}
                    aria-label="Effacer"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <select
                aria-label="Filtrer par section"
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 focus:border-[#8B0000] focus:outline-none cursor-pointer"
              >
                <option value="all">Toutes les sections</option>
                {availableSections.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>

            {filteredChapters.length === 0 ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-8 text-center text-xs text-slate-500">
                Aucun chapitre enregistré ne correspond à ce filtre.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Partie</th>
                      <th className="px-3.5 py-2.5 font-semibold">Section</th>
                      <th className="px-3.5 py-2.5 font-semibold">Chapitre</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Cours</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">QCM</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Examen Blanc</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Bonnes rép.</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Mauvaises rép.</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Temps total</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Taux global</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {filteredChapters.map((row) => (
                      <tr key={row.key} className="hover:bg-slate-50/70">
                        <td className="px-3.5 py-2.5 font-semibold text-slate-900">
                          {row.partie}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-600">{row.section}</td>
                        <td className="px-3.5 py-2.5 font-medium text-slate-900">
                          {row.chapitre}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-slate-700">
                          {row.coursCount}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-slate-700">
                          {row.qcmAnswered > 0
                            ? `${row.qcmAnswered} (${row.qcmCorrectRate}%)`
                            : '0'}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-slate-700">
                          {row.examAnswered > 0
                            ? `${row.examAnswered} (${row.examCorrectRate}%)`
                            : '0'}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-emerald-700">
                          {row.combinedCorrect}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#8B0000]">
                          {row.combinedWrong}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-slate-700">
                          {formatDuration(row.totalTimeSec)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-bold tabular-nums text-slate-900">
                          {row.combinedAnswered > 0 ? `${row.combinedCorrectRate} %` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB: TOOLBOX CIA SETTINGS (4 Switches including Chronomètre) */}
        {activeTab === 'toolbox' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-rose-50 text-[#8B0000]">
                  <SlidersHorizontal className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Paramètres Toolbox CIA — Collecte des métriques &amp; Chronomètre
                  </h2>
                  <p className="text-xs text-slate-500">
                    Activez ou désactivez individuellement chaque capteur de suivi de révision
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAllSettings(!allSwitchesEnabled)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
              >
                <Power className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>{allSwitchesEnabled ? 'Tout désactiver' : 'Tout activer'}</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              {TOOLBOX_SWITCHES.map((item) => {
                const enabled = settings[item.key];
                return (
                  <div
                    key={item.key}
                    className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors ${
                      enabled
                        ? 'border-slate-200 bg-slate-50/70'
                        : 'border-slate-200 bg-white opacity-75'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-xs font-bold text-slate-900 sm:text-sm">{item.title}</h3>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          aria-label={item.title}
                          onClick={() => toggleSetting(item.key)}
                          className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                            enabled ? 'bg-[#8B0000]' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                              enabled ? 'translate-x-4.5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                        Métriques : {item.fields}.
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className={enabled ? 'text-emerald-700' : 'text-slate-500'}>
                        {enabled ? 'Collecte active' : 'Désactivé'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Modes d'affichage des résultats (QCM & Examen Blanc) + Notes */}
            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 lg:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                      Mode résultat — QCM
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Par défaut sur Immédiatement (QCM interactifs &amp; QCM CIA). Basculable à tout moment.
                    </p>
                  </div>
                </div>
                <div className="mt-3 inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setResultModeQcm('immediatement')}
                    className={`rounded-md px-3 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      settings.resultModeQcm === 'immediatement'
                        ? 'bg-[#8B0000] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Immédiatement
                  </button>
                  <button
                    type="button"
                    onClick={() => setResultModeQcm('plus_tard')}
                    className={`rounded-md px-3 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      settings.resultModeQcm === 'plus_tard'
                        ? 'bg-[#8B0000] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Plus tard
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                      Mode résultat — Examen Blanc
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Par défaut sur Plus tard (conditions réelles, correction à la fin). Basculable à tout moment.
                    </p>
                  </div>
                </div>
                <div className="mt-3 inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setResultModeExamenBlanc('plus_tard')}
                    className={`rounded-md px-3 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      settings.resultModeExamenBlanc === 'plus_tard'
                        ? 'bg-[#8B0000] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Plus tard
                  </button>
                  <button
                    type="button"
                    onClick={() => setResultModeExamenBlanc('immediatement')}
                    className={`rounded-md px-3 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      settings.resultModeExamenBlanc === 'immediatement'
                        ? 'bg-[#8B0000] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Immédiatement
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                      Carnet de Notes CIA &amp; Cours
                    </h3>
                    <span className="font-mono text-xs font-bold text-[#8B0000] tabular-nums">
                      {notes.length} note(s)
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">
                    Notes liées aux cours, QCM et questions d&apos;Examen Blanc avec filtrage par partie, section, chapitre et titre.
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      openNoteComposer({
                        sourceType: 'libre',
                        partie: 'Synthèse CIA',
                        section: 'Toolbox CIA',
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap cursor-pointer"
                  >
                    <StickyNote className="h-3.5 w-3.5" />
                    <span>Nouvelle note</span>
                  </button>
                  {nav && (
                    <button
                      type="button"
                      onClick={() => nav.goToNotes()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap cursor-pointer"
                    >
                      <span>Ouvrir Mes Notes</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Mode E-learning CIA (Audio auto-défilement & Option Vidéo) */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                    Mode E-learning CIA — Audio guidé &amp; Défilement automatique
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-600">
                    Lecture audio générée depuis le programme CIA (Section A — Trois Lignes) avec passage automatique d’une fiche à la suivante. Mode Vidéo en préparation.
                  </p>
                </div>

                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold shrink-0">
                  <button
                    type="button"
                    onClick={() => setElearningMediaModeCia('audio')}
                    className={`rounded-md px-3 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      settings.elearningMediaModeCia === 'audio'
                        ? 'bg-[#8B0000] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Mode Audio (Actif)
                  </button>
                  <button
                    type="button"
                    onClick={() => setElearningMediaModeCia('video')}
                    className={`rounded-md px-3 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      settings.elearningMediaModeCia === 'video'
                        ? 'bg-[#8B0000] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Mode Vidéo (à venir)
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {(
                  [
                    {
                      key: 'elearningAudioCia' as ToolboxCiaSwitchKey,
                      label: 'Audio E-learning CIA',
                      desc: 'Active le lecteur audio en mode statique',
                    },
                    {
                      key: 'elearningAutoAdvanceCia' as ToolboxCiaSwitchKey,
                      label: 'Défilement auto des fiches',
                      desc: 'Enchaîne A1.1 → A1.2 → A1.3… sans clic',
                    },
                    {
                      key: 'elearningTranscriptCia' as ToolboxCiaSwitchKey,
                      label: 'Afficher le script audio',
                      desc: 'Affiche le texte formateur synchronisé',
                    },
                  ]
                ).map((item) => {
                  const enabled = settings[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      onClick={() => toggleSetting(item.key)}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:border-[#8B0000]/50 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900">{item.label}</p>
                        <p className="truncate text-[11px] text-slate-500">{item.desc}</p>
                      </div>
                      <span
                        className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                          enabled ? 'bg-[#8B0000]' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                            enabled ? 'translate-x-3.5' : 'translate-x-0.5'
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Carousel / Menu coulissant Statistique descriptive — Dashboard CIA */}
      <DashboardCiaDescriptiveStatsModal
        isOpen={descriptiveStatsOpen}
        onClose={() => setDescriptiveStatsOpen(false)}
        isDark={isDark}
        accentColor={themeDef.vars.accentBtnBg}
        aggregated={aggregated}
        settings={settings}
        sectionChartRows={activeSectionChartRows}
        chapterRows={chapterRows}
        donutData={donutData}
        d3ChronoData={d3ChronoData}
        d3ColorScaleCours={d3ColorScaleCours}
        d3ColorScaleCorrect={d3ColorScaleCorrect}
        d3ColorScaleWrong={d3ColorScaleWrong}
        totalQuestionsDone={totalQuestionsDone}
        totalCorrectCombined={totalCorrectCombined}
        totalWrongCombined={totalWrongCombined}
        globalSuccessRate={globalSuccessRate}
      />

      {/* Paramètres visibilité des composants du Dashboard CIA */}
      <DashboardCiaSettingsModal
        isOpen={dashboardSettingsOpen}
        onClose={() => setDashboardSettingsOpen(false)}
        visibleWidgets={visibleWidgets}
        onToggleWidget={handleToggleWidget}
        onCheckAll={handleCheckAllWidgets}
        onUncheckAll={handleUncheckAllWidgets}
        onResetDefaults={handleResetDefaultWidgets}
      />
    </div>
  );
}
