import { useEffect, useState } from 'react';
import { Check, Copy, Maximize2, Minimize2, Table2, Terminal, X } from 'lucide-react';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import {
  MISSION_STEP_DATA_MAP,
  MissionStepDataId,
  MissionStepGenericTable,
  MissionStepRow,
  MissionStepStructuredData,
  MissionStepType1Data,
  MissionStepType2Data,
  MissionStepType3Data,
} from '../data/missionStepData';
import { PageNavigationTabs } from './PageNavigationTabs';
import { ToolsMenuButton } from './ToolsMenuButton';

interface MissionStepDataViewProps {
  dataId: MissionStepDataId;
}

function getRatingCellClass(columnName: string, rawValue: string | number | undefined): string | null {
  if (rawValue === undefined || rawValue === null) return null;
  const col = columnName.toLowerCase();
  const val = String(rawValue).trim().toLowerCase();
  if (!val) return null;

  const isScoreColumn =
    col.includes('criticité') || col.includes('probabilité') || col.includes('impact');
  if (isScoreColumn) {
    if (val.includes('critique')) {
      return 'bg-red-600 text-white font-semibold';
    }
    if (val.includes('élevée') || val.includes('elevee') || val.includes('forte') || val.includes('majeur')) {
      return 'bg-orange-500 text-white font-semibold';
    }
    if (val.includes('modérée') || val.includes('moderee') || val.includes('modéré') || val.includes('moyenne')) {
      return 'bg-amber-400 text-slate-950 font-semibold';
    }
    if (val.includes('faible')) {
      return 'bg-emerald-600 text-white font-semibold';
    }
    return null;
  }

  if (col === 'conclusion') {
    if (val === 'satisfaisant' || val === 'satisfaisante') {
      return 'bg-emerald-600 text-white font-semibold';
    }
    if (val === 'non-satisfaisant' || val === 'non satisfaisant') {
      return 'bg-red-600 text-white font-semibold';
    }
    if (val === 'limitation') {
      return 'bg-amber-400 text-slate-950 font-semibold';
    }
  }

  if (col.startsWith('ctr ')) {
    if (val === '+') return 'text-emerald-700 font-bold bg-emerald-50';
    if (val === '-') return 'text-red-700 font-bold bg-red-50';
    if (val === 'x' || val === 'n/a') return 'text-slate-500 font-semibold bg-slate-50';
  }

  if (col === 'priorité') {
    if (val === 'p1') return 'bg-red-600 text-white font-bold';
    if (val === 'p2') return 'bg-orange-500 text-white font-bold';
    if (val === 'p3') return 'bg-emerald-600 text-white font-semibold';
  }

  if (col === 'statut' || col === 'statut initial') {
    if (val.includes('réalisée') && !val.includes('partiellement')) {
      return 'bg-emerald-600 text-white font-semibold';
    }
    if (val.includes('partiellement') || val.includes('en cours')) {
      return 'bg-amber-400 text-slate-950 font-semibold';
    }
    if (val.includes('non démarrée') || val.includes('planifiée')) {
      return 'bg-slate-200 text-slate-800 font-semibold';
    }
  }

  return null;
}

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return (
    <div className="space-y-2 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith('- ')) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#72081D]" />
              <span>{trimmed.slice(2)}</span>
            </div>
          );
        }
        return <p key={i}>{trimmed}</p>;
      })}
    </div>
  );
}

function getRowCountLabel(stepData: MissionStepStructuredData): string {
  if (stepData.kind === 'type1') {
    return `Livrable réel E-audit pro · ${stepData.rows.length} lignes (Sécurité de la trésorerie caisse)`;
  }
  if (stepData.kind === 'type2') {
    return `Livrable réel E-audit pro · ${stepData.rowCount} lignes (Sécurité de la trésorerie caisse)`;
  }
  return `Livrable réel E-audit pro · ${stepData.sections.length} rubriques structurées (Sécurité de la trésorerie caisse)`;
}

