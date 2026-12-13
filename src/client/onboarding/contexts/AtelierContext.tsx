import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AtelierScreenMode,
  AtelierState,
  AtelierTable,
  AtelierTableAction,
} from '../types/atelier';
import {
  applyAtelierTableAction,
  buildScreenPresetState,
  createInitialAtelierState,
  findDemarrerSelection,
  generateDeliverableFromCommand,
} from '../utils/atelierFixtures';
import { registerAtelierBridgeHandlers } from '../utils/atelierTemplatesBridge';

export interface RagSearchResult {
  source: 'n8n-pinecone' | 'local-grounded-fallback';
  query: string;
  matches: {
    title: string;
    category: string;
    snippet: string;
    score: number;
    commandExample?: string;
  }[];
  answerHint: string;
  webhookConfigured: boolean;
}

interface TemplateMenuUiState {
  open: boolean;
  x: number;
  y: number;
  tableId: string;
  row: number;
  col: number;
}

interface AtelierContextValue {
  state: AtelierState;
  activeTable: AtelierTable | null;
  allTables: AtelierTable[];
  templateMenu: TemplateMenuUiState;
  statusToast: string | null;
  ragResult: RagSearchResult | null;
  ragLoading: boolean;

  setScreen: (screen: AtelierScreenMode) => Promise<void>;
  selectDemarrer: (
    softwareId?: string,
    phaseId?: string,
    stepId?: string,
    modeId?: string,
    executeNow?: boolean
  ) => Promise<void>;
  setCommandInput: (text: string) => void;
  sendCommand: (overrideText?: string) => Promise<void>;
  selectActiveTable: (tableId: string) => void;
  highlightCell: (tableId: string, row: number, col: number, note?: string) => Promise<void>;
  updateCell: (tableId: string, row: number, col: number, value: string) => Promise<void>;
  runTableAction: (
    tableId: string,
    action: AtelierTableAction,
    row?: number,
    col?: number,
    options?: { columnName?: string; sampleSize?: number }
  ) => Promise<void>;

  openVisualContextMenu: (
    tableId: string,
    row?: number,
    col?: number,
    variant?: 'base' | 'templates',
    coords?: { x: number; y: number }
  ) => void;
  switchVisualContextMenu: (variant?: 'base' | 'templates') => void;
  closeVisualContextMenu: () => void;

  queryRag: (query: string) => Promise<RagSearchResult | null>;
  clearToast: () => void;
}

const AtelierContext = createContext<AtelierContextValue | null>(null);

function findDomCellElement(
  tableId: string,
  row: number,
  col: number
): { tableEl: HTMLTableElement | null; cellEl: HTMLTableCellElement | null } {
  if (typeof document === 'undefined') return { tableEl: null, cellEl: null };
  const tableEl = document.querySelector<HTMLTableElement>(
    `table[data-table-id="${tableId}"], table[data-stable-table-id="${tableId}"]`
  );
  if (!tableEl) return { tableEl: null, cellEl: null };
  const bodyRows = tableEl.querySelectorAll<HTMLTableRowElement>(
    'tbody tr:not([data-eaudit-total-row="true"])'
  );
  const tr = bodyRows[Math.max(0, Math.min(row, bodyRows.length - 1))];
  if (!tr) return { tableEl, cellEl: null };
  const cells = tr.querySelectorAll<HTMLTableCellElement>('td, th');
  const cellEl = cells[Math.max(0, Math.min(col, cells.length - 1))] ?? null;
  return { tableEl, cellEl };
}

