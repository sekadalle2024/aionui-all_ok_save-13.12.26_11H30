import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  Calculator,
  Check,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  MousePointerClick,
  Play,
  Plus,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  Table2,
  Terminal,
  Trash2,
} from 'lucide-react';
import { useAtelier } from '../../contexts/AtelierContext';
import { useGeminiLive } from '../../contexts/GeminiLiveContext';
import { DEMARRER_TREE } from '../../data/commandsData';
import type { AtelierScreenMode, AtelierTable, AtelierTableAction } from '../../types/atelier';
import { exportTableToFormat } from '../../utils/atelierFixtures';
import { triggerFileDownload } from '../../utils/atelierTemplatesBridge';
import {
  AtelierTemplateContextMenu,
  type TemplateMenuDesignMode,
  type TemplateMenuImportFormat,
} from './AtelierTemplateContextMenu';

interface HeroAtelierWorkspaceProps {
  onBackToPresentation: () => void;
  onCloseHero: () => void;
}

const SCREEN_TABS: { id: AtelierScreenMode; label: string; hint: string }[] = [
  { id: 'programme', label: 'Programme de travail', hint: 'Étape Norme 13.6' },
  { id: 'couverture', label: 'Feuille de couverture', hint: 'Tests & Écarts CTR' },
  { id: 'frap', label: 'FRAP', hint: 'Constats Norme 14.3' },
  { id: 'free', label: 'Commande libre (sans étape)', hint: 'Bouton Démarrer & Chat' },
];

