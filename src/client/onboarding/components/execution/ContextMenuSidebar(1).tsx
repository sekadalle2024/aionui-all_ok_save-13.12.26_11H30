import React, { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Columns,
  CopyPlus,
  Download,
  Edit3,
  FileSpreadsheet,
  FileText,
  Layers,
  MousePointerClick,
  PanelLeftClose,
  Plus,
  Rows,
  ShieldAlert,
  Sparkles,
  Table2,
  Trash2,
} from 'lucide-react';

export type ContextMenuSidebarTab = 'base' | 'templates';

export interface ContextMenuActionItem {
  id: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  danger?: boolean;
}

export interface ContextMenuCategoryGroup {
  id: string;
  title: string;
  items: ContextMenuActionItem[];
}

export const BASE_CONTEXT_GROUPS: ContextMenuCategoryGroup[] = [
  {
    id: 'selection',
    title: 'Édition & Sélection',
    items: [
      {
        id: 'select_row',
        label: 'Sélectionner ligne',
        hint: 'Ligne active',
        icon: <Rows className="h-3.5 w-3.5 text-sky-500 shrink-0" />,
      },
      {
        id: 'select_column',
        label: 'Sélectionner colonne',
        hint: 'Colonne active',
        icon: <Columns className="h-3.5 w-3.5 text-indigo-500 shrink-0" />,
      },
      {
        id: 'update_cell',
        label: 'Modifier cellule',
        hint: 'Cellule [L, C]',
        icon: <Edit3 className="h-3.5 w-3.5 text-amber-500 shrink-0" />,
      },
    ],
  },
  {
    id: 'rows',
    title: 'Lignes (CRUD)',
    items: [
      {
        id: 'insert_row',
        label: 'Insérer ligne',
        hint: 'POST',
        icon: <Plus className="h-3.5 w-3.5 text-emerald-500 shrink-0" />,
      },
      {
        id: 'duplicate_row',
        label: 'Dupliquer ligne',
        hint: 'POST',
        icon: <CopyPlus className="h-3.5 w-3.5 text-teal-500 shrink-0" />,
      },
      {
        id: 'delete_row',
        label: 'Supprimer ligne',
        hint: 'DELETE',
        icon: <Trash2 className="h-3.5 w-3.5 text-rose-500 shrink-0" />,
        danger: true,
      },
      {
        id: 'clear_rows',
        label: 'Effacer toutes lignes',
        icon: <Trash2 className="h-3.5 w-3.5 text-rose-400 shrink-0" />,
        danger: true,
      },
    ],
  },
  {
    id: 'columns',
    title: 'Colonnes',
    items: [
      {
        id: 'insert_column',
        label: 'Insérer colonne',
        hint: 'POST',
        icon: <Plus className="h-3.5 w-3.5 text-violet-500 shrink-0" />,
      },
      {
        id: 'add_ctr_columns',
        label: '+ Colonnes CTR 1..3',
        icon: <Columns className="h-3.5 w-3.5 text-purple-500 shrink-0" />,
      },
      {
        id: 'add_pointage_columns',
        label: '+ Pointage / Concl.',
        icon: <Columns className="h-3.5 w-3.5 text-fuchsia-500 shrink-0" />,
      },
      {
        id: 'delete_column',
        label: 'Supprimer colonne',
        hint: 'DELETE',
        icon: <Trash2 className="h-3.5 w-3.5 text-rose-500 shrink-0" />,
        danger: true,
      },
    ],
  },
  {
    id: 'arithmetic',
    title: 'Arithmétique',
    items: [
      {
        id: 'arithmetic_validation',
        label: 'Validation (C=A+B)',
        icon: <Calculator className="h-3.5 w-3.5 text-emerald-500 shrink-0" />,
      },
      {
        id: 'arithmetic_mouvement',
        label: 'Mouvement (D=A+B-C)',
        icon: <Calculator className="h-3.5 w-3.5 text-emerald-500 shrink-0" />,
      },
      {
        id: 'arithmetic_rapprochement',
        label: 'Rapprochement (C=A-B)',
        icon: <Calculator className="h-3.5 w-3.5 text-emerald-500 shrink-0" />,
      },
      {
        id: 'arithmetic_separation',
        label: 'Séparation (dates)',
        icon: <Calculator className="h-3.5 w-3.5 text-emerald-500 shrink-0" />,
      },
      {
        id: 'arithmetic_estimation',
        label: 'Estimation (C=A*B)',
        icon: <Calculator className="h-3.5 w-3.5 text-emerald-500 shrink-0" />,
      },
    ],
  },
  {
    id: 'risks_fraud',
    title: 'Risques & Fraude',
    items: [
      {
        id: 'evaluate_risks',
        label: 'Calculer criticité',
        icon: <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />,
      },
      {
        id: 'apply_risk_colors',
        label: 'Couleurs risques',
        icon: <AlertTriangle className="h-3.5 w-3.5 text-orange-500 shrink-0" />,
      },
      {
        id: 'fraud_benford',
        label: 'Loi de Benford',
        icon: <ShieldAlert className="h-3.5 w-3.5 text-red-500 shrink-0" />,
      },
      {
        id: 'fraud_duplicates',
        label: 'Doublons',
        icon: <ShieldAlert className="h-3.5 w-3.5 text-red-500 shrink-0" />,
      },
      {
        id: 'fraud_outliers',
        label: 'Valeurs aberrantes',
        icon: <ShieldAlert className="h-3.5 w-3.5 text-red-500 shrink-0" />,
      },
    ],
  },
  {
    id: 'workpaper',
    title: 'Échantillon & Papier de travail',
    items: [
      {
        id: 'sample_random',
        label: 'Échantillon aléatoire',
        icon: <Table2 className="h-3.5 w-3.5 text-cyan-500 shrink-0" />,
      },
      {
        id: 'sample_systematic',
        label: 'Échantillon systématique',
        icon: <Table2 className="h-3.5 w-3.5 text-cyan-500 shrink-0" />,
      },
      {
        id: 'sample_monetary',
        label: 'Échantillon MUS',
        icon: <Table2 className="h-3.5 w-3.5 text-cyan-500 shrink-0" />,
      },
      {
        id: 'workpaper_totalisation',
        label: 'Totalisation',
        icon: <Calculator className="h-3.5 w-3.5 text-[#7B1E3A] dark:text-[#ff8fa8] shrink-0" />,
      },
      {
        id: 'workpaper_schema',
        label: 'Schéma de calcul',
        icon: <FileText className="h-3.5 w-3.5 text-[#7B1E3A] dark:text-[#ff8fa8] shrink-0" />,
      },
      {
        id: 'workpaper_crossref',
        label: 'Cross-réf horizontale',
        icon: <Layers className="h-3.5 w-3.5 text-[#7B1E3A] dark:text-[#ff8fa8] shrink-0" />,
      },
    ],
  },
];

