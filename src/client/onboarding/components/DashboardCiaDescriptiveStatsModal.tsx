import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Layers,
  Maximize2,
  Minimize2,
  Sparkles,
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
import {
  CiaAggregatedMetrics,
  CiaChapterMetricRow,
  ToolboxCiaSettings,
} from '../contexts/CiaToolboxContext';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import { CIA_EXAM_PARTIE_SPECS } from '../data/examenBlancCiaData';
import {
  D3ChronoBarPoint,
  D3ChronoCadenceChart,
  DashboardChartTooltip,
  DonutDataItem,
  SectionChartRow,
  formatDuration,
} from './DashboardCiaCharts';

interface ValueGuideItem {
  dotColor: string;
  labelColorClass: string;
  title: string;
  description: string;
}

interface DescriptiveSlideSpec {
  id: string;
  stepTitle: string;
  eyebrow: string;
  title: string;
  nature: string;
  explains: string;
  findings: string[];
  valueGuides: ValueGuideItem[];
  renderPreview: () => ReactNode;
}

interface DashboardCiaDescriptiveStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  accentColor: string;
  aggregated: CiaAggregatedMetrics;
  settings: ToolboxCiaSettings;
  sectionChartRows: SectionChartRow[];
  chapterRows: CiaChapterMetricRow[];
  donutData: DonutDataItem[];
  d3ChronoData: D3ChronoBarPoint[];
  d3ColorScaleCours: (value: number) => string;
  d3ColorScaleCorrect: (value: number) => string;
  d3ColorScaleWrong: (value: number) => string;
  totalQuestionsDone: number;
  totalCorrectCombined: number;
  totalWrongCombined: number;
  globalSuccessRate: number;
}