function Type1View({ stepData, isExpanded }: { stepData: MissionStepType1Data; isExpanded: boolean }) {
  const allGroupedColumns = stepData.columnGroups.flatMap((grp) => grp.columns);
  const hasGroupedHeaders = stepData.columnGroups.length > 0;
  const flatColumns =
    stepData.ungroupedColumns.length > 0
      ? [...stepData.ungroupedColumns, ...allGroupedColumns]
      : allGroupedColumns;

  return (
    <>
      {/* Table 1 : Cartouche officiel (fond blanc & en-tête rouge bordeaux uniforme) */}
      <div className="eaudit-deliverable-sheet shrink-0 overflow-hidden rounded-xl border shadow-xs">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="eaudit-thead-primary">
              <th className="w-48 border-b border-r px-4 py-2.5 font-semibold">Rubrique</th>
              <th className="border-b px-4 py-2.5 font-semibold">Description</th>
            </tr>
          </thead>
          <tbody className="eaudit-tbody-divider divide-y">
            {stepData.metadata.map((meta) => (
              <tr key={meta.label} className="eaudit-tbody-row">
                <td className="eaudit-cell-label border-r px-4 py-2.5 font-medium">{meta.label}</td>
                <td className="eaudit-cell-value px-4 py-2.5 font-semibold">{meta.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Table 2 : Tableau multi-niveaux directement sous la Table 1 */}
      <div
        className={`eaudit-deliverable-sheet shrink-0 overflow-auto rounded-xl border shadow-xs ${
          isExpanded ? 'h-[calc(100vh-220px)] min-h-[560px]' : 'h-[620px] min-h-[520px]'
        }`}
      >
        <table className="w-full min-w-[980px] border-collapse text-left text-xs">
          <thead className="sticky top-0 z-10">
            {hasGroupedHeaders ? (
              <>
                <tr className="eaudit-thead-primary">
                  <th
                    rowSpan={2}
                    className="w-12 border-b border-r px-2.5 py-2.5 text-center font-mono text-[11px] font-bold"
                  >
                    no
                  </th>
                  {stepData.ungroupedColumns.map((col) => (
                    <th
                      key={col}
                      rowSpan={2}
                      className="min-w-[220px] border-b border-r px-3 py-2.5 text-[11px] font-bold tracking-wide uppercase"
                    >
                      {col}
                    </th>
                  ))}
                  {stepData.columnGroups.map((grp) => (
                    <th
                      key={grp.groupTitle}
                      colSpan={grp.columns.length}
                      className="border-b border-r px-3 py-2.5 text-center text-[11px] font-bold tracking-wide uppercase last:border-r-0"
                    >
                      {grp.groupTitle}
                    </th>
                  ))}
                </tr>
                <tr className="eaudit-thead-secondary">
                  {allGroupedColumns.map((col) => (
                    <th
                      key={col}
                      className="border-b border-r px-3 py-2 text-[11px] font-semibold whitespace-nowrap last:border-r-0"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </>
            ) : (
              <tr className="eaudit-thead-primary">
                <th className="w-12 border-b border-r px-2.5 py-2.5 text-center font-mono text-[11px] font-bold">
                  no
                </th>
                {flatColumns.map((col) => (
                  <th
                    key={col}
                    className="border-b border-r px-3 py-2.5 text-[11px] font-bold tracking-wide uppercase last:border-r-0"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            )}
          </thead>

          <tbody className="eaudit-tbody-divider divide-y">
            {stepData.rows.map((row, rIdx) => (
              <tr key={String(row.no ?? rIdx)} className="eaudit-tbody-row align-top">
                <td className="eaudit-cell-no border-r px-2.5 py-3 text-center font-mono text-[11px] font-bold tabular-nums">
                  {row.no}
                </td>
                {flatColumns.map((col) => {
                  const val = row[col];
                  const ratingStyle = getRatingCellClass(col, val);
                  const displayVal =
                    val !== undefined && val !== null && String(val) !== ''
                      ? col === "% d'avancement"
                        ? `${val} %`
                        : String(val)
                      : '—';
                  const isCenteredTag = Boolean(ratingStyle) || col === 'no' || col === "% d'avancement" || col === 'Nb de reports' || col === 'Retard (jours)';
                  return (
                    <td
                      key={col}
                      className={`eaudit-cell-border border-r px-3 py-3 leading-relaxed last:border-r-0 ${
                        ratingStyle ?? 'eaudit-cell-text'
                      } ${isCenteredTag ? 'text-center text-[11px] whitespace-nowrap' : ''}`}
                    >
                      {displayVal}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function GenericWhiteTable({
  table,
  isExpanded,
}: {
  table: MissionStepGenericTable;
  isExpanded: boolean;
}) {
  if (table.isKeyValueCartouche && table.rows[0]) {
    const entries = Object.entries(table.rows[0]);
    return (
      <div className="eaudit-deliverable-sheet shrink-0 overflow-hidden rounded-xl border shadow-xs">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="eaudit-thead-primary">
              <th className="w-48 border-b border-r px-4 py-2.5 font-semibold">Rubrique</th>
              <th className="border-b px-4 py-2.5 font-semibold">Description</th>
            </tr>
          </thead>
          <tbody className="eaudit-tbody-divider divide-y">
            {entries.map(([label, value]) => (
              <tr key={label} className="eaudit-tbody-row">
                <td className="eaudit-cell-label border-r px-4 py-2.5 font-medium">{label}</td>
                <td className="eaudit-cell-value px-4 py-2.5 font-semibold">{String(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const columns = Array.from(
    table.rows.reduce((set, row) => {
      Object.keys(row).forEach((k) => set.add(k));
      return set;
    }, new Set<string>())
  );

  const isScrollableMain = Boolean(table.isMainTable);

  return (
    <div
      className={`eaudit-deliverable-sheet shrink-0 overflow-auto rounded-xl border shadow-xs ${
        isScrollableMain
          ? isExpanded
            ? 'h-[calc(100vh-220px)] min-h-[520px]'
            : 'h-[560px] min-h-[460px]'
          : ''
      }`}
    >
      <table
        className={`w-full border-collapse text-left text-xs ${
          isScrollableMain ? 'min-w-[1180px]' : ''
        }`}
      >
        <thead className={isScrollableMain ? 'sticky top-0 z-10' : ''}>
          <tr className="eaudit-thead-primary">
            {columns.map((col) => {
              const isNumCol = col === 'no' || col === 'N°';
              const isShortTag = col.startsWith('CTR ') || col === 'Conclusion' || col === 'Ecart';
              return (
                <th
                  key={col}
                  className={`border-b border-r px-3 py-2.5 text-[11px] font-bold tracking-wide uppercase last:border-r-0 ${
                    isNumCol
                      ? 'w-12 text-center font-mono'
                      : isShortTag
                        ? 'text-center whitespace-nowrap'
                        : 'whitespace-nowrap'
                  }`}
                >
                  {col}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="eaudit-tbody-divider divide-y">
          {table.rows.map((row: MissionStepRow, rIdx) => (
            <tr key={rIdx} className="eaudit-tbody-row align-top">
              {columns.map((col) => {
                const rawVal = row[col];
                const isNumCol = col === 'no' || col === 'N°';
                const ratingStyle = getRatingCellClass(col, rawVal);
                const isCtrCol = col.toLowerCase().startsWith('ctr ');
                const isCentered =
                  isNumCol ||
                  isCtrCol ||
                  Boolean(ratingStyle) ||
                  col === 'Symboles' ||
                  col === 'Sig. conformes' ||
                  col === 'Approuvé (O/N)' ||
                  col === 'X-Ref';
                const displayVal =
                  rawVal !== undefined && rawVal !== null && String(rawVal) !== ''
                    ? String(rawVal)
                    : '—';

                return (
                  <td
                    key={col}
                    className={`eaudit-cell-border border-r px-3 py-2.5 leading-relaxed last:border-r-0 ${
                      isNumCol
                        ? 'eaudit-cell-no text-center font-mono text-[11px] font-bold tabular-nums'
                        : ratingStyle ?? 'eaudit-cell-text'
                    } ${isCentered && !isNumCol ? 'text-center text-[11px] whitespace-nowrap' : ''}`}
                  >
                    {displayVal}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Type2View({ stepData, isExpanded }: { stepData: MissionStepType2Data; isExpanded: boolean }) {
  return (
    <div className="shrink-0 space-y-4">
      {stepData.tables.map((table, idx) => (
        <GenericWhiteTable key={`${table.title}-${idx}`} table={table} isExpanded={isExpanded} />
      ))}
    </div>
  );
}

function Type3View({ stepData }: { stepData: MissionStepType3Data }) {
  return (
    <div className="shrink-0 space-y-4">
      <div className="eaudit-deliverable-sheet shrink-0 overflow-hidden rounded-xl border shadow-xs">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="eaudit-thead-primary">
              <th className="w-48 border-b border-r px-4 py-2.5 font-semibold">Rubrique</th>
              <th className="border-b px-4 py-2.5 font-semibold">Description</th>
            </tr>
          </thead>
          <tbody className="eaudit-tbody-divider divide-y">
            {stepData.metadata.map((meta) => (
              <tr key={meta.label} className="eaudit-tbody-row">
                <td className="eaudit-cell-label border-r px-4 py-2.5 font-medium">{meta.label}</td>
                <td className="eaudit-cell-value px-4 py-2.5 font-semibold">{meta.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {stepData.sections.map((section) => (
        <div
          key={section.title}
          className="eaudit-deliverable-sheet shrink-0 overflow-hidden rounded-xl border shadow-xs"
        >
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="eaudit-thead-primary">
                <th className="border-b px-4 py-2.5 text-[11px] font-bold tracking-wide uppercase">
                  {section.title}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="eaudit-tbody-row">
                <td className="eaudit-cell-text px-4 py-3.5 text-xs sm:text-[13px]">
                  {renderFormattedText(section.content)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

export function MissionStepDataView({ dataId }: MissionStepDataViewProps) {
  const stepData: MissionStepStructuredData | undefined = MISSION_STEP_DATA_MAP[dataId];
  const [expandedModal, setExpandedModal] = useState(false);
  const [copiedCommand, setCopiedCommand] = useState(false);

  useEffect(() => {
    setExpandedModal(false);
    setCopiedCommand(false);
  }, [dataId]);

  useEffect(() => {
    if (!expandedModal) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setExpandedModal(false);
      }
    };
    window.addEventListener('keydown', handleEsc, true);
    return () => window.removeEventListener('keydown', handleEsc, true);
  }, [expandedModal]);

  if (!stepData) return null;

  const handleCopyCommand = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(stepData.command);
    }
    setCopiedCommand(true);
    window.setTimeout(() => setCopiedCommand(false), 2000);
  };

  const renderContent = (isExpanded: boolean) => (
    <div className="shrink-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs text-[#a8a8a8] tabular-nums">
          <Table2 className="h-3.5 w-3.5 text-[#ec4899]" />
          <span>{getRowCountLabel(stepData)}</span>
        </p>

        <button
          type="button"
          onClick={() => setExpandedModal(!isExpanded)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0"
        >
          {isExpanded ? (
            <>
              <Minimize2 className="h-3.5 w-3.5 text-[#ec4899]" />
              <span>Réduire</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5 text-[#ec4899]" />
              <span>Plein écran tableau</span>
            </>
          )}
        </button>
      </div>

      {stepData.kind === 'type1' && <Type1View stepData={stepData} isExpanded={isExpanded} />}
      {stepData.kind === 'type2' && <Type2View stepData={stepData} isExpanded={isExpanded} />}
      {stepData.kind === 'type3' && <Type3View stepData={stepData} />}

      {/* Espace rectangulaire en bas de l'étape : commande utilisée pour élaborer le livrable */}
      <div className="shrink-0 rounded-lg border border-[#2c2c2c] bg-[#0d0d0d] p-4 sm:p-5 text-[#f5f5f5]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-2.5">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#ec4899]" />
            <span className="text-xs font-bold tracking-wide text-[#ec4899] uppercase">
              Commande utilisée pour élaborer cette étape de mission
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyCommand}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0"
          >
            {copiedCommand ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Copié</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copier la commande</span>
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#e5e5e5] sm:text-[13px]">
          {stepData.command}
        </pre>
      </div>
    </div>
  );

  return (
    <>
      {renderContent(false)}

      {expandedModal && (
        <ExpandedDeliverableModal
          rootTitle={stepData.rootTitle}
          onClose={() => setExpandedModal(false)}
        >
          {renderContent(true)}
        </ExpandedDeliverableModal>
      )}
    </>
  );
}

function ExpandedDeliverableModal({
  rootTitle,
  onClose,
  children,
}: {
  rootTitle: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const { isFullscreen } = useScreenRecorder();

  return (
    <div
      className={`fixed z-[60] mx-auto flex flex-col overflow-hidden bg-[#1e1e1e] ${
        isFullscreen
          ? 'inset-0 max-w-none rounded-none border-0'
          : 'inset-3 max-w-[1440px] rounded-2xl border border-[#2c2c2c] shadow-[0_0_0_100vmax_rgba(0,0,0,0.78)] sm:inset-5'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={`${rootTitle} — Vue tableau complète`}
    >
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#2c2c2c] px-5 py-3.5">
        <div>
          <span className="text-[11px] font-bold tracking-wider text-[#ec4899] uppercase">
            E-AUDIT PRO · LIVRABLE JSON STRUCTURÉ
          </span>
          <h4 className="text-sm font-bold text-[#f5f5f5] sm:text-base">{rootTitle}</h4>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PageNavigationTabs
            variant="overlay"
            compact
            alignMenu="right"
            tabs={[
              {
                id: 'mission-step-table',
                label: 'Table livrable',
                icon: <Table2 className="h-3 w-3" />,
                active: true,
              },
            ]}
          />
          <ToolsMenuButton variant="overlay" compact />
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0"
          >
            <X className="h-3.5 w-3.5" />
            <span>Fermer le tableau</span>
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
    </div>
  );
}
