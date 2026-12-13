import { useEffect } from 'react';
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';

export type DashboardCiaWidgetKey =
  | 'kpiBandeau'
  | 'filterBar'
  | 'donutStatut'
  | 'matrixSection'
  | 'barSections'
  | 'chronoCadence'
  | 'tableSectionProgress'
  | 'tableChapterPortfolio';

export type DashboardCiaVisibleWidgets = Record<DashboardCiaWidgetKey, boolean>;

export const DEFAULT_DASHBOARD_CIA_WIDGETS: DashboardCiaVisibleWidgets = {
  kpiBandeau: true,
  filterBar: true,
  donutStatut: true,
  matrixSection: true,
  barSections: true,
  chronoCadence: true,
  tableSectionProgress: true,
  tableChapterPortfolio: true,
};

export interface DashboardCiaWidgetDescriptor {
  key: DashboardCiaWidgetKey;
  title: string;
  placement: string;
  description: string;
}

export const DASHBOARD_CIA_WIDGET_LIST: DashboardCiaWidgetDescriptor[] = [
  {
    key: 'kpiBandeau',
    title: 'Bandeau KPI synthétique (4 cartes)',
    placement: 'En-tête',
    description:
      'Fiches cours & temps, performance QCM/Éval., examens blancs et chronomètre & cadence.',
  },
  {
    key: 'filterBar',
    title: 'Barre de filtrage Section & actions',
    placement: 'Contrôles',
    description:
      'Filtres rapides par section (A–D), onglets de vues, Statistique descriptive et exports CSV/JSON.',
  },
  {
    key: 'donutStatut',
    title: 'Répartition par Statut de révision',
    placement: 'Ligne 1',
    description:
      'Graphique en anneau Recharts interactif (Bonnes réponses, À revoir, Fiches Cours vues).',
  },
  {
    key: 'matrixSection',
    title: 'Matrice Section × Statut & Activité',
    placement: 'Ligne 1',
    description:
      'Carte thermique D3.js filtrant les chapitres et sessions par section et statut.',
  },
  {
    key: 'barSections',
    title: 'Volume & Résultats par Section CIA',
    placement: 'Ligne 2',
    description:
      'Histogramme groupé Recharts comparant cours vus, bonnes réponses et points à revoir.',
  },
  {
    key: 'chronoCadence',
    title: 'Chronomètre & Temps de révision',
    placement: 'Ligne 2',
    description:
      'Graphique D3.js des durées collectées et comparaison à la cadence cible (72 s/question).',
  },
  {
    key: 'tableSectionProgress',
    title: 'Avancement par Section CIA (Partie 1)',
    placement: 'Ligne 3',
    description:
      'Tableau de synthèse des cours, taux de réussite, temps cumulé et points à revoir par section.',
  },
  {
    key: 'tableChapterPortfolio',
    title: 'Portefeuille des chapitres & sessions',
    placement: 'Ligne 3',
    description:
      'Liste détaillée des chapitres révisés avec scores QCM/Examen, temps et badge de statut.',
  },
];

interface DashboardCiaSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  visibleWidgets: DashboardCiaVisibleWidgets;
  onToggleWidget: (key: DashboardCiaWidgetKey) => void;
  onCheckAll: () => void;
  onUncheckAll: () => void;
  onResetDefaults: () => void;
}

export function DashboardCiaSettingsModal({
  isOpen,
  onClose,
  visibleWidgets,
  onToggleWidget,
  onCheckAll,
  onUncheckAll,
  onResetDefaults,
}: DashboardCiaSettingsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalCount = DASHBOARD_CIA_WIDGET_LIST.length;
  const activeCount = DASHBOARD_CIA_WIDGET_LIST.filter(
    (item) => visibleWidgets[item.key]
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Paramètres — Dashboard Pilotage CIA"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-[#8B0000]">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                Paramètres · Dashboard Pilotage CIA
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                Cochez ou décochez les composants à afficher dans ce tableau de bord ·{' '}
                <strong className="text-slate-900">
                  {activeCount}/{totalCount}
                </strong>{' '}
                actif(s)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les paramètres"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Auto-save notice + quick bulk controls */}
        <div className="space-y-2.5 border-b border-slate-100 px-6 py-3">
          <p className="text-[11px] text-slate-500">
            Les préférences sont enregistrées automatiquement.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={activeCount === totalCount}
              onClick={onCheckAll}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] disabled:opacity-40 cursor-pointer disabled:cursor-default"
            >
              Tout cocher
            </button>
            <button
              type="button"
              disabled={activeCount === 0}
              onClick={onUncheckAll}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] disabled:opacity-40 cursor-pointer disabled:cursor-default"
            >
              Tout décocher
            </button>
            <button
              type="button"
              onClick={onResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Par défaut</span>
            </button>
          </div>
        </div>

        {/* Scrollable Widget Checklist */}
        <div className="max-h-[54vh] space-y-2.5 overflow-y-auto px-6 py-4">
          {DASHBOARD_CIA_WIDGET_LIST.map((item) => {
            const checked = visibleWidgets[item.key];
            return (
              <label
                key={item.key}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  checked
                    ? 'border-slate-200 bg-slate-50/70 hover:border-[#8B0000]/40'
                    : 'border-slate-200 bg-white opacity-75 hover:opacity-100'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleWidget(item.key)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#8B0000] cursor-pointer"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-bold text-slate-900">{item.title}</span>
                    <span className="text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-medium text-slate-500">{item.placement}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    {item.description}
                  </p>
                </div>
              </label>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-200 bg-slate-50/60 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#8B0000] px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#700000] cursor-pointer"
          >
            Terminer
          </button>
        </div>
      </div>
    </div>
  );
}