export function DashboardCiaDescriptiveStatsModal({
  isOpen,
  onClose,
  isDark,
  accentColor,
  aggregated,
  settings,
  sectionChartRows,
  chapterRows,
  donutData,
  d3ChronoData,
  d3ColorScaleCours,
  d3ColorScaleCorrect,
  d3ColorScaleWrong,
  totalQuestionsDone,
  totalCorrectCombined,
  totalWrongCombined,
  globalSuccessRate,
}: DashboardCiaDescriptiveStatsModalProps) {
  const { isFullscreen, applyAutoFullscreenForView, registerFullscreenHost } =
    useScreenRecorder();
  const [stepIdx, setStepIdx] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [localFullscreen, setLocalFullscreen] = useState(false);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const rightScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      applyAutoFullscreenForView();
      registerFullscreenHost(hostRef.current);
    } else {
      registerFullscreenHost(null);
      setMenuOpen(false);
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    }
    return () => registerFullscreenHost(null);
  }, [isOpen, applyAutoFullscreenForView, registerFullscreenHost]);

  useEffect(() => {
    if (rightScrollRef.current) {
      rightScrollRef.current.scrollTop = 0;
    }
  }, [stepIdx]);

  const slides = useMemo<DescriptiveSlideSpec[]>(() => {
    const activeSwitchesCount = [
      settings.recordCours,
      settings.recordQcm,
      settings.recordExamenBlanc,
      settings.recordChronometre,
    ].filter(Boolean).length;

    const topSectionByQuestions =
      [...sectionChartRows].sort((a, b) => b.answered - a.answered)[0] ??
      sectionChartRows[0];
    const weakestSection =
      [...sectionChartRows].sort((a, b) => b.wrong - a.wrong)[0] ??
      sectionChartRows[0];

    const totalActivities = totalQuestionsDone + aggregated.uniqueCoursCount;
    const correctSharePct =
      totalActivities > 0
        ? Math.round((totalCorrectCombined / totalActivities) * 100)
        : 0;
    const wrongSharePct =
      totalActivities > 0
        ? Math.round((totalWrongCombined / totalActivities) * 100)
        : 0;
    const coursSharePct =
      totalActivities > 0
        ? Math.round((aggregated.uniqueCoursCount / totalActivities) * 100)
        : 0;

    const estimatedCiaScore =
      totalQuestionsDone > 0
        ? Math.round(250 + (globalSuccessRate / 100) * 500)
        : 250;

    const validatedChapters = chapterRows.filter(
      (r) => r.combinedAnswered > 0 && r.combinedCorrectRate >= 70
    ).length;
    const fragileChapters = chapterRows.filter(
      (r) => r.combinedAnswered > 0 && r.combinedCorrectRate < 70
    ).length;
    const coursOnlyChapters = chapterRows.filter(
      (r) => r.combinedAnswered === 0 && r.coursCount > 0
    ).length;

    const paceDeltaSec =
      aggregated.avgQuestionPaceSec > 0 ? aggregated.avgQuestionPaceSec - 72 : 0;

    return [
      {
        id: 'kpi-bandeau',
        stepTitle: 'Bandeau KPI de Pilotage CIA',
        eyebrow: 'INDICATEURS CLÉS · VUE EXÉCUTIVE',
        title: 'Bandeau KPI de Pilotage CIA',
        nature:
          'Bandeau de 4 cartes synthétiques calculées en temps réel à partir des capteurs Toolbox CIA (Cours, QCM, Examen Blanc et Chronomètre).',
        explains:
          'Il résume en un coup d’œil le volume de fiches étudiées, le taux de réussite combiné, l’engagement en examen blanc (125 Q) et la cadence moyenne face au seuil officiel IIA.',
        findings: [
          `Cours consultés : ${aggregated.uniqueCoursCount} fiche(s) (${aggregated.coursViewsCount} vues) pour ${formatDuration(aggregated.coursTotalTimeSec)} de lecture.`,
          `Performance combinée (QCM + Examen Blanc) : ${globalSuccessRate} % (${totalCorrectCombined} bonnes / ${totalQuestionsDone} répondues, ${totalWrongCombined} à revoir).`,
          `Examens blancs : ${aggregated.examSessionsCount} session(s) et ${aggregated.examQuestionsAnswered} questions traitées (moyenne ${formatDuration(aggregated.examAvgTimeSec)}).`,
          `Temps cumulé de révision : ${formatDuration(aggregated.totalStudyTimeSec)} avec une cadence moyenne de ${aggregated.avgQuestionPaceSec > 0 ? `${aggregated.avgQuestionPaceSec} s/Q` : 'non encore mesurée'}.`,
        ],
        valueGuides: [
          {
            dotColor: '#10b981',
            labelColorClass: 'text-emerald-400',
            title: 'Taux de réussite ≥ 75 % (Zone verte · Cible IIA)',
            description:
              'Correspond au niveau de maîtrise visé pour franchir les 600/750 points à l’examen officiel CIA. Poursuivez le maintien par QCM chronométrés.',
          },
          {
            dotColor: '#f59e0b',
            labelColorClass: 'text-amber-400',
            title: 'Taux entre 60 % et 74 % (Zone de vigilance)',
            description:
              'Maîtrise partielle : les concepts clés sont assimilés mais certains pièges normatifs (Normes IIA, gouvernance, fraude) subsistent.',
          },
          {
            dotColor: '#f43f5e',
            labelColorClass: 'text-rose-400',
            title: 'Taux < 60 % (Risque critique)',
            description:
              'Signal d’alerte nécessitant un retour sur les fiches de cours correspondantes avant de relancer une série chronométrée.',
          },
          {
            dotColor: '#38bdf8',
            labelColorClass: isDark ? 'text-sky-400' : 'text-sky-700',
            title: 'Cadence ≤ 72 s/Q vs > 72 s/Q',
            description:
              'La Partie 1 impose 125 questions en 2 h 30 (72 s/question). Un écart négatif (ex. -10 s) indique une avance de rythme ; un écart positif (+15 s) alerte sur le temps.',
          },
        ],
        renderPreview: () => (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#2c2c2c] bg-[#141414] p-4">
              <div className="flex items-center justify-between text-xs text-[#a8a8a8]">
                <span>Fiches Cours &amp; Temps</span>
                <BookOpen className="h-3.5 w-3.5 text-[#ec4899]" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                <span className="font-mono text-2xl font-bold text-[#f5f5f5]">
                  {aggregated.uniqueCoursCount}
                </span>
                <span className="text-xs font-semibold text-sky-400">
                  {aggregated.coursViewsCount} vues
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#a8a8a8] tabular-nums">
                Lecture : {formatDuration(aggregated.coursTotalTimeSec)}
              </p>
            </div>

            <div className="rounded-xl border border-[#2c2c2c] bg-[#141414] p-4">
              <div className="flex items-center justify-between text-xs text-[#a8a8a8]">
                <span>Performance QCM &amp; Éval.</span>
                <ClipboardCheck className="h-3.5 w-3.5 text-[#ec4899]" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                <span className="font-mono text-2xl font-bold text-[#f5f5f5]">
                  {globalSuccessRate} %
                </span>
                <span className="text-xs font-semibold text-emerald-400">
                  {totalCorrectCombined}/{totalQuestionsDone} Q
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#a8a8a8] tabular-nums">
                {totalWrongCombined} à revoir · Temps QCM :{' '}
                {formatDuration(aggregated.qcmTotalTimeSec)}
              </p>
            </div>

            <div className="rounded-xl border border-[#2c2c2c] bg-[#141414] p-4">
              <div className="flex items-center justify-between text-xs text-[#a8a8a8]">
                <span>Examens Blancs (125 Q)</span>
                <Award className="h-3.5 w-3.5 text-[#ec4899]" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                <span className="font-mono text-2xl font-bold text-[#f5f5f5]">
                  {aggregated.examSessionsCount}
                </span>
                <span className="text-xs font-semibold text-[#d4d4d4]">
                  {aggregated.examQuestionsAnswered} questions
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#a8a8a8] tabular-nums">
                Taux examen : {aggregated.examCorrectRate} % · Moy.{' '}
                {formatDuration(aggregated.examAvgTimeSec)}
              </p>
            </div>

            <div className="rounded-xl border border-[#2c2c2c] bg-[#141414] p-4">
              <div className="flex items-center justify-between text-xs text-[#a8a8a8]">
                <span>Chronomètre &amp; Cadence</span>
                <Clock className="h-3.5 w-3.5 text-[#ec4899]" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                <span className="font-mono text-2xl font-bold text-[#f5f5f5]">
                  {formatDuration(aggregated.totalStudyTimeSec)}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    settings.recordChronometre ? 'text-emerald-400' : 'text-[#737373]'
                  }`}
                >
                  {settings.recordChronometre ? 'Collecte active' : 'Désactivé'}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#a8a8a8] tabular-nums">
                Cadence :{' '}
                {aggregated.avgQuestionPaceSec > 0
                  ? `${aggregated.avgQuestionPaceSec} s/Q`
                  : '—'}{' '}
                (cible 72 s/Q)
              </p>
            </div>
          </div>
        ),
      },
      {
        id: 'donut-statut',
        stepTitle: 'Répartition par Statut de révision',
        eyebrow: 'RÉPARTITION STATISTIQUE · GRAPHIQUE EN ANNEAU',
        title: 'Répartition par Statut de révision',
        nature:
          'Diagramme en anneau (Recharts Donut Chart) ventilant toutes les actions enregistrées selon trois catégories exclusives : Bonnes réponses, À revoir et Fiches Cours vues.',
        explains:
          'Il mesure l’équilibre global entre réussite QCM, erreurs à retravailler et lecture théorique du manuel.',
        findings: [
          `Volume total enregistré : ${totalActivities} activité(s) · Taux de réussite global : ${globalSuccessRate} %.`,
          `Bonnes réponses : ${totalCorrectCombined} (${correctSharePct} % du volume total).`,
          `À revoir (mauvaises) : ${totalWrongCombined} (${wrongSharePct} % du volume total).`,
          `Fiches Cours vues : ${aggregated.uniqueCoursCount} (${coursSharePct} % du volume total).`,
        ],
        valueGuides: [
          {
            dotColor: '#10b981',
            labelColorClass: 'text-emerald-400',
            title: 'Secteur « Bonnes réponses » (Vert)',
            description:
              'Regroupe les questions validées en QCM unitaire et en Examen Blanc. Plus ce secteur domine l’anneau, plus la maîtrise de l’épreuve est solide.',
          },
          {
            dotColor: '#ef4444',
            labelColorClass: 'text-rose-400',
            title: 'Secteur « À revoir » (Rouge)',
            description:
              'Comptabilise les réponses erronées. Cliquer sur ce secteur dans le Dashboard isole immédiatement les chapitres concernés pour révision ciblée.',
          },
          {
            dotColor: '#3b82f6',
            labelColorClass: isDark ? 'text-sky-400' : 'text-sky-700',
            title: 'Secteur « Fiches Cours vues » (Bleu)',
            description:
              'Mesure l’ancrage théorique. Un secteur bleu très large sans part verte associée signale qu’il faut passer aux QCM pour valider les acquis.',
          },
        ],
        renderPreview: () => (
          <div className="rounded-xl border border-[#2c2c2c] bg-[#141414] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#f5f5f5]">
                  Répartition par Statut de révision (Recharts)
                </p>
                <p className="text-[11px] text-[#a8a8a8]">
                  Activités enregistrées dans la session CIA
                </p>
              </div>
              <span className="text-xs font-semibold text-[#a8a8a8] tabular-nums">
                Réussite moy. :{' '}
                <strong className="text-[#f5f5f5]">{globalSuccessRate} %</strong>
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-[190px_minmax(0,1fr)]">
              <div className="relative h-44 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={74}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {donutData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<DashboardChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-xl font-bold text-[#f5f5f5] tabular-nums">
                    {totalActivities}
                  </span>
                  <span className="text-[10px] text-[#a8a8a8]">Activités</span>
                </div>
              </div>

              <div className="space-y-2">
                {donutData.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 font-semibold text-[#e5e5e5]">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.name}</span>
                    </span>
                    <span className="font-mono font-bold text-[#f5f5f5] tabular-nums">
                      {item.value} ({item.pct}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'd3-matrice',
        stepTitle: 'Matrice Section × Statut (D3.js)',
        eyebrow: 'ANALYSE CROISÉE · CARTE THERMIQUE D3.JS',
        title: 'Matrice Section × Statut & Activité',
        nature:
          'Tableau thermique généré avec des échelles chromatiques D3.js croisant les 4 sections de la Partie 1 (Sections A à D) avec le volume de cours, bonnes réponses et points à revoir.',
        explains:
          'Il révèle instantanément dans quelle section du programme officiel se concentrent vos acquis et vos erreurs récurrentes.',
        findings: [
          `Section la plus sollicitée : ${topSectionByQuestions?.section ?? 'Section A'} (${topSectionByQuestions?.answered ?? 0} questions répondues sur ${topSectionByQuestions?.totalTarget ?? 44}).`,
          `Section concentrant le plus d’erreurs : ${weakestSection?.wrong > 0 ? `${weakestSection.section} (${weakestSection.wrong} à revoir)` : 'Aucune erreur enregistrée pour le moment'}.`,
          `Couverture globale Examen Blanc Partie 1 : ${totalQuestionsDone} question(s) traitée(s) face au référentiel de 125 Q (A : 44 · B : 24 · C : 38 · D : 19).`,
        ],
        valueGuides: [
          {
            dotColor: '#10b981',
            labelColorClass: 'text-emerald-400',
            title: 'Saturation verte élevée (Bonnes rép.)',
            description:
              'L’échelle D3.js fonce proportionnellement au maximum observé. Un vert dense indique un domaine solide prêt pour l’examen.',
          },
          {
            dotColor: '#ef4444',
            labelColorClass: 'text-rose-400',
            title: 'Saturation rouge dense (À revoir)',
            description:
              'Pointe un foyer d’erreurs (ex. Section A Fondements ou Section C Fraude). Cliquer sur la cellule filtre tout le Dashboard sur cette section.',
          },
          {
            dotColor: '#3b82f6',
            labelColorClass: isDark ? 'text-sky-400' : 'text-sky-700',
            title: 'Colonne Cours & Ratio Cible / Réel',
            description:
              'Permet de comparer l’effort de lecture (bleu) avec le taux de couverture réel (ex. 12/44 en Section A, 0/38 en Section C).',
          },
        ],
        renderPreview: () => (
          <div className="rounded-xl border border-[#2c2c2c] bg-[#141414] p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#f5f5f5]">
                  Matrice Section × Statut &amp; Activité (D3.js)
                </p>
                <p className="text-[11px] text-[#a8a8a8]">
                  Échelle chromatique D3.js indexée sur l’intensité par section
                </p>
              </div>
              <span className="font-mono text-[11px] font-semibold text-[#ec4899] tabular-nums">
                Partie 1 · 125 Q
              </span>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-separate border-spacing-1.5 text-xs">
                <thead>
                  <tr className="text-[11px] text-[#a8a8a8]">
                    <th className="py-1 text-left font-semibold">Section</th>
                    <th className="py-1 text-center font-semibold">Cours</th>
                    <th className="py-1 text-center font-semibold">Bonnes rép.</th>
                    <th className="py-1 text-center font-semibold">À revoir</th>
                    <th className="py-1 text-right font-semibold">Cible / Réel</th>
                  </tr>
                </thead>
                <tbody>
                  {sectionChartRows.map((row) => {
                    const coursBg =
                      row.coursCount > 0
                        ? d3ColorScaleCours(row.coursCount)
                        : isDark
                          ? '#1e293b'
                          : '#e2e8f0';
                    const okBg =
                      row.correct > 0
                        ? d3ColorScaleCorrect(row.correct)
                        : isDark
                          ? '#1e293b'
                          : '#e2e8f0';
                    const koBg =
                      row.wrong > 0
                        ? d3ColorScaleWrong(row.wrong)
                        : isDark
                          ? '#1e293b'
                          : '#e2e8f0';

                    return (
                      <tr key={row.section}>
                        <td className="pr-2 font-semibold text-[#f5f5f5] whitespace-nowrap">
                          {row.section}
                        </td>
                        <td className="p-0">
                          <div
                            style={{ backgroundColor: coursBg }}
                            className={`rounded-md py-1.5 text-center font-mono text-xs font-bold tabular-nums ${
                              row.coursCount > 0 ? 'text-white' : 'text-[#737373]'
                            }`}
                          >
                            {row.coursCount}
                          </div>
                        </td>
                        <td className="p-0">
                          <div
                            style={{ backgroundColor: okBg }}
                            className={`rounded-md py-1.5 text-center font-mono text-xs font-bold tabular-nums ${
                              row.correct > 0 ? 'text-white' : 'text-[#737373]'
                            }`}
                          >
                            {row.correct}
                          </div>
                        </td>
                        <td className="p-0">
                          <div
                            style={{ backgroundColor: koBg }}
                            className={`rounded-md py-1.5 text-center font-mono text-xs font-bold tabular-nums ${
                              row.wrong > 0 ? 'text-white' : 'text-[#737373]'
                            }`}
                          >
                            {row.wrong}
                          </div>
                        </td>
                        <td className="pl-2 text-right font-mono text-xs font-bold text-[#f5f5f5] tabular-nums">
                          {row.answered}/{row.totalTarget}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ),
      },
      {
        id: 'recharts-sections',
        stepTitle: 'Volume & Résultats par Section CIA',
        eyebrow: 'COMPARAISON VECTORIELLE · BARRES GROUPÉES RECHARTS',
        title: 'Volume & Résultats par Section CIA',
        nature:
          'Histogramme à barres groupées (Recharts BarChart) comparant sur les 4 sections A, B, C et D les cours consultés, les bonnes réponses et les erreurs à revoir.',
        explains:
          'Il met en évidence les déséquilibres entre les 4 sections du programme de la Partie 1, dont les poids respectifs à l’examen sont très inégaux.',
        findings: [
          ...sectionChartRows.map(
            (s) =>
              `${s.section} (${s.totalTarget} Q cibles) : ${s.coursCount} cours · ${s.correct} bonnes / ${s.answered} Q (${s.rate} % réussite).`
          ),
        ],
        valueGuides: [
          {
            dotColor: '#10b981',
            labelColorClass: 'text-emerald-400',
            title: 'Barre verte dominante sur la barre rouge',
            description:
              'Ratio net favorable (> 3 bonnes réponses pour 1 erreur). Indique que les principes normatifs de la section sont maîtrisés.',
          },
          {
            dotColor: '#3b82f6',
            labelColorClass: isDark ? 'text-sky-400' : 'text-sky-700',
            title: 'Pic bleu isolé (Cours sans QCM)',
            description:
              'Vous avez lu les fiches théoriques de la section mais n’avez pas encore testé vos réflexes sur les QCM associés.',
          },
          {
            dotColor: '#f59e0b',
            labelColorClass: isDark ? 'text-amber-400' : 'text-amber-700',
            title: 'Priorité pondérale (Sections A et C = 65 %)',
            description:
              'Dans la Partie 1, la Section A (44 Q) et la Section C (38 Q) concentrent 82 questions sur 125. Un déficit sur ces deux barres pèse fortement sur la note finale.',
          },
        ],
        renderPreview: () => (
          <div className="rounded-xl border border-[#2c2c2c] bg-[#141414] p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#f5f5f5]">
                  Volume &amp; Résultats par Section CIA (Recharts)
                </p>
                <p className="text-[11px] text-[#a8a8a8]">
                  Comparatif Cours, Bonnes réponses et À revoir
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-[#a8a8a8] tabular-nums">
                {totalCorrectCombined}/{totalQuestionsDone} Q
              </span>
            </div>

            <div className="mt-3 h-56 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sectionChartRows}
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
                  <Bar dataKey="coursCount" name="Cours vus" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="correct" name="Bonnes rép." fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="wrong" name="À revoir" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ),
      },
      {
        id: 'd3-chrono',
        stepTitle: 'Chronomètre & Temps de révision (D3.js)',
        eyebrow: 'PILOTAGE TEMPOREL · ANALYSE D3.JS & CADENCE',
        title: 'Chronomètre & Temps de révision',
        nature:
          'Graphique à barres D3.js combinant les durées mesurées par le chronomètre (sessions d’Examen Blanc, chronomètre libre ou sections) avec la ligne seuil de 72 s / question.',
        explains:
          'Il contrôle votre gestion du temps réel, facteur décisif lors des épreuves CIA (125 questions en 2 h 30 pour la Partie 1, soit 1 min 12 s par question).',
        findings: [
          `Capteur Chronomètre Toolbox CIA : ${settings.recordChronometre ? 'ACTIF (collecte des durées activée)' : 'DÉSACTIVÉ (aucun temps incrémenté)'}.`,
          `Temps cumulé total : ${formatDuration(aggregated.totalStudyTimeSec)} (Cours : ${formatDuration(aggregated.coursTotalTimeSec)} · QCM : ${formatDuration(aggregated.qcmTotalTimeSec)} · Examen Blanc : ${formatDuration(aggregated.examTotalTimeSec)} · Libre : ${formatDuration(aggregated.chronoLibreTimeSec)}).`,
          `Cadence moyenne observée : ${aggregated.avgQuestionPaceSec > 0 ? `${aggregated.avgQuestionPaceSec} s/Q (écart ${paceDeltaSec >= 0 ? `+${paceDeltaSec}` : paceDeltaSec} s vs cible 72 s/Q)` : 'Aucune question chronométrée enregistrée pour le moment'}.`,
        ],
        valueGuides: [
          {
            dotColor: '#10b981',
            labelColorClass: 'text-emerald-400',
            title: 'Barre verte / bleue & Cadence ≤ 72 s/Q',
            description:
              'Rythme rapide couplé à un bon taux de réussite (l’échelle de couleur D3 passe du rouge 0 % au bleu 50 % puis au vert 100 %).',
          },
          {
            dotColor: '#f59e0b',
            labelColorClass: isDark ? 'text-amber-400' : 'text-amber-700',
            title: 'Ligne pointillée « Cible 72s / Q »',
            description:
              'Matérialise le budget temps officiel par question. Tout dépassement prolongé réduit la marge de relecture des questions marquées.',
          },
          {
            dotColor: '#ef4444',
            labelColorClass: 'text-rose-400',
            title: 'Barre rouge ou Valeur 0s',
            description:
              'Une barre rouge signale un score faible (< 50 %) sur la session ; une valeur à 0s indique que le chronomètre n’était pas activé ou lancé.',
          },
        ],
        renderPreview: () => (
          <div className="rounded-xl border border-[#2c2c2c] bg-[#141414] p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#f5f5f5]">
                  Chronomètre &amp; Temps de révision (D3.js)
                </p>
                <p className="text-[11px] text-[#a8a8a8]">
                  Échelle D3 colorée par réussite · ligne cible 72 s/question
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-[#ec4899] tabular-nums">
                {formatDuration(aggregated.totalStudyTimeSec)}
              </span>
            </div>

            <div className="mt-3">
              <D3ChronoCadenceChart
                data={d3ChronoData}
                isDark={isDark}
                accentColor={accentColor}
              />
            </div>
          </div>
        ),
      },
      {
        id: 'chapitres-portefeuille',
        stepTitle: 'Avancement par Section & Portefeuille Chapitres',
        eyebrow: 'SUIVI GRANULAIRE · TABLEAUX PAR CHAPITRE',
        title: 'Avancement & Portefeuille des chapitres',
        nature:
          'Tableaux détaillés consolidant, pour chaque section et chapitre officiel, le nombre de consultations de cours, le score QCM/Examen, le temps passé et un badge de statut.',
        explains:
          'Ils permettent d’identifier précisément quel chapitre précis (ex. Norme 6.1, Charte d’audit, Triangle de la fraude) tire votre moyenne vers le haut ou vers le bas.',
        findings: [
          `Chapitres suivis dans le portefeuille : ${chapterRows.length} chapitre(s) enregistré(s).`,
          `Chapitres validés (taux ≥ 70 %) : ${validatedChapters} · Chapitres à consolider (< 70 %) : ${fragileChapters}.`,
          `Chapitres en lecture seule (cours sans QCM) : ${coursOnlyChapters}.`,
        ],
        valueGuides: [
          {
            dotColor: '#10b981',
            labelColorClass: 'text-emerald-400',
            title: 'Badge vert (≥ 70 %) · Chapitre validé',
            description:
              'Le taux combiné (QCM + Examen Blanc) atteint au moins 70 %. Ce chapitre est considéré comme acquis pour l’entraînement.',
          },
          {
            dotColor: '#f43f5e',
            labelColorClass: 'text-rose-400',
            title: 'Badge rouge (< 70 %) · Priorité de révision',
            description:
              'Le taux de bonnes réponses est inférieur à 70 %. Recommandation : relire la fiche correspondante puis refaire les QCM du chapitre.',
          },
          {
            dotColor: '#3b82f6',
            labelColorClass: isDark ? 'text-sky-400' : 'text-sky-700',
            title: 'Badge bleu (« X cours ») · Lecture non évaluée',
            description:
              'Aucune question n’a encore été enregistrée sur ce chapitre malgré la consultation du cours.',
          },
        ],
        renderPreview: () => (
          <div className="space-y-3 rounded-xl border border-[#2c2c2c] bg-[#141414] p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-[#f5f5f5]">
                Avancement par Section &amp; Portefeuille ({chapterRows.length})
              </p>
              <span className="font-mono text-[11px] text-[#a8a8a8] tabular-nums">
                {validatedChapters} validé(s) · {fragileChapters} à revoir
              </span>
            </div>

            <div className="overflow-x-auto rounded-lg border border-[#2c2c2c]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#2c2c2c] bg-[#1e1e1e] text-[11px] text-[#a8a8a8]">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Section / Chapitre</th>
                    <th className="px-2 py-2 text-right font-semibold">QCM</th>
                    <th className="px-2 py-2 text-right font-semibold">Temps</th>
                    <th className="px-3 py-2 text-right font-semibold">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2c2c2c]">
                  {chapterRows.length > 0
                    ? chapterRows.slice(0, 5).map((row) => (
                        <tr key={row.key}>
                          <td className="px-3 py-2">
                            <p className="font-semibold text-[#f5f5f5]">{row.chapitre}</p>
                            <p className="text-[10.5px] text-[#a8a8a8]">
                              {row.partie} · {row.section}
                            </p>
                          </td>
                          <td className="px-2 py-2 text-right font-mono tabular-nums text-[#d4d4d4]">
                            {row.combinedCorrect}/{row.combinedAnswered}
                          </td>
                          <td className="px-2 py-2 text-right font-mono tabular-nums text-[#a8a8a8]">
                            {formatDuration(row.totalTimeSec)}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <span
                              className={`inline-flex rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                                row.combinedAnswered === 0
                                  ? 'border-sky-500/40 bg-sky-950/50 text-sky-300'
                                  : row.combinedCorrectRate >= 70
                                    ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
                                    : 'border-rose-500/40 bg-rose-950/50 text-rose-300'
                              }`}
                            >
                              {row.combinedAnswered === 0
                                ? `${row.coursCount} cours`
                                : `${row.combinedCorrectRate} %`}
                            </span>
                          </td>
                        </tr>
                      ))
                    : sectionChartRows.map((sec) => (
                        <tr key={sec.section}>
                          <td className="px-3 py-2">
                            <p className="font-semibold text-[#f5f5f5]">{sec.section}</p>
                            <p className="truncate text-[10.5px] text-[#a8a8a8] max-w-[210px]">
                              {sec.title}
                            </p>
                          </td>
                          <td className="px-2 py-2 text-right font-mono tabular-nums text-[#d4d4d4]">
                            0/{sec.totalTarget}
                          </td>
                          <td className="px-2 py-2 text-right font-mono tabular-nums text-[#a8a8a8]">
                            00m 00s
                          </td>
                          <td className="px-3 py-2 text-right">
                            <span className="inline-flex rounded border border-[#2c2c2c] bg-[#1e1e1e] px-1.5 py-0.5 font-mono text-[10px] text-[#a8a8a8]">
                              En attente
                            </span>
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      },
      {
        id: 'programme-toolbox',
        stepTitle: 'Programme officiel Parties 1–3 & Toolbox CIA',
        eyebrow: 'STRUCTURE EXAMEN & TÉLÉMÉTRIE · TOOLBOX CIA',
        title: 'Programme officiel & Capteurs actifs',
        nature:
          'Vue structurelle reliant les trois Parties officielles du CIA (125 Q / 2 h 30, 100 Q / 2 h 00, 100 Q / 2 h 00), l’estimation du score sur l’échelle IIA (250–750) et les 4 interrupteurs Toolbox CIA.',
        explains:
          'Elle garantit la transparence de la collecte des métriques et permet de situer votre taux de réussite sur le barème de certification officiel.',
        findings: [
          `Capteurs Toolbox CIA actifs : ${activeSwitchesCount} / 4 (Cours : ${settings.recordCours ? 'ON' : 'OFF'} · QCM : ${settings.recordQcm ? 'ON' : 'OFF'} · Examen Blanc : ${settings.recordExamenBlanc ? 'ON' : 'OFF'} · Chronomètre : ${settings.recordChronometre ? 'ON' : 'OFF'}).`,
          `Score CIA estimé actuel (échelle 250–750) : ${totalQuestionsDone > 0 ? `${estimatedCiaScore} / 750` : 'En attente de première réponse'} (seuil de passage officiel : 600 / 750).`,
          `Volume officiel cumulé des 3 parties : 325 questions pour 6 h 30 d’épreuve totale.`,
        ],
        valueGuides: [
          {
            dotColor: '#10b981',
            labelColorClass: 'text-emerald-400',
            title: 'Capteur actif (ON) & Score ≥ 600 / 750',
            description:
              'La télémétrie alimente le Dashboard en continu. Un score simulé ≥ 600/750 (~75–80 % de bonnes réponses) place votre préparation au niveau requis le jour J.',
          },
          {
            dotColor: '#f59e0b',
            labelColorClass: isDark ? 'text-amber-400' : 'text-amber-700',
            title: 'Score estimé entre 500 et 599 / 750',
            description:
              'Zone proche de la réussite : quelques dizaines de questions sur les sections pondérées (A et C) suffisent souvent à franchir le seuil.',
          },
          {
            dotColor: '#94a3b8',
            labelColorClass: 'text-[#d4d4d4]',
            title: 'Capteur désactivé (OFF)',
            description:
              'Lorsque vous coupez un interrupteur (Cours, QCM, Examen Blanc ou Chronomètre), aucune donnée correspondante n’est ajoutée dans les graphes ou exports.',
          },
        ],
        renderPreview: () => (
          <div className="space-y-3 rounded-xl border border-[#2c2c2c] bg-[#141414] p-4">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {CIA_EXAM_PARTIE_SPECS.map((spec) => (
                <div
                  key={spec.id}
                  className="rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] p-3 text-xs"
                >
                  <div className="flex items-center justify-between font-bold text-[#ec4899]">
                    <span>{spec.code}</span>
                    <span className="font-mono text-[11px] tabular-nums">
                      {spec.nombreQuestions} Q
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-[#f5f5f5]">{spec.themePrincipal}</p>
                  <p className="mt-0.5 font-mono text-[10.5px] text-[#a8a8a8] tabular-nums">
                    {spec.dureeLabel} · {spec.tempsMoyenQuestionLabel}/Q
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              {(
                [
                  { label: 'Session Cours', active: settings.recordCours },
                  { label: 'Session QCM', active: settings.recordQcm },
                  { label: 'Examen Blanc', active: settings.recordExamenBlanc },
                  { label: 'Chronomètre', active: settings.recordChronometre },
                ] as const
              ).map((sw) => (
                <div
                  key={sw.label}
                  className="flex items-center justify-between rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-2"
                >
                  <span className="font-medium text-[#e5e5e5]">{sw.label}</span>
                  <span
                    className={`font-mono text-[10px] font-bold ${
                      sw.active ? 'text-emerald-400' : 'text-[#737373]'
                    }`}
                  >
                    {sw.active ? 'ACTIF' : 'OFF'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ),
      },
    ];
  }, [
    aggregated,
    settings,
    sectionChartRows,
    chapterRows,
    donutData,
    d3ChronoData,
    d3ColorScaleCours,
    d3ColorScaleCorrect,
    d3ColorScaleWrong,
    totalQuestionsDone,
    totalCorrectCombined,
    totalWrongCombined,
    globalSuccessRate,
    accentColor,
  ]);

  const safeStep = Math.max(0, Math.min(slides.length - 1, stepIdx));
  const currentSlide = slides[safeStep];

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (menuOpen) {
          setMenuOpen(false);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight' && safeStep < slides.length - 1) {
        e.preventDefault();
        setStepIdx(safeStep + 1);
      } else if (e.key === 'ArrowLeft' && safeStep > 0) {
        e.preventDefault();
        setStepIdx(safeStep - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, safeStep, slides.length, menuOpen, onClose]);

  if (!isOpen || !currentSlide) return null;

  const effectiveFullscreen = isFullscreen || localFullscreen;

  return (
    <div
      ref={hostRef}
      role="dialog"
      aria-modal="true"
      aria-label="Statistique descriptive — Dashboard Pilotage CIA"
      className={`fixed inset-0 z-50 flex flex-col bg-[#141414] text-[#f5f5f5] overflow-hidden ${
        !isDark ? 'theme-light-overlay' : ''
      }`}
    >
      {/* Top Header (modeled on STAT_1..STAT_8) */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#2c2c2c] bg-[#141414] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#2c2c2c] bg-[#262626] font-mono text-xs font-bold text-[#f5f5f5]">
            SD
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-[#f5f5f5] sm:text-base">
              Statistique descriptive · Dashboard Pilotage CIA
            </h2>
            <p className="truncate text-[11px] text-[#a8a8a8]">
              Compréhension guidée des indicateurs, graphes, matrices, valeurs possibles et seuils CIA
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Sliding Menu Selector for quick access to any component */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5 text-[#ec4899]" />
              <span>Menu composants ({safeStep + 1}/{slides.length})</span>
              <ChevronDown
                className={`h-3.5 w-3.5 opacity-70 transition-transform ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full z-40 mt-1.5 w-80 overflow-hidden rounded-xl border border-[#2c2c2c] bg-[#1e1e1e] p-1.5 shadow-2xl">
                <p className="px-2.5 py-1.5 text-[10px] font-bold tracking-wider text-[#a8a8a8] uppercase">
                  Composants du Dashboard CIA
                </p>
                <div className="space-y-0.5">
                  {slides.map((s, idx) => {
                    const active = idx === safeStep;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setStepIdx(idx);
                          setMenuOpen(false);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#ec4899]/15 font-bold text-[#ec4899]'
                            : 'text-[#d4d4d4] hover:bg-[#262626] hover:text-white'
                        }`}
                      >
                        <span className="font-mono text-[10px] opacity-75 tabular-nums">
                          #{idx + 1}
                        </span>
                        <span className="truncate">{s.stepTitle}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setLocalFullscreen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] cursor-pointer"
          >
            {effectiveFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5 text-[#ec4899]" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5 text-[#ec4899]" />
            )}
            <span>{effectiveFullscreen ? 'Réduire' : 'Plein écran'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Fermer</span>
          </button>
        </div>
      </header>

      {/* Segmented Carousel Progress Strip */}
      <div className="shrink-0 px-4 pt-3 pb-2 sm:px-8">
        <div
          className={`mx-auto grid gap-1.5 ${
            effectiveFullscreen ? 'max-w-none' : 'max-w-5xl'
          }`}
          style={{ gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` }}
        >
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStepIdx(idx)}
              title={`Étape ${idx + 1} : ${s.stepTitle}`}
              aria-label={`Aller à l'étape ${idx + 1} : ${s.stepTitle}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === safeStep
                  ? 'bg-[#e5e5e5] shadow-[0_0_8px_rgba(255,255,255,0.45)]'
                  : idx < safeStep
                    ? 'bg-[#a8a8a8]/70'
                    : 'bg-[#2c2c2c] hover:bg-[#3a3a3a]'
              }`}
            />
          ))}
        </div>
        <p className="mt-2 text-center font-mono text-xs text-[#a8a8a8] tabular-nums">
          Étape {safeStep + 1} sur {slides.length} · {currentSlide.stepTitle}
        </p>
      </div>

      {/* Main Split Card Stage with Left/Right Carousel Buttons */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-2 sm:px-14">
        <button
          type="button"
          disabled={safeStep === 0}
          onClick={() => setStepIdx(Math.max(0, safeStep - 1))}
          aria-label="Composant précédent"
          className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5] transition-colors hover:border-[#ec4899] disabled:opacity-30 sm:inline-flex cursor-pointer mr-3"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div
          className={`flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-[#2c2c2c] bg-[#1e1e1e] shadow-2xl lg:grid lg:grid-cols-[1.1fr_0.9fr] ${
            effectiveFullscreen ? 'max-w-none' : 'max-w-[1340px]'
          }`}
        >
          {/* Left Pane: Real Component Preview with Live Data */}
          <div className="flex min-h-0 flex-col border-b border-[#2c2c2c] bg-[#141414]/60 p-4 sm:p-5 lg:border-r lg:border-b-0 overflow-y-auto">
            <div className="mb-3 flex items-center justify-between gap-2 text-[11px] font-mono tracking-wider text-[#a8a8a8] uppercase">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#ec4899]" />
                <span>COMPOSANT RÉEL · DONNÉES ACTUELLES DU DASHBOARD</span>
              </span>
              <span className="tabular-nums">
                #{safeStep + 1}/{slides.length}
              </span>
            </div>

            <div className="my-auto">{currentSlide.renderPreview()}</div>
          </div>

          {/* Right Pane: Scrollable Explanation, Live Findings & Value Interpretations */}
          <div
            ref={rightScrollRef}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 space-y-4 sm:p-6"
          >
            <div>
              <p className="font-mono text-[11px] font-bold tracking-wider text-[#ec4899] uppercase">
                {currentSlide.eyebrow}
              </p>
              <h3 className="mt-1 text-xl font-bold tracking-tight text-[#f5f5f5] sm:text-2xl">
                {currentSlide.title}
              </h3>
            </div>

            {/* Nature & Ce qu'il explique */}
            <div className="space-y-3 rounded-xl border border-[#2c2c2c] bg-[#141414]/60 p-4 text-xs leading-relaxed text-[#d4d4d4]">
              <div>
                <p>
                  <strong className="text-[#f5f5f5]">Nature du composant :</strong>{' '}
                  {currentSlide.nature}
                </p>
              </div>
              <div className="border-t border-[#2c2c2c] pt-3">
                <p>
                  <strong className="text-[#f5f5f5]">Ce qu’il explique :</strong>{' '}
                  {currentSlide.explains}
                </p>
              </div>
            </div>

            {/* Live Findings */}
            <div className="rounded-xl border border-[#2c2c2c] bg-[#141414]/60 p-4">
              <p className="font-mono text-[11px] font-bold tracking-wider text-[#a8a8a8] uppercase">
                CONSTATS SUR VOS DONNÉES ACTUELLES
              </p>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#d4d4d4]">
                {currentSlide.findings.map((finding) => (
                  <li key={finding} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a8a8a8]" />
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Possible Values & Interpretation */}
            <div className="space-y-2.5">
              <p className="font-mono text-[11px] font-bold tracking-wider text-[#a8a8a8] uppercase">
                COMMENT INTERPRÉTER LES VALEURS (+ / − / ÉTATS / SEUILS)
              </p>
              <div className="space-y-2.5">
                {currentSlide.valueGuides.map((guide) => (
                  <div
                    key={guide.title}
                    className="rounded-xl border border-[#2c2c2c] bg-[#141414]/60 p-3.5"
                  >
                    <p
                      className={`flex items-center gap-2 text-xs font-bold ${guide.labelColorClass}`}
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: guide.dotColor }}
                      />
                      <span>{guide.title}</span>
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#d4d4d4]">
                      {guide.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={safeStep >= slides.length - 1}
          onClick={() => setStepIdx(Math.min(slides.length - 1, safeStep + 1))}
          aria-label="Composant suivant"
          className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5] transition-colors hover:border-[#ec4899] disabled:opacity-30 sm:inline-flex cursor-pointer ml-3"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Bottom Footer Bar */}
      <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-[#2c2c2c] bg-[#141414] px-4 py-3 sm:px-6">
        <button
          type="button"
          disabled={safeStep === 0}
          onClick={() => setStepIdx(Math.max(0, safeStep - 1))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] disabled:opacity-35 cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Précédent</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLocalFullscreen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] cursor-pointer"
          >
            {effectiveFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5 text-[#ec4899]" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5 text-[#ec4899]" />
            )}
            <span>{effectiveFullscreen ? 'Réduire' : 'Plein écran'}</span>
          </button>

          <button
            type="button"
            disabled={safeStep >= slides.length - 1}
            onClick={() => setStepIdx(Math.min(slides.length - 1, safeStep + 1))}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#ec4899] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#db2777] disabled:opacity-35 cursor-pointer"
          >
            <span>Suivant</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </footer>
    </div>
  );
}