export function AtelierProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AtelierState>(() => createInitialAtelierState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const [templateMenu, setTemplateMenu] = useState<TemplateMenuUiState>({
    open: false,
    x: 160,
    y: 160,
    tableId: '',
    row: 0,
    col: 0,
  });
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [ragResult, setRagResult] = useState<RagSearchResult | null>(null);
  const [ragLoading, setRagLoading] = useState(false);

  const showToast = useCallback((msg: string) => {
    setStatusToast(msg);
  }, []);

  useEffect(() => {
    if (!statusToast) return;
    const t = window.setTimeout(() => setStatusToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [statusToast]);

  const persistStateToServer = useCallback(async (nextState: AtelierState) => {
    try {
      await fetch('/api/atelier/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: nextState }),
      });
    } catch {
      // Ignore transient network errors
    }
  }, []);

  // Load authoritative state from server on mount
  useEffect(() => {
    let cancelled = false;
    fetch('/api/atelier/state')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.ok && data.state) {
          setState(data.state as AtelierState);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const allTables: AtelierTable[] = state.messages.flatMap((m) => m.tables || []);
  const activeTable =
    allTables.find((t) => t.id === state.activeTableId) ??
    allTables.find((t) => t.kind === 'data') ??
    allTables[0] ??
    null;

  const openVisualContextMenu = useCallback(
    (
      tableId: string,
      row = 0,
      col = 0,
      variant: 'base' | 'templates' = 'base',
      coords?: { x: number; y: number }
    ) => {
      const targetId = tableId || stateRef.current.activeTableId;
      const { tableEl, cellEl } = findDomCellElement(targetId, row, col);
      let x = coords?.x ?? 260;
      let y = coords?.y ?? 220;

      if (!coords && (cellEl || tableEl)) {
        const rect = (cellEl ?? tableEl)!.getBoundingClientRect();
        x = Math.min(window.innerWidth - 310, Math.max(16, rect.right + 8));
        y = Math.min(window.innerHeight - 360, Math.max(16, rect.top));
      }

      if (cellEl) {
        cellEl.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      }

      if (variant === 'templates') {
        window.contextualMenuManager?.hideMenu?.();
        setTemplateMenu({
          open: true,
          x,
          y,
          tableId: targetId,
          row,
          col,
        });
      } else {
        setTemplateMenu((prev) => ({ ...prev, open: false }));
        if (window.contextualMenuManager) {
          window.contextualMenuManager.openMenuAt({
            table: tableEl,
            cell: cellEl,
            x,
            y,
            onSwitchBack: () => {
              setTemplateMenu({
                open: true,
                x,
                y,
                tableId: targetId,
                row,
                col,
              });
            },
          });
        }
      }

      setState((prev) => ({
        ...prev,
        activeTableId: targetId,
        cursor: {
          tableId: targetId,
          row,
          col,
          note: `Menu ${variant === 'templates' ? 'Templates' : 'Actions table'} ouvert`,
          updatedAt: Date.now(),
        },
        contextMenu: {
          open: true,
          variant,
          tableId: targetId,
          row,
          col,
          x,
          y,
        },
      }));
    },
    []
  );

  const switchVisualContextMenu = useCallback(
    (forcedVariant?: 'base' | 'templates') => {
      const current = stateRef.current.contextMenu;
      const targetVariant =
        forcedVariant ?? (current?.variant === 'templates' ? 'base' : 'templates');
      const tableId = current?.tableId || stateRef.current.activeTableId;
      const row = current?.row ?? stateRef.current.cursor?.row ?? 0;
      const col = current?.col ?? stateRef.current.cursor?.col ?? 0;
      const coords =
        typeof current?.x === 'number' && typeof current?.y === 'number'
          ? { x: current.x, y: current.y }
          : undefined;
      openVisualContextMenu(tableId, row, col, targetVariant, coords);
    },
    [openVisualContextMenu]
  );

  const closeVisualContextMenu = useCallback(() => {
    window.contextualMenuManager?.hideMenu?.();
    setTemplateMenu((prev) => ({ ...prev, open: false }));
    setState((prev) => ({ ...prev, contextMenu: null }));
  }, []);

  // Listen to custom events from menu.js (`eaudit:switch-to-template-menu`) and WebSocket MCP sync
  useEffect(() => {
    const onSwitchToTemplate = (ev: Event) => {
      const detail = (ev as CustomEvent<{
        x?: number;
        y?: number;
        table?: HTMLTableElement | null;
        row?: number;
        col?: number;
      }>).detail;
      const tableId =
        detail?.table?.dataset?.tableId ||
        detail?.table?.dataset?.stableTableId ||
        stateRef.current.activeTableId;
      setTemplateMenu({
        open: true,
        x: detail?.x ?? 200,
        y: detail?.y ?? 180,
        tableId,
        row: detail?.row ?? 0,
        col: detail?.col ?? 0,
      });
    };

    const onAtelierSync = (ev: Event) => {
      const incoming = (ev as CustomEvent<AtelierState>).detail;
      if (incoming && Array.isArray(incoming.messages)) {
        setState(incoming);
      }
    };

    const onMcpUiEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<{ name: string; args: Record<string, unknown> }>).detail;
      if (!detail) return;
      if (detail.name === 'atelier_sync_ui') {
        const nextState = detail.args?.state as AtelierState | undefined;
        if (nextState) {
          setState(nextState);
          if (detail.args?.scrollToCursor && nextState.cursor) {
            const c = nextState.cursor;
            window.setTimeout(() => {
              const { tableEl, cellEl } = findDomCellElement(c.tableId, c.row, c.col);
              if (c.selectionMode === 'row' && cellEl) {
                cellEl.closest('tr')?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
              } else if (c.selectionMode === 'column' && tableEl) {
                const headCell = tableEl.querySelectorAll('thead th')[c.col];
                (headCell ?? cellEl)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
              } else {
                cellEl?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
              }
            }, 80);
          }
        }
      } else if (detail.name === 'context_menu_open') {
        const nextState = detail.args?.state as AtelierState | undefined;
        if (nextState) setState(nextState);
        const tableId = String(detail.args?.tableId || stateRef.current.activeTableId);
        const row = Number(detail.args?.row) || 0;
        const col = Number(detail.args?.col) || 0;
        const variant = detail.args?.variant === 'templates' ? 'templates' : 'base';
        window.setTimeout(() => {
          openVisualContextMenu(tableId, row, col, variant);
        }, 60);
      } else if (detail.name === 'context_menu_switch') {
        const nextState = detail.args?.state as AtelierState | undefined;
        if (nextState) setState(nextState);
        const variant = detail.args?.variant === 'base' ? 'base' : 'templates';
        window.setTimeout(() => {
          switchVisualContextMenu(variant);
        }, 60);
      } else if (detail.name === 'context_menu_close') {
        closeVisualContextMenu();
      }
    };

    window.addEventListener('eaudit:switch-to-template-menu', onSwitchToTemplate);
    window.addEventListener('eaudit:atelier-sync', onAtelierSync);
    window.addEventListener('eaudit:mcp-ui-dispatch', onMcpUiEvent);
    return () => {
      window.removeEventListener('eaudit:switch-to-template-menu', onSwitchToTemplate);
      window.removeEventListener('eaudit:atelier-sync', onAtelierSync);
      window.removeEventListener('eaudit:mcp-ui-dispatch', onMcpUiEvent);
    };
  }, [closeVisualContextMenu, openVisualContextMenu, switchVisualContextMenu]);

  // Register menu.js & TemplateChatContextMenu bridge handlers
  useEffect(() => {
    const cleanupBridge = registerAtelierBridgeHandlers({
      onSyncTableFromDom: (tableId, headers, rows) => {
        setState((prev) => {
          const next: AtelierState = {
            ...prev,
            lastUpdatedAt: Date.now(),
            messages: prev.messages.map((m) => ({
              ...m,
              tables: m.tables.map((t) =>
                t.id === tableId ? { ...t, headers, rows, lastAction: 'Modifiée via menu contextuel' } : t
              ),
            })),
          };
          void persistStateToServer(next);
          return next;
        });
      },
      onImportTables: (importedTables) => {
        setState((prev) => {
          const ts = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
          const next: AtelierState = {
            ...prev,
            activeTableId: importedTables[0]?.id ?? prev.activeTableId,
            lastUpdatedAt: Date.now(),
            messages: [
              ...prev.messages,
              {
                id: `msg-import-${Date.now()}`,
                role: 'assistant',
                text: `Template importé (${importedTables.length} table(s)).`,
                timestamp: ts,
                tables: importedTables,
              },
            ],
          };
          void persistStateToServer(next);
          return next;
        });
        showToast(`${importedTables.length} table(s) importée(s) dans l’Atelier`);
      },
      onDeleteTable: (tableId) => {
        let deletedTitle = tableId;
        let remaining = 0;
        setState((prev) => {
          const nextMsgs = prev.messages
            .map((m) => {
              const filtered = m.tables.filter((t) => {
                if (t.id === tableId) {
                  deletedTitle = t.title;
                  return false;
                }
                return true;
              });
              remaining += filtered.length;
              return { ...m, tables: filtered };
            })
            .filter((m) => m.tables.length > 0 || m.role === 'user');
          const next: AtelierState = { ...prev, messages: nextMsgs, lastUpdatedAt: Date.now() };
          void persistStateToServer(next);
          return next;
        });
        return { remaining, deletedTitle };
      },
      onDeleteAllNonCouverture: () => {
        let deletedCount = 0;
        setState((prev) => {
          const nextMsgs = prev.messages
            .map((m) => {
              const kept = m.tables.filter((t) => {
                const isCouv = t.id.includes('couv') || t.title.toLowerCase().includes('couverture');
                if (!isCouv) deletedCount++;
                return isCouv;
              });
              return { ...m, tables: kept };
            })
            .filter((m) => m.tables.length > 0 || m.role === 'user');
          const next: AtelierState = { ...prev, messages: nextMsgs, lastUpdatedAt: Date.now() };
          void persistStateToServer(next);
          return next;
        });
        return deletedCount;
      },
      getAllTables: () => stateRef.current.messages.flatMap((m) => m.tables || []),
    });
    return cleanupBridge;
  }, [persistStateToServer, showToast]);

  const setScreen = useCallback(
    async (screen: AtelierScreenMode) => {
      closeVisualContextMenu();
      const preset = buildScreenPresetState(screen);
      setState((prev) => {
        const next: AtelierState = {
          ...prev,
          ...preset,
          contextMenu: null,
          lastUpdatedAt: Date.now(),
        };
        void persistStateToServer(next);
        return next;
      });
    },
    [closeVisualContextMenu, persistStateToServer]
  );

  const selectDemarrer = useCallback(
    async (
      softwareId?: string,
      phaseId?: string,
      stepId?: string,
      modeId?: string,
      executeNow = false
    ) => {
      const { software, phase, step, mode } = findDemarrerSelection(
        softwareId ?? stateRef.current.selectedSoftwareId,
        phaseId,
        stepId,
        modeId
      );

      setState((prev) => {
        const next: AtelierState = {
          ...prev,
          selectedSoftwareId: software.id,
          selectedPhaseId: phase.id,
          selectedStepId: step.id,
          selectedModeId: mode.id,
          commandInput: mode.command,
          lastUpdatedAt: Date.now(),
        };

        if (executeNow) {
          const ts = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
          const { message: assistantMsg, preferredScreen } = generateDeliverableFromCommand(
            mode.command,
            {
              softwareLabel: software.label,
              phaseLabel: phase.label,
              stepLabel: step.label,
              modeLabel: mode.label,
            }
          );
          const firstData =
            assistantMsg.tables.find((t) => t.kind === 'data') ?? assistantMsg.tables[0];
          next.screen = preferredScreen;
          next.activeTableId = firstData?.id ?? next.activeTableId;
          next.messages = [
            ...prev.messages,
            {
              id: `msg-u-${Date.now()}`,
              role: 'user',
              text: mode.command,
              timestamp: ts,
              commandMeta: {
                softwareLabel: software.label,
                phaseLabel: phase.label,
                stepLabel: step.label,
                modeLabel: mode.label,
              },
              tables: [],
            },
            assistantMsg,
          ];
        }

        void persistStateToServer(next);
        return next;
      });
    },
    [persistStateToServer]
  );

  const setCommandInput = useCallback((text: string) => {
    setState((prev) => ({
      ...prev,
      commandInput: text,
      lastUpdatedAt: Date.now(),
    }));
  }, []);

  const sendCommand = useCallback(
    async (overrideText?: string) => {
      const cmd = (overrideText ?? stateRef.current.commandInput).trim();
      if (!cmd) return;
      const { software, phase, step, mode } = findDemarrerSelection(
        stateRef.current.selectedSoftwareId,
        stateRef.current.selectedPhaseId,
        stateRef.current.selectedStepId,
        stateRef.current.selectedModeId
      );
      const ts = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      const { message: assistantMsg, preferredScreen } = generateDeliverableFromCommand(cmd, {
        softwareLabel: software.label,
        phaseLabel: phase.label,
        stepLabel: step.label,
        modeLabel: mode.label,
      });
      const firstData = assistantMsg.tables.find((t) => t.kind === 'data') ?? assistantMsg.tables[0];

      setState((prev) => {
        const next: AtelierState = {
          ...prev,
          screen: preferredScreen,
          commandInput: cmd,
          activeTableId: firstData?.id ?? prev.activeTableId,
          cursor: firstData
            ? {
                tableId: firstData.id,
                row: 0,
                col: 0,
                note: 'Nouveau livrable généré',
                updatedAt: Date.now(),
              }
            : prev.cursor,
          messages: [
            ...prev.messages,
            {
              id: `msg-u-${Date.now()}`,
              role: 'user',
              text: cmd,
              timestamp: ts,
              commandMeta: {
                softwareLabel: software.label,
                phaseLabel: phase.label,
                stepLabel: step.label,
                modeLabel: mode.label,
              },
              tables: [],
            },
            assistantMsg,
          ],
          lastUpdatedAt: Date.now(),
        };
        void persistStateToServer(next);
        return next;
      });
      showToast('Commande exécutée et livrable généré');
    },
    [persistStateToServer, showToast]
  );

  const selectActiveTable = useCallback((tableId: string) => {
    setState((prev) => ({
      ...prev,
      activeTableId: tableId,
      lastUpdatedAt: Date.now(),
    }));
  }, []);

  const highlightCell = useCallback(
    async (tableId: string, row: number, col: number, note?: string) => {
      setState((prev) => {
        const next: AtelierState = {
          ...prev,
          activeTableId: tableId,
          cursor: {
            tableId,
            row,
            col,
            note: note || `Ligne ${row + 1}, Colonne ${col + 1}`,
            updatedAt: Date.now(),
          },
          lastUpdatedAt: Date.now(),
        };
        void persistStateToServer(next);
        return next;
      });
    },
    [persistStateToServer]
  );

  const updateCell = useCallback(
    async (tableId: string, row: number, col: number, value: string) => {
      setState((prev) => {
        const next: AtelierState = {
          ...prev,
          activeTableId: tableId,
          cursor: {
            tableId,
            row,
            col,
            note: `Modifié : ${value}`,
            updatedAt: Date.now(),
          },
          messages: prev.messages.map((m) => ({
            ...m,
            tables: m.tables.map((t) => {
              if (t.id !== tableId) return t;
              return {
                ...t,
                rows: t.rows.map((r, rIdx) =>
                  rIdx === row ? r.map((c, cIdx) => (cIdx === col ? value : c)) : r
                ),
              };
            }),
          })),
          lastUpdatedAt: Date.now(),
        };
        void persistStateToServer(next);
        return next;
      });
    },
    [persistStateToServer]
  );

  const runTableAction = useCallback(
    async (
      tableId: string,
      action: AtelierTableAction,
      row = 0,
      col = 0,
      options?: { columnName?: string; sampleSize?: number }
    ) => {
      let summaryMsg = '';
      setState((prev) => {
        const next: AtelierState = {
          ...prev,
          activeTableId: tableId,
          messages: prev.messages.map((m) => ({
            ...m,
            tables: m.tables.map((t) => {
              if (t.id !== tableId) return t;
              const { updatedTable, summary } = applyAtelierTableAction(
                t,
                action,
                row,
                col,
                options
              );
              summaryMsg = summary;
              return updatedTable;
            }),
          })),
          lastUpdatedAt: Date.now(),
        };
        void persistStateToServer(next);
        return next;
      });
      if (summaryMsg) showToast(summaryMsg);
    },
    [persistStateToServer, showToast]
  );

  const queryRag = useCallback(async (query: string) => {
    const q = query.trim();
    if (!q) return null;
    setRagLoading(true);
    try {
      const resp = await fetch('/api/rag/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, topK: 5 }),
      });
      if (!resp.ok) return null;
      const data = (await resp.json()) as RagSearchResult & { ok?: boolean };
      setRagResult(data);
      return data;
    } catch {
      return null;
    } finally {
      setRagLoading(false);
    }
  }, []);

  return (
    <AtelierContext.Provider
      value={{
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
        clearToast: () => setStatusToast(null),
      }}
    >
      {children}
    </AtelierContext.Provider>
  );
}

export function useAtelier(): AtelierContextValue {
  const ctx = useContext(AtelierContext);
  if (!ctx) {
    throw new Error('useAtelier doit être utilisé dans un AtelierProvider');
  }
  return ctx;
}