export function HeroAtelierWorkspace({
  onBackToPresentation,
  onCloseHero,
}: HeroAtelierWorkspaceProps) {
  const {
    state,
    activeTable,
    allTables,
    templateMenu,
    statusToast,
    ragResult,
    ragLoading,
    setScreen,
    selectDemarrer,
    setCommandInput,
    sendCommand,
    selectActiveTable,
    highlightCell,
    updateCell,
    runTableAction,
    openVisualContextMenu,
    switchVisualContextMenu,
    closeVisualContextMenu,
    queryRag,
    clearToast,
  } = useAtelier();

  const { askGeminiDraftCommand, liveEnabled, connectionState } = useGeminiLive();

  const [editingCell, setEditingCell] = useState<{
    tableId: string;
    row: number;
    col: number;
    draft: string;
  } | null>(null);
  const [ragInput, setRagInput] = useState('');
  const [sidebarTab, setSidebarTab] = useState<'demarrer' | 'context' | 'rag'>('demarrer');
  const [newColName, setNewColName] = useState('Pilote / Responsable');
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const importFileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedSoftware = useMemo(
    () =>
      DEMARRER_TREE.find((s) => s.id === state.selectedSoftwareId) ?? DEMARRER_TREE[0],
    [state.selectedSoftwareId]
  );

  const selectedPhase = useMemo(
    () =>
      selectedSoftware.phasesOrCycles.find((p) => p.id === state.selectedPhaseId) ??
      selectedSoftware.phasesOrCycles[0],
    [selectedSoftware, state.selectedPhaseId]
  );

  const selectedStep = useMemo(
    () =>
      selectedPhase.items.find((st) => st.id === state.selectedStepId) ??
      selectedPhase.items[0],
    [selectedPhase, state.selectedStepId]
  );

  const selectedMode = useMemo(
    () =>
      selectedStep.modes.find((m) => m.id === state.selectedModeId) ??
      selectedStep.modes[0],
    [selectedStep, state.selectedModeId]
  );

  // Réinitialise ou réveille contextualMenuManager lorsque de nouvelles tables apparaissent
  useEffect(() => {
    window.contextualMenuManager?.forceInit?.();
  }, [state.messages.length, state.screen]);

  // Bascule automatiquement l'onglet latéral lors des actions MCP Démarrer / Menu contextuel
  useEffect(() => {
    const onMcpUi = (ev: Event) => {
      const detail = (ev as CustomEvent<{ name: string; args?: Record<string, unknown> }>).detail;
      if (!detail) return;
      const toolName = String(detail.args?.toolName || detail.name);
      if (
        toolName === 'demarrer_open' ||
        toolName === 'demarrer_select' ||
        toolName === 'atelier_add_command_rubriques'
      ) {
        setSidebarTab('demarrer');
      } else if (
        detail.name === 'context_menu_open' ||
        detail.name === 'context_menu_switch' ||
        toolName === 'table_select_row' ||
        toolName === 'table_select_column' ||
        toolName === 'atelier_set_panels'
      ) {
        setSidebarTab('context');
      } else if (toolName === 'atelier_scroll_to') {
        const container = feedEndRef.current?.parentElement;
        const pos = String((detail.args?.toolArgs as Record<string, unknown> | undefined)?.position || 'table');
        if (container) {
          if (pos === 'top') container.scrollTo({ top: 0, behavior: 'smooth' });
          else if (pos === 'bottom') container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
          else if (pos === 'up') container.scrollBy({ top: -320, behavior: 'smooth' });
          else if (pos === 'down') container.scrollBy({ top: 320, behavior: 'smooth' });
        }
      }
    };
    window.addEventListener('eaudit:mcp-ui-dispatch', onMcpUi);
    return () => window.removeEventListener('eaudit:mcp-ui-dispatch', onMcpUi);
  }, []);

  const handleCellDoubleClick = (table: AtelierTable, row: number, col: number, val: string) => {
    setEditingCell({ tableId: table.id, row, col, draft: val });
  };

  const commitInlineEdit = async () => {
    if (!editingCell) return;
    await updateCell(
      editingCell.tableId,
      editingCell.row,
      editingCell.col,
      editingCell.draft
    );
    setEditingCell(null);
  };

  const handleRightClickCell = (
    e: React.MouseEvent<HTMLTableCellElement>,
    table: AtelierTable,
    row: number,
    col: number
  ) => {
    // Let menu.js handle base right-click naturally; record active selection cleanly
    void highlightCell(table.id, row, col, `Clic droit [${row + 1}, ${table.headers[col] || col + 1}]`);
    if (!window.contextualMenuManager) {
      e.preventDefault();
      openVisualContextMenu(table.id, row, col, 'templates', {
        x: e.clientX,
        y: e.clientY,
      });
    }
  };

  const handleTemplateImport = (
    _format: TemplateMenuImportFormat,
    _designMode: TemplateMenuDesignMode
  ) => {
    importFileInputRef.current?.click();
  };

  const handleTemplateExport = (
    format: TemplateMenuImportFormat,
    _designMode: TemplateMenuDesignMode
  ) => {
    const tbl =
      allTables.find((t) => t.id === templateMenu.tableId) ?? activeTable;
    if (!tbl) return;
    const fmt = format === 'excel' || format === 'excel-multi' ? 'csv' : 'word_doc';
    const exp = exportTableToFormat(tbl, fmt);
    triggerFileDownload(exp.filename, exp.mimeType, exp.content);
  };

  const handleFileImportChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !window.eauditMissionTemplatesAPI?.importToTable) return;
    await window.eauditMissionTemplatesAPI.importToTable(null, file, 'word-tables', 'with-design');
  };

  const cursorRow = state.cursor?.row ?? 0;
  const cursorCol = state.cursor?.col ?? 0;
  const targetTableId = activeTable?.id ?? state.activeTableId;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5]">
      <input
        ref={importFileInputRef}
        type="file"
        accept=".csv,.txt,.json,.html,.htm,.doc"
        className="hidden"
        onChange={handleFileImportChange}
      />

      {/* Top Bar : 4 écrans + Plein écran + Retour */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2c2c2c] bg-[#141414]/60 px-4 py-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToPresentation}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Présentation Hero</span>
          </button>

          <div className="hidden h-5 w-px bg-[#2c2c2c] sm:block" />

          <div
            role="tablist"
            aria-label="Écrans de l'Atelier pratique"
            className="flex flex-wrap items-center gap-1.5"
          >
            {SCREEN_TABS.map((tab) => {
              const active = state.screen === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => void setScreen(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#ec4899] bg-[#ec4899] text-white'
                      : 'border-[#2c2c2c] bg-[#1e1e1e] text-[#d4d4d4] hover:border-[#ec4899]'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCloseHero}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-1.5 text-xs font-semibold text-[#d4d4d4] transition-colors hover:border-[#ec4899] hover:text-white whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#ec4899]" />
            <span>Cours & Modules</span>
          </button>
        </div>
      </div>

      {/* Main Split Body : Sidebar Démarrer/Menu Contextuel/RAG + Workspace Tables & Chat */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Colonne Gauche : Menu Démarrer + Menu Contextuel Côté Table + RAG */}
        <aside className="flex min-h-0 flex-col border-b border-[#2c2c2c] bg-[#141414]/40 lg:border-r lg:border-b-0">
          {/* Sub-tabs */}
          <div className="grid grid-cols-3 border-b border-[#2c2c2c] bg-[#141414]/60 p-1.5 gap-1">
            <button
              type="button"
              data-demo-id="spec-menu-demarrer"
              onClick={() => setSidebarTab('demarrer')}
              className={`rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                sidebarTab === 'demarrer'
                  ? 'bg-[#ec4899] text-white'
                  : 'text-[#d4d4d4] hover:bg-[#2c2c2c]'
              }`}
            >
              Menu Démarrer
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('context')}
              className={`rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                sidebarTab === 'context'
                  ? 'bg-[#ec4899] text-white'
                  : 'text-[#d4d4d4] hover:bg-[#2c2c2c]'
              }`}
            >
              Menu Contextuel
            </button>
            <button
              type="button"
              data-demo-id="wf-database-rag"
              onClick={() => setSidebarTab('rag')}
              className={`rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                sidebarTab === 'rag'
                  ? 'bg-[#ec4899] text-white'
                  : 'text-[#d4d4d4] hover:bg-[#2c2c2c]'
              }`}
            >
              RAG & Aide
            </button>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3.5 text-xs">
            {sidebarTab === 'demarrer' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#a8a8a8] uppercase">
                    1. Logiciel de la suite
                  </label>
                  <select
                    aria-label="Logiciel menu Démarrer"
                    value={selectedSoftware.id}
                    onChange={(e) => void selectDemarrer(e.target.value)}
                    className="w-full rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2.5 py-2 text-xs font-medium text-[#f5f5f5] focus:border-[#ec4899] focus:outline-none"
                  >
                    {DEMARRER_TREE.map((sw) => (
                      <option key={sw.id} value={sw.id}>
                        {sw.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#a8a8a8] uppercase">
                    2. Phase ou cycle
                  </label>
                  <select
                    aria-label="Phase ou cycle menu Démarrer"
                    value={selectedPhase.id}
                    onChange={(e) =>
                      void selectDemarrer(selectedSoftware.id, e.target.value)
                    }
                    className="w-full rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2.5 py-2 text-xs font-medium text-[#f5f5f5] focus:border-[#ec4899] focus:outline-none"
                  >
                    {selectedSoftware.phasesOrCycles.map((ph) => (
                      <option key={ph.id} value={ph.id}>
                        {ph.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#a8a8a8] uppercase">
                    3. Étape de mission / Test
                  </label>
                  <select
                    aria-label="Étape de mission menu Démarrer"
                    value={selectedStep.id}
                    onChange={(e) =>
                      void selectDemarrer(
                        selectedSoftware.id,
                        selectedPhase.id,
                        e.target.value
                      )
                    }
                    className="w-full rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2.5 py-2 text-xs font-medium text-[#f5f5f5] focus:border-[#ec4899] focus:outline-none"
                  >
                    {selectedPhase.items.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#a8a8a8] uppercase">
                    4. Mode d’exécution
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {selectedStep.modes.map((m) => {
                      const active = m.id === selectedMode.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            void selectDemarrer(
                              selectedSoftware.id,
                              selectedPhase.id,
                              selectedStep.id,
                              m.id,
                              false
                            )
                          }
                          className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                            active
                              ? 'border-[#ec4899] bg-[#ec4899]/15 text-[#f5f5f5]'
                              : 'border-[#2c2c2c] bg-[#1e1e1e] text-[#d4d4d4] hover:border-[#ec4899]'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-snug text-[#a8a8a8]">
                    {selectedMode.description}
                  </p>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      void selectDemarrer(
                        selectedSoftware.id,
                        selectedPhase.id,
                        selectedStep.id,
                        selectedMode.id,
                        true
                      )
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#ec4899] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#db2777]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Exécuter via Démarrer</span>
                  </button>
                </div>
              </div>
            )}

            {sidebarTab === 'context' && (
              <div className="space-y-3">
                <div className="rounded-xl border border-[#2c2c2c] bg-[#1e1e1e] p-3">
                  <div className="text-[11px] font-bold text-[#ec4899] uppercase">
                    Cible active du menu contextuel
                  </div>
                  <div className="mt-1 truncate font-semibold text-[#f5f5f5]">
                    {activeTable?.title ?? 'Aucune table'}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[#a8a8a8] tabular-nums">
                    Cellule [{cursorRow + 1}, {cursorCol + 1}] · {activeTable?.rows.length ?? 0} lignes
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        openVisualContextMenu(targetTableId, cursorRow, cursorCol, 'base')
                      }
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#ec4899] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#db2777] whitespace-nowrap"
                    >
                      <MousePointerClick className="h-3.5 w-3.5" />
                      <span>Ouvrir Menu 1</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openVisualContextMenu(targetTableId, cursorRow, cursorCol, 'templates')
                      }
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#ec4899] px-2.5 py-1.5 text-[11px] font-bold text-[#f5f5f5] hover:bg-[#ec4899]/15 whitespace-nowrap"
                    >
                      <Layers className="h-3.5 w-3.5 text-[#ec4899]" />
                      <span>Menu 2 Templates</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => switchVisualContextMenu()}
                    className="mt-1.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#2c2c2c] px-2.5 py-1.5 text-[11px] font-semibold text-[#d4d4d4] hover:border-[#ec4899]"
                  >
                    <ArrowLeftRight className="h-3 w-3" />
                    <span>Basculer Menu 1 ↔ Menu 2</span>
                  </button>
                </div>

                {/* Actions Lignes & Colonnes */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#a8a8a8] uppercase">
                    Lignes & Colonnes (POST / DELETE)
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['insert_row', 'Insérer ligne'],
                        ['duplicate_row', 'Dupliquer ligne'],
                        ['delete_row', 'Supprimer ligne'],
                        ['add_ctr_columns', '+ Colonnes CTR 1..3'],
                        ['add_pointage_columns', '+ Pointage / Concl.'],
                        ['delete_column', 'Suppr. colonne'],
                      ] as [AtelierTableAction, string][]
                    ).map(([act, lbl]) => (
                      <button
                        key={act}
                        type="button"
                        onClick={() =>
                          void runTableAction(targetTableId, act, cursorRow, cursorCol)
                        }
                        className="rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2 py-1.5 text-left text-[11px] font-medium text-[#f5f5f5] hover:border-[#ec4899]"
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5 pt-1">
                    <input
                      type="text"
                      value={newColName}
                      onChange={(e) => setNewColName(e.target.value)}
                      placeholder="Nom colonne..."
                      className="min-w-0 flex-1 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2 py-1 text-[11px] text-[#f5f5f5] focus:border-[#ec4899] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void runTableAction(targetTableId, 'insert_column', cursorRow, cursorCol, {
                          columnName: newColName,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2.5 py-1 text-[11px] font-semibold text-[#f5f5f5] hover:border-[#ec4899] shrink-0"
                    >
                      <Plus className="h-3 w-3 text-[#ec4899]" />
                      <span>Col</span>
                    </button>
                  </div>
                </div>

                {/* Arithmétique & Risques & Fraude */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#a8a8a8] uppercase">
                    Arithmétique, Risques & Fraude
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void runTableAction(targetTableId, 'arithmetic_rapprochement', cursorRow, cursorCol)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2 py-1.5 text-[11px] font-medium hover:border-[#ec4899]"
                    >
                      <Calculator className="h-3 w-3 text-[#ec4899]" />
                      <span>Rapprochement</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void runTableAction(targetTableId, 'arithmetic_mouvement', cursorRow, cursorCol)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2 py-1.5 text-[11px] font-medium hover:border-[#ec4899]"
                    >
                      <Calculator className="h-3 w-3 text-[#ec4899]" />
                      <span>Mouvement A+B-C</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void runTableAction(targetTableId, 'evaluate_risks', cursorRow, cursorCol)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2 py-1.5 text-[11px] font-medium hover:border-[#ec4899]"
                    >
                      <ShieldAlert className="h-3 w-3 text-[#ec4899]" />
                      <span>Éval. Risques</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void runTableAction(targetTableId, 'fraud_outliers', cursorRow, cursorCol)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2 py-1.5 text-[11px] font-medium hover:border-[#ec4899]"
                    >
                      <ShieldAlert className="h-3 w-3 text-[#ec4899]" />
                      <span>Détection Fraude</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void runTableAction(targetTableId, 'sample_systematic', cursorRow, cursorCol, {
                          sampleSize: 5,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2 py-1.5 text-[11px] font-medium hover:border-[#ec4899]"
                    >
                      <Table2 className="h-3 w-3 text-[#ec4899]" />
                      <span>Échantillon (5)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void runTableAction(targetTableId, 'workpaper_totalisation', cursorRow, cursorCol)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2 py-1.5 text-[11px] font-medium hover:border-[#ec4899]"
                    >
                      <FileSpreadsheet className="h-3 w-3 text-[#ec4899]" />
                      <span>Totalisation</span>
                    </button>
                  </div>
                </div>

                {/* Exports */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#a8a8a8] uppercase">
                    Exports directs
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['word_doc', 'csv', 'markdown'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => {
                          if (!activeTable) return;
                          const exp = exportTableToFormat(activeTable, fmt);
                          triggerFileDownload(exp.filename, exp.mimeType, exp.content);
                        }}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2 py-1.5 text-[11px] font-semibold hover:border-[#ec4899]"
                      >
                        <Download className="h-3 w-3 text-[#ec4899]" />
                        <span>{fmt === 'word_doc' ? 'Word' : fmt.toUpperCase()}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {sidebarTab === 'rag' && (
              <div className="space-y-3">
                <div className="text-[11px] font-semibold text-[#a8a8a8] uppercase">
                  Base de connaissances RAG (n8n / Pinecone)
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void queryRag(ragInput);
                  }}
                  className="flex gap-1.5"
                >
                  <input
                    type="text"
                    value={ragInput}
                    onChange={(e) => setRagInput(e.target.value)}
                    placeholder="Ex: Nature Mouvement, CTR X, Frap..."
                    className="min-w-0 flex-1 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-2.5 py-1.5 text-xs text-[#f5f5f5] focus:border-[#ec4899] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={ragLoading}
                    aria-label="Rechercher dans RAG"
                    className="inline-flex items-center justify-center rounded-lg bg-[#ec4899] px-2.5 py-1.5 text-white hover:bg-[#db2777]"
                  >
                    <Search className="h-3.5 w-3.5" />
                  </button>
                </form>

                {ragResult && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-[#a8a8a8]">
                      <span className="inline-flex items-center gap-1">
                        <Database className="h-3 w-3 text-[#ec4899]" />
                        <span>
                          Source :{' '}
                          {ragResult.source === 'n8n-pinecone'
                            ? 'n8n Pinecone Live'
                            : 'Index E-audit local'}
                        </span>
                      </span>
                      <span className="tabular-nums">{ragResult.matches.length} résultat(s)</span>
                    </div>

                    {ragResult.matches.map((m, idx) => (
                      <div
                        key={`${m.title}-${idx}`}
                        className="rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] p-2.5 space-y-1.5"
                      >
                        <div className="text-[10px] font-bold text-[#ec4899] uppercase">
                          {m.category}
                        </div>
                        <div className="font-semibold text-[#f5f5f5]">{m.title}</div>
                        <p className="text-[11px] leading-snug text-[#d4d4d4]">{m.snippet}</p>
                        {m.commandExample && (
                          <button
                            type="button"
                            onClick={() => setCommandInput(m.commandExample!)}
                            className="inline-flex items-center gap-1 rounded border border-[#2c2c2c] bg-[#141414] px-2 py-1 text-[10px] font-semibold text-[#ec4899] hover:border-[#ec4899]"
                          >
                            <Terminal className="h-3 w-3" />
                            <span>Insérer cette commande</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Colonne Droite : Chat Livrables, Tables Interactives & Zone de Saisie */}
        <div className="flex min-h-0 flex-col overflow-hidden">
          {statusToast && (
            <div className="flex items-center justify-between gap-2 border-b border-[#2c2c2c] bg-[#141414] px-4 py-2 text-xs text-emerald-300">
              <span className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>{statusToast}</span>
              </span>
              <button
                type="button"
                onClick={clearToast}
                className="text-[11px] text-[#a8a8a8] hover:text-white"
              >
                Fermer
              </button>
            </div>
          )}

          {/* Zone Messages & Tables */}
          <div
            id="hero-atelier-feed"
            className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-5"
          >
            {state.messages.map((msg) => (
              <div
                key={msg.id}
                data-eaudit-message-id={msg.id}
                data-eaudit-table={msg.tables.length > 0 ? 'true' : undefined}
                className={`message-item space-y-3 ${
                  msg.role === 'user'
                    ? 'ml-auto max-w-3xl rounded-xl border border-[#2c2c2c] bg-[#141414]/70 p-3.5'
                    : 'w-full'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#a8a8a8]">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#ec4899] uppercase">
                      {msg.role === 'user' ? 'Commande envoyée' : 'Livrable E-audit'}
                    </span>
                    {msg.commandMeta?.softwareLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {msg.commandMeta.softwareLabel} / {msg.commandMeta.stepLabel} (
                          {msg.commandMeta.modeLabel})
                        </span>
                      </>
                    )}
                  </div>
                  <span className="font-mono tabular-nums">{msg.timestamp}</span>
                </div>

                <div
                  className={
                    msg.role === 'user'
                      ? 'whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#e5e5e5]'
                      : 'text-sm leading-relaxed text-[#d4d4d4]'
                  }
                >
                  {msg.text}
                </div>

                {/* Tables du message */}
                {msg.tables.map((table) => {
                  const isTableSelected = state.activeTableId === table.id;
                  return (
                    <div
                      key={table.id}
                      onClick={() => selectActiveTable(table.id)}
                      className={`eaudit-deliverable-sheet overflow-hidden rounded-xl border shadow-sm transition-shadow ${
                        isTableSelected ? 'ring-2 ring-[#ec4899]/70' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-800">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#72081D]">
                              {table.title}
                            </span>
                            {table.subtitle && (
                              <span className="text-[11px] text-slate-500">
                                · {table.subtitle}
                              </span>
                            )}
                          </div>
                          {table.lastAction && (
                            <div className="text-[11px] font-medium text-emerald-700">
                              {table.lastAction}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openVisualContextMenu(table.id, 0, 0, 'base');
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:border-[#72081D] hover:text-[#72081D]"
                          >
                            <MousePointerClick className="h-3 w-3" />
                            <span>Menu contextuel (clic droit)</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openVisualContextMenu(table.id, 0, 0, 'templates');
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#72081D]"
                          >
                            <FileText className="h-3 w-3" />
                            <span>Templates</span>
                          </button>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table
                          data-table-id={table.id}
                          data-stable-table-id={table.id}
                          data-eaudit-table="true"
                          className="w-full border-collapse text-left text-xs"
                        >
                          <thead className="eaudit-thead-primary">
                            <tr>
                              {table.headers.map((h, hIdx) => {
                                const isColHeaderSelected =
                                  state.cursor?.tableId === table.id &&
                                  state.cursor?.selectionMode === 'column' &&
                                  state.cursor?.col === hIdx;
                                return (
                                  <th
                                    key={`${table.id}-h-${hIdx}`}
                                    className={`border px-3 py-2 font-semibold whitespace-nowrap transition-colors ${
                                      isColHeaderSelected
                                        ? 'bg-[#ec4899] text-white ring-2 ring-inset ring-white/80'
                                        : ''
                                    }`}
                                  >
                                    {h}
                                  </th>
                                );
                              })}
                            </tr>
                          </thead>
                          <tbody className="eaudit-tbody-divider divide-y">
                            {table.rows.map((rowVals, rIdx) => {
                              const isRowSelected =
                                state.cursor?.tableId === table.id &&
                                state.cursor?.selectionMode === 'row' &&
                                state.cursor?.row === rIdx;
                              return (
                              <tr
                                key={`${table.id}-r-${rIdx}`}
                                className={`eaudit-tbody-row ${
                                  isRowSelected ? 'bg-pink-50/90 ring-2 ring-inset ring-[#ec4899]/70' : ''
                                }`}
                              >
                                {table.headers.map((_, cIdx) => {
                                  const cellVal = rowVals[cIdx] ?? '';
                                  const isColSelected =
                                    state.cursor?.tableId === table.id &&
                                    state.cursor?.selectionMode === 'column' &&
                                    state.cursor?.col === cIdx;
                                  const isExactCursorCell =
                                    state.cursor?.tableId === table.id &&
                                    state.cursor?.row === rIdx &&
                                    state.cursor?.col === cIdx;
                                  const showBadgeHere =
                                    isExactCursorCell &&
                                    ((state.cursor?.selectionMode !== 'row' &&
                                      state.cursor?.selectionMode !== 'column') ||
                                      (state.cursor?.selectionMode === 'row' && cIdx === 0) ||
                                      (state.cursor?.selectionMode === 'column' && rIdx === 0));
                                  const isHighlighted =
                                    isExactCursorCell || isRowSelected || isColSelected;
                                  const isEditingHere =
                                    editingCell?.tableId === table.id &&
                                    editingCell.row === rIdx &&
                                    editingCell.col === cIdx;

                                  return (
                                    <td
                                      key={`${table.id}-r-${rIdx}-c-${cIdx}`}
                                      onClick={() =>
                                        void highlightCell(table.id, rIdx, cIdx)
                                      }
                                      onDoubleClick={() =>
                                        handleCellDoubleClick(table, rIdx, cIdx, cellVal)
                                      }
                                      onContextMenu={(e) =>
                                        handleRightClickCell(e, table, rIdx, cIdx)
                                      }
                                      title="Double-cliquez pour modifier ou clic droit pour ouvrir le menu contextuel"
                                      className={`eaudit-cell-border eaudit-cell-text relative border px-3 py-2 align-top transition-colors ${
                                        cIdx === 0 ? 'font-semibold tabular-nums' : ''
                                      } ${
                                        isExactCursorCell
                                          ? 'bg-pink-50 ring-2 ring-inset ring-[#ec4899]'
                                          : isHighlighted
                                            ? 'bg-pink-50/75'
                                            : 'cursor-pointer'
                                      }`}
                                    >
                                      {showBadgeHere && (
                                        <span
                                          data-virtual-cursor="true"
                                          className="mb-1 inline-flex items-center gap-1 rounded bg-[#ec4899] px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm"
                                        >
                                          <MousePointerClick className="h-2.5 w-2.5" />
                                          <span>
                                            {state.cursor?.note || 'Curseur Gemini Live'}
                                          </span>
                                        </span>
                                      )}

                                      {isEditingHere ? (
                                        <input
                                          autoFocus
                                          type="text"
                                          value={editingCell.draft}
                                          onChange={(e) =>
                                            setEditingCell((prev) =>
                                              prev ? { ...prev, draft: e.target.value } : null
                                            )
                                          }
                                          onBlur={() => void commitInlineEdit()}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') void commitInlineEdit();
                                            if (e.key === 'Escape') setEditingCell(null);
                                          }}
                                          className="w-full min-w-[110px] rounded border border-[#ec4899] bg-white px-1.5 py-0.5 text-xs text-slate-900 focus:outline-none"
                                        />
                                      ) : (
                                        <div className="whitespace-pre-wrap break-words">
                                          {cellVal || (
                                            <span className="text-slate-300 italic">—</span>
                                          )}
                                        </div>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                              );
                            })}

                            {table.totalRow && (
                              <tr
                                data-eaudit-total-row="true"
                                className="bg-slate-100 font-bold text-slate-900"
                              >
                                {table.totalRow.map((val, tIdx) => (
                                  <td
                                    key={`${table.id}-tot-${tIdx}`}
                                    className="border-t-2 border-[#72081D] px-3 py-2 tabular-nums"
                                  >
                                    {val}
                                  </td>
                                ))}
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>

                      {(table.schemaSummary || table.crossRefNote) && (
                        <div className="space-y-1 border-t border-slate-200 bg-slate-50 px-3.5 py-2 text-[11px] text-slate-700">
                          {table.schemaSummary && (
                            <div>
                              <strong className="text-[#72081D]">Schéma de calcul :</strong>{' '}
                              {table.schemaSummary}
                            </div>
                          )}
                          {table.crossRefNote && (
                            <div>
                              <strong className="text-[#72081D]">Cross-réf :</strong>{' '}
                              {table.crossRefNote}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
            <div ref={feedEndRef} />
          </div>

          {/* Zone de saisie des commandes + Bouton Rédiger avec Gemini Live */}
          <div
            data-demo-id="spec-zone-saisie"
            className="border-t border-[#2c2c2c] bg-[#141414]/80 p-3.5 sm:px-5"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#a8a8a8] uppercase">
                <Terminal className="h-3.5 w-3.5 text-[#ec4899]" />
                <span>Zone de saisie des commandes E-audit</span>
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => askGeminiDraftCommand(state.commandInput)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#ec4899] bg-[#ec4899]/15 px-3 py-1 text-[11px] font-bold text-[#f5f5f5] transition-colors hover:bg-[#ec4899] hover:text-white whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#ec4899]" />
                  <span>
                    {liveEnabled && connectionState === 'connected'
                      ? 'Optimiser la commande avec Gemini Live'
                      : 'Rédiger ma commande avec Gemini Live'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCommandInput('')}
                  title="Vider la zone de saisie"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#2c2c2c] px-2 py-1 text-[11px] text-[#a8a8a8] hover:border-[#ec4899] hover:text-white"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Effacer</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <textarea
                rows={3}
                aria-label="Zone de saisie des commandes E-audit"
                value={state.commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder="[Command] = Programme de travail&#10;[Processus] = Sécurité de la trésorerie caisse&#10;[Nb de lignes] = 15"
                className="min-h-[76px] flex-1 resize-y rounded-xl border border-[#2c2c2c] bg-[#0d0d0d] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#f5f5f5] placeholder:text-[#737373] focus:border-[#ec4899] focus:outline-none"
              />
              <button
                type="button"
                disabled={!state.commandInput.trim()}
                onClick={() => void sendCommand()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ec4899] px-5 py-3 text-xs font-bold text-white transition-colors hover:bg-[#db2777] disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Envoyer la commande</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Menu contextuel n°2 (Templates Doc & Multi-onglets) */}
      <AtelierTemplateContextMenu
        isOpen={templateMenu.open}
        position={{ x: templateMenu.x, y: templateMenu.y }}
        onClose={closeVisualContextMenu}
        onSwitchToBaseMenu={() => switchVisualContextMenu('base')}
        onImport={handleTemplateImport}
        onExport={handleTemplateExport}
        onExportIntegrale={() => {
          void window.eauditMissionTemplatesAPI?.exportMissionStepsIntegrale?.(null);
        }}
        onDeleteStep={() => {
          const fakeEl = document.querySelector<HTMLTableElement>(
            `table[data-table-id="${templateMenu.tableId || targetTableId}"]`
          );
          void window.eauditMissionTemplatesAPI?.deleteMissionStep?.(fakeEl ?? null);
        }}
        onDeleteAllIntegrale={() => {
          void window.eauditMissionTemplatesAPI?.deleteAllMissionStepsIntegrale?.(null);
        }}
      />
    </div>
  );
}