export const TEMPLATE_CONTEXT_ITEMS: ContextMenuActionItem[] = [
  {
    id: 'export_word',
    label: 'Exporter Word (.doc)',
    hint: 'Design audit',
    icon: <FileText className="h-3.5 w-3.5 text-sky-500 shrink-0" />,
  },
  {
    id: 'export_csv',
    label: 'Exporter Excel / CSV',
    hint: 'Tableur',
    icon: <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-500 shrink-0" />,
  },
  {
    id: 'export_markdown',
    label: 'Exporter Markdown',
    hint: '.md',
    icon: <Download className="h-3.5 w-3.5 text-indigo-500 shrink-0" />,
  },
  {
    id: 'export_json',
    label: 'Exporter JSON',
    hint: '.json',
    icon: <Layers className="h-3.5 w-3.5 text-amber-500 shrink-0" />,
  },
  {
    id: 'open_floating_base',
    label: 'Menu flottant Base (menu.js)',
    hint: 'Clic droit',
    icon: <MousePointerClick className="h-3.5 w-3.5 text-[#7B1E3A] dark:text-[#ff8fa8] shrink-0" />,
  },
  {
    id: 'open_floating_templates',
    label: 'Menu flottant Templates',
    hint: 'Doc & Onglets',
    icon: <Layers className="h-3.5 w-3.5 text-[#7B1E3A] dark:text-[#ff8fa8] shrink-0" />,
  },
];

interface ContextMenuSidebarProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  activeTab: ContextMenuSidebarTab;
  onChangeTab: (tab: ContextMenuSidebarTab) => void;
  activeTableTitle: string;
  hasActiveTable: boolean;
  rowCount: number;
  colCount: number;
  cursorRow: number;
  cursorCol: number;
  activeColumnHeader?: string;
  highlightedActionId: string | null;
  activeActionBanner: string | null;
  actionSource: 'mcp' | 'user' | null;
  onRunAction: (actionId: string) => void;
}

export const ContextMenuSidebar: React.FC<ContextMenuSidebarProps> = ({
  isOpen,
  onToggleOpen,
  activeTab,
  onChangeTab,
  activeTableTitle,
  hasActiveTable,
  rowCount,
  colCount,
  cursorRow,
  cursorCol,
  activeColumnHeader,
  highlightedActionId,
  activeActionBanner,
  actionSource,
  onRunAction,
}) => {
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!isOpen || !highlightedActionId) return;
    const el = itemRefs.current[highlightedActionId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [highlightedActionId, isOpen, activeTab]);

  if (!isOpen) {
    return (
      <aside
        data-context-menu-sidebar="collapsed"
        data-demo-id="spec-context-sous-menu"
        className="flex shrink-0 items-center justify-between rounded-2xl border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900 lg:w-11 lg:flex-col lg:justify-start lg:gap-3 lg:px-1.5 lg:py-3"
      >
        <button
          type="button"
          onClick={onToggleOpen}
          title="Déplier le menu contextuel Table à gauche"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors hover:border-[#7B1E3A] hover:text-[#7B1E3A] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer shrink-0"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleOpen}
          className="flex items-center gap-2 text-[11px] font-semibold text-zinc-700 hover:text-[#7B1E3A] dark:text-zinc-300 lg:flex-col lg:gap-2 cursor-pointer"
        >
          <MousePointerClick className="h-4 w-4 text-[#7B1E3A] dark:text-[#ff8fa8]" />
          <span className="lg:[writing-mode:vertical-rl] lg:rotate-180 whitespace-nowrap">
            Menu contextuel
          </span>
          {activeActionBanner && (
            <span className="inline-flex h-2 w-2 rounded-full bg-[#ec4899] animate-pulse" />
          )}
        </button>
      </aside>
    );
  }

  return (
    <aside
      data-context-menu-sidebar="open"
      data-demo-id="spec-context-sous-menu"
      className="flex max-h-72 w-full shrink-0 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 lg:max-h-none lg:w-[248px] xl:w-[264px]"
    >
      {/* En-tête */}
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
        <div className="flex min-w-0 items-center gap-2">
          <MousePointerClick className="h-4 w-4 shrink-0 text-[#7B1E3A] dark:text-[#ff8fa8]" />
          <div className="min-w-0">
            <h2 className="font-display truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Menu contextuel Table
            </h2>
            <p className="truncate text-[10px] text-zinc-500 dark:text-zinc-400">
              Clic droit · Actions API/MCP en direct
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleOpen}
          title="Rétracter le menu contextuel"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
        >
          <PanelLeftClose className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Cible active & coordonnées */}
      <div className="border-b border-zinc-200 bg-zinc-50/80 px-3 py-2 text-[11px] dark:border-zinc-800 dark:bg-zinc-950/60">
        <div className="flex items-center justify-between gap-1.5">
          <span className="truncate font-semibold text-zinc-800 dark:text-zinc-200">
            {hasActiveTable ? activeTableTitle : 'Aucune table active'}
          </span>
          {hasActiveTable && (
            <span className="shrink-0 rounded bg-zinc-200/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 tabular-nums">
              {rowCount}L × {colCount}C
            </span>
          )}
        </div>
        <div className="mt-1 flex items-center justify-between gap-1 font-mono text-[10px] text-zinc-500 dark:text-zinc-400 tabular-nums">
          <span>
            Curseur : [L{cursorRow + 1}, C{cursorCol + 1}]
          </span>
          {activeColumnHeader && (
            <span className="truncate max-w-[115px] text-zinc-600 dark:text-zinc-300">
              {activeColumnHeader}
            </span>
          )}
        </div>

        {activeActionBanner && (
          <div
            data-context-menu-live-banner="true"
            className="mt-2 flex items-center gap-1.5 rounded-lg border border-[#ec4899]/50 bg-[#ec4899]/10 px-2 py-1.5 text-[10.5px] font-semibold text-[#7B1E3A] dark:border-[#ff8fa8]/50 dark:bg-[#ff8fa8]/15 dark:text-[#ff8fa8]"
          >
            <Sparkles className="h-3 w-3 shrink-0 animate-pulse" />
            <span className="truncate">
              {actionSource === 'mcp' ? 'Agent · ' : ''}
              {activeActionBanner}
            </span>
          </div>
        )}
      </div>

      {/* Onglets Menu 1 Base / Menu 2 Templates */}
      <div className="grid grid-cols-2 gap-1 border-b border-zinc-200 p-1.5 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => onChangeTab('base')}
          className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'base'
              ? 'bg-[#7B1E3A] text-white'
              : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
          }`}
        >
          Menu 1 · Base
        </button>
        <button
          type="button"
          onClick={() => onChangeTab('templates')}
          className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'templates'
              ? 'bg-[#7B1E3A] text-white'
              : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
          }`}
        >
          Menu 2 · Templates
        </button>
      </div>

      {/* Liste des actions */}
      <div className="flex-1 space-y-3 overflow-y-auto p-2.5">
        {activeTab === 'base' ? (
          BASE_CONTEXT_GROUPS.map((group) => (
            <div key={group.id} className="space-y-1">
              <div className="px-1 text-[10px] font-bold tracking-wide text-zinc-400 uppercase dark:text-zinc-500">
                {group.title}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isHighlighted = highlightedActionId === item.id;
                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        itemRefs.current[item.id] = el;
                      }}
                      type="button"
                      data-context-action-id={item.id}
                      onClick={() => onRunAction(item.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium transition-all cursor-pointer ${
                        isHighlighted
                          ? 'border-[#ec4899] bg-[#ec4899]/15 text-[#7B1E3A] ring-2 ring-[#ec4899]/40 dark:border-[#ff8fa8] dark:bg-[#ff8fa8]/20 dark:text-white'
                          : item.danger
                            ? 'border-zinc-200/80 bg-zinc-50/70 text-rose-700 hover:border-rose-300 hover:bg-rose-50/70 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-rose-300 dark:hover:border-rose-700'
                            : 'border-zinc-200/80 bg-zinc-50/70 text-zinc-800 hover:border-[#7B1E3A]/40 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-200 dark:hover:border-[#ff8fa8]/40 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {item.icon}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {isHighlighted ? (
                        <span className="shrink-0 rounded bg-[#ec4899] px-1.5 py-0.5 text-[9px] font-bold text-white">
                          ACTIF
                        </span>
                      ) : item.hint ? (
                        <span className="shrink-0 font-mono text-[9.5px] text-zinc-400 dark:text-zinc-500">
                          {item.hint}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <div className="space-y-1.5">
            <div className="px-1 text-[10px] font-bold tracking-wide text-zinc-400 uppercase dark:text-zinc-500">
              Exports & Templates Doc
            </div>
            {TEMPLATE_CONTEXT_ITEMS.map((item) => {
              const isHighlighted = highlightedActionId === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[item.id] = el;
                  }}
                  type="button"
                  data-context-action-id={item.id}
                  onClick={() => onRunAction(item.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition-all cursor-pointer ${
                    isHighlighted
                      ? 'border-[#ec4899] bg-[#ec4899]/15 text-[#7B1E3A] ring-2 ring-[#ec4899]/40 dark:border-[#ff8fa8] dark:bg-[#ff8fa8]/20 dark:text-white'
                      : 'border-zinc-200/80 bg-zinc-50/70 text-zinc-800 hover:border-[#7B1E3A]/40 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-200 dark:hover:border-[#ff8fa8]/40 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {isHighlighted ? (
                    <span className="shrink-0 rounded bg-[#ec4899] px-1.5 py-0.5 text-[9px] font-bold text-white">
                      ACTIF
                    </span>
                  ) : item.hint ? (
                    <span className="shrink-0 font-mono text-[9.5px] text-zinc-400 dark:text-zinc-500">
                      {item.hint}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t border-zinc-200 px-3 py-1.5 text-[10px] text-zinc-400 dark:border-zinc-800 dark:text-zinc-500 flex items-center justify-between">
        <span>Clic sur table synchronisé</span>
        <ChevronLeft className="h-3 w-3 opacity-60" />
      </div>
    </aside>
  );
};
