import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  Loader2,
  MessageSquare,
  PanelLeftClose,
  Send,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import { useGeminiLive } from '../../contexts/GeminiLiveContext';
import type { GeneratedCommand } from '../../types/execution';
import {
  executeDomTableMutation,
  exportDomTableContent,
  findDomTableAndCell,
  highlightDomCell,
  listDomTables,
  scrollDomToTarget,
  selectDomColumn,
  selectDomRow,
  updateDomCellValue,
} from '../../utils/atelierDomMcpAdapter';
import { mergeCommandRubriques } from '../../utils/atelierFixtures';
import { triggerFileDownload } from '../../utils/atelierTemplatesBridge';
import { initializeScreenMode } from '../../utils/screenManager';
import {
  AtelierTemplateContextMenu,
  type TemplateMenuDesignMode,
  type TemplateMenuImportFormat,
} from '../atelier/AtelierTemplateContextMenu';
import { BrandMark } from './BrandMark';
import {
  ContextMenuSidebar,
  type ContextMenuSidebarTab,
} from './ContextMenuSidebar';
import DemarrerMenu from './DemarrerMenu';
import { MarkdownMessage } from './MarkdownMessage';
import ScreenSelector from './ScreenSelector';

export interface ExecutionChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  metadata?: {
    format?: string;
    caseName?: string;
    routeKey?: string;
    endpoint?: string;
  };
}

interface CommandExecutionViewProps {
  commands: GeneratedCommand[];
  n8nBaseUrl?: string;
  isDark?: boolean;
  defaultCommandsOpen?: boolean;
  onBackToCommands: () => void;
}

const SESSION_CHAT_KEY = 'eaudit_atelier_execution_chat_v1';

function formatClock(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const CommandExecutionView: React.FC<CommandExecutionViewProps> = ({
  commands,
  n8nBaseUrl = 'https://2dl3ntnj.rpcld.co',
  isDark = false,
  defaultCommandsOpen = false,
  onBackToCommands,
}) => {
  const { askGeminiDraftCommand } = useGeminiLive();

  const [messages, setMessages] = useState<ExecutionChatMessage[]>(() => {
    try {
      const saved = window.sessionStorage.getItem(SESSION_CHAT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed as ExecutionChatMessage[];
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedCmdIdx, setCopiedCmdIdx] = useState<number | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [mcpNotice, setMcpNotice] = useState<string | null>(null);

  const [commandsPanelOpen, setCommandsPanelOpen] = useState<boolean>(Boolean(defaultCommandsOpen));
  const [contextSidebarOpen, setContextSidebarOpen] = useState<boolean>(false);
  const [composerFocused, setComposerFocused] = useState<boolean>(false);
  const [contextSidebarTab, setContextSidebarTab] = useState<ContextMenuSidebarTab>('base');
  const [contextHighlight, setContextHighlight] = useState<{
    actionId: string | null;
    banner: string | null;
    source: 'mcp' | 'user' | null;
  }>({ actionId: null, banner: null, source: null });
  const [contextTableMeta, setContextTableMeta] = useState<{
    tableId?: string;
    tableTitle: string;
    hasTable: boolean;
    rowCount: number;
    colCount: number;
    row: number;
    col: number;
    header?: string;
  }>({
    tableTitle: 'Aucune table active',
    hasTable: false,
    rowCount: 0,
    colCount: 0,
    row: 0,
    col: 0,
  });

  const [templateMenu, setTemplateMenu] = useState<{
    open: boolean;
    x: number;
    y: number;
    tableId?: string;
    row: number;
    col: number;
  }>({ open: false, x: 240, y: 200, row: 0, col: 0 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const composerSectionRef = useRef<HTMLElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef(input);
  inputRef.current = input;
  const sendingRef = useRef(sending);
  sendingRef.current = sending;
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const lastTablePosRef = useRef<{ tableId?: string; row: number; col: number }>({
    row: 0,
    col: 0,
  });

  const isComposerExpanded = composerFocused || Boolean(input.trim());

  useEffect(() => {
    if (!composerFocused) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        composerSectionRef.current &&
        !composerSectionRef.current.contains(e.target as Node)
      ) {
        setComposerFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [composerFocused]);

  useEffect(() => {
    if (defaultCommandsOpen) {
      setCommandsPanelOpen(true);
    }
  }, [defaultCommandsOpen]);

  const showMcpNotice = useCallback((text: string) => {
    setMcpNotice(text);
  }, []);

  useEffect(() => {
    if (!mcpNotice) return;
    const t = window.setTimeout(() => setMcpNotice(null), 4500);
    return () => window.clearTimeout(t);
  }, [mcpNotice]);

  useEffect(() => {
    if (!contextHighlight.actionId && !contextHighlight.banner) return;
    const t = window.setTimeout(
      () => setContextHighlight({ actionId: null, banner: null, source: null }),
      4200,
    );
    return () => window.clearTimeout(t);
  }, [contextHighlight]);

  const refreshContextTableMeta = useCallback(
    (tableId?: string, row?: number, col?: number) => {
      const { snapshot, safeRow, safeCol } = findDomTableAndCell(
        rootRef.current,
        tableId ?? lastTablePosRef.current.tableId,
        row ?? lastTablePosRef.current.row,
        col ?? lastTablePosRef.current.col,
      );
      if (!snapshot) {
        setContextTableMeta({
          tableTitle: 'Aucune table active',
          hasTable: false,
          rowCount: 0,
          colCount: 0,
          row: 0,
          col: 0,
        });
        return;
      }
      setContextTableMeta({
        tableId: snapshot.id,
        tableTitle: snapshot.title,
        hasTable: true,
        rowCount: snapshot.rowCount,
        colCount: snapshot.headers.length,
        row: safeRow,
        col: safeCol,
        header: snapshot.headers[safeCol],
      });
    },
    [],
  );

  const triggerContextFeedback = useCallback(
    (
      actionId: string | null,
      banner: string,
      source: 'mcp' | 'user',
      tab?: ContextMenuSidebarTab,
    ) => {
      if (source === 'mcp') {
        setContextSidebarOpen(true);
      }
      if (tab) {
        setContextSidebarTab(tab);
      }
      setContextHighlight({ actionId, banner, source });
    },
    [],
  );

  useEffect(() => {
    initializeScreenMode();
  }, []);

  useEffect(() => {
    window.contextualMenuManager?.forceInit?.();
    const timer = window.setTimeout(() => refreshContextTableMeta(), 80);
    return () => window.clearTimeout(timer);
  }, [messages.length, refreshContextTableMeta]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_CHAT_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // Ignore quota errors
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  // Synchronise le curseur de la barre latérale Menu contextuel quand l'utilisateur clique une cellule de table
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const syncFromEvent = (e: Event) => {
      const target = e.target as HTMLElement | null;
      const cell = target?.closest('td, th') as HTMLTableCellElement | null;
      const table = target?.closest('table') as HTMLTableElement | null;
      if (!table || !cell) return;
      const all = listDomTables(root);
      const snap = all.find((t) => t.tableEl === table);
      if (!snap) return;
      const tr = cell.closest('tr');
      const bodyTrs = Array.from(table.querySelectorAll<HTMLTableRowElement>('tbody tr')).filter(
        (r) => !r.dataset.eauditTotalRow,
      );
      const rIdx = tr ? Math.max(0, bodyTrs.indexOf(tr)) : 0;
      const cIdx = tr ? Math.max(0, Array.from(tr.children).indexOf(cell)) : 0;
      lastTablePosRef.current = { tableId: snap.id, row: rIdx, col: cIdx };
      refreshContextTableMeta(snap.id, rIdx, cIdx);
    };
    root.addEventListener('click', syncFromEvent);
    root.addEventListener('contextmenu', syncFromEvent);
    return () => {
      root.removeEventListener('click', syncFromEvent);
      root.removeEventListener('contextmenu', syncFromEvent);
    };
  }, [refreshContextTableMeta]);

  const handleInsertCommand = useCallback((command: string) => {
    setInput((prev) => (prev.trim() ? `${prev.trim()}\n${command}` : command));
    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 30);
  }, []);

  const handleCopyCommand = async (cmd: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmdIdx(idx);
      window.setTimeout(() => setCopiedCmdIdx(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyMessage = async (msg: ExecutionChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedMsgId(msg.id);
      window.setTimeout(() => setCopiedMsgId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const executeTextCommand = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || sendingRef.current) return false;

      const userMsg: ExecutionChatMessage = {
        id: `usr_${Date.now()}`,
        role: 'user',
        content: text,
        createdAt: Date.now(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setComposerFocused(false);
      setSending(true);
      sendingRef.current = true;

      try {
        const response = await fetch('/api/n8n/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            baseUrl: n8nBaseUrl,
          }),
        });

        const data = (await response.json().catch(() => ({}))) as {
          ok?: boolean;
          content?: string;
          message?: string;
          metadata?: ExecutionChatMessage['metadata'];
        };

        if (!response.ok || !data.ok) {
          throw new Error(data.message || `Erreur HTTP ${response.status}`);
        }

        const assistantMsg: ExecutionChatMessage = {
          id: `ast_${Date.now()}`,
          role: 'assistant',
          content: data.content || 'Aucune donnée renvoyée par n8n.',
          createdAt: Date.now(),
          metadata: data.metadata,
        };
        setMessages((prev) => [...prev, assistantMsg]);
        return true;
      } catch (err) {
        const detail =
          err instanceof Error ? err.message : 'Erreur lors de l’exécution n8n';
        setMessages((prev) => [
          ...prev,
          {
            id: `err_${Date.now()}`,
            role: 'assistant',
            content: `⚠️ **Erreur d'exécution :** ${detail}`,
            createdAt: Date.now(),
            metadata: { format: 'error' },
          },
        ]);
        return false;
      } finally {
        sendingRef.current = false;
        setSending(false);
      }
    },
    [n8nBaseUrl],
  );

  const handleSend = () => executeTextCommand(input);

  const openBaseContextMenuAt = useCallback(
    (tableId?: string, row = 0, col = 0) => {
      const { snapshot, cellEl, safeRow, safeCol } = findDomTableAndCell(
        rootRef.current,
        tableId,
        row,
        col,
      );
      if (!snapshot) return null;

      lastTablePosRef.current = { tableId: snapshot.id, row: safeRow, col: safeCol };
      highlightDomCell(
        rootRef.current,
        cellEl,
        `Menu contextuel [${safeRow + 1}, ${safeCol + 1}]`,
      );

      let x = 280;
      let y = 220;
      const anchorRect = (cellEl ?? snapshot.tableEl).getBoundingClientRect();
      x = Math.min(window.innerWidth - 310, Math.max(16, anchorRect.right + 8));
      y = Math.min(window.innerHeight - 360, Math.max(16, anchorRect.top));

      setTemplateMenu((prev) => ({ ...prev, open: false }));
      window.contextualMenuManager?.forceInit?.();
      window.contextualMenuManager?.openMenuAt?.({
        table: snapshot.tableEl,
        cell: cellEl ?? undefined,
        x,
        y,
        onSwitchBack: () => {
          setTemplateMenu({
            open: true,
            x,
            y,
            tableId: snapshot.id,
            row: safeRow,
            col: safeCol,
          });
        },
      });

      return { snapshot, safeRow, safeCol, x, y };
    },
    [],
  );

  const runContextSidebarAction = useCallback(
    (actionId: string) => {
      const targetTableId = lastTablePosRef.current.tableId;
      const targetRow = lastTablePosRef.current.row;
      const targetCol = lastTablePosRef.current.col;

      const { snapshot, cellEl, safeRow, safeCol } = findDomTableAndCell(
        rootRef.current,
        targetTableId,
        targetRow,
        targetCol,
      );
      if (!snapshot) {
        showMcpNotice('Aucune table active dans le chat pour cette action.');
        return;
      }

      if (actionId === 'open_floating_base') {
        openBaseContextMenuAt(snapshot.id, safeRow, safeCol);
        triggerContextFeedback(
          'open_floating_base',
          'Menu flottant Base ouvert',
          'user',
          'templates',
        );
        return;
      }

      if (actionId === 'open_floating_templates') {
        const anchorRect = (cellEl ?? snapshot.tableEl).getBoundingClientRect();
        window.contextualMenuManager?.hideMenu?.();
        setTemplateMenu({
          open: true,
          x: Math.min(window.innerWidth - 310, Math.max(16, anchorRect.right + 8)),
          y: Math.min(window.innerHeight - 360, Math.max(16, anchorRect.top)),
          tableId: snapshot.id,
          row: safeRow,
          col: safeCol,
        });
        triggerContextFeedback(
          'open_floating_templates',
          'Menu flottant Templates ouvert',
          'user',
          'templates',
        );
        return;
      }

      if (
        actionId === 'export_word' ||
        actionId === 'export_csv' ||
        actionId === 'export_markdown' ||
        actionId === 'export_json'
      ) {
        const formatMap: Record<string, 'word_doc' | 'csv' | 'markdown' | 'json'> = {
          export_word: 'word_doc',
          export_csv: 'csv',
          export_markdown: 'markdown',
          export_json: 'json',
        };
        const fmt = formatMap[actionId];
        const exp = exportDomTableContent(snapshot, fmt);
        triggerFileDownload(exp.filename, exp.mimeType, exp.content);
        refreshContextTableMeta(snapshot.id, safeRow, safeCol);
        triggerContextFeedback(actionId, `Export ${fmt} (${exp.filename})`, 'user', 'templates');
        showMcpNotice(`Export ${fmt} lancé`);
        return;
      }

      if (actionId === 'select_row') {
        const res = selectDomRow(
          rootRef.current,
          snapshot.id,
          safeRow,
          `Ligne ${safeRow + 1} sélectionnée`,
        );
        lastTablePosRef.current = { tableId: snapshot.id, row: res.safeRow, col: safeCol };
        refreshContextTableMeta(snapshot.id, res.safeRow, safeCol);
        triggerContextFeedback('select_row', `Ligne ${res.safeRow + 1} sélectionnée`, 'user', 'base');
        return;
      }

      if (actionId === 'select_column') {
        const res = selectDomColumn(rootRef.current, snapshot.id, safeCol);
        lastTablePosRef.current = { tableId: snapshot.id, row: safeRow, col: res.safeCol };
        refreshContextTableMeta(snapshot.id, safeRow, res.safeCol);
        triggerContextFeedback(
          'select_column',
          `Colonne « ${res.header} » sélectionnée`,
          'user',
          'base',
        );
        return;
      }

      if (actionId === 'update_cell') {
        highlightDomCell(
          rootRef.current,
          cellEl,
          `Édition [${safeRow + 1}, ${safeCol + 1}]`,
        );
        if (cellEl) {
          cellEl.setAttribute('contenteditable', 'true');
          cellEl.focus();
        }
        refreshContextTableMeta(snapshot.id, safeRow, safeCol);
        triggerContextFeedback(
          'update_cell',
          `Cellule [${safeRow + 1}, ${safeCol + 1}] prête à éditer`,
          'user',
          'base',
        );
        return;
      }

      if (actionId === 'insert_row' || actionId === 'duplicate_row') {
        const tool = actionId === 'insert_row' ? 'table_insert_row' : 'table_duplicate_row';
        const mutation = executeDomTableMutation(snapshot, tool, {
          afterRow: safeRow,
          row: safeRow,
        });
        window.contextualMenuManager?.forceInit?.();
        const nextRow = Math.min(safeRow + 1, Math.max(0, mutation.rowCount - 1));
        selectDomRow(rootRef.current, snapshot.id, nextRow, mutation.summary);
        lastTablePosRef.current = { tableId: snapshot.id, row: nextRow, col: safeCol };
        refreshContextTableMeta(snapshot.id, nextRow, safeCol);
        triggerContextFeedback(actionId, mutation.summary, 'user', 'base');
        showMcpNotice(mutation.summary);
        return;
      }

      if (actionId === 'delete_row') {
        const mutation = executeDomTableMutation(snapshot, 'table_delete_row', { row: safeRow });
        window.contextualMenuManager?.forceInit?.();
        const nextRow = Math.max(0, Math.min(safeRow, mutation.rowCount - 1));
        lastTablePosRef.current = { tableId: snapshot.id, row: nextRow, col: safeCol };
        refreshContextTableMeta(snapshot.id, nextRow, safeCol);
        triggerContextFeedback('delete_row', mutation.summary, 'user', 'base');
        showMcpNotice(mutation.summary);
        return;
      }

      if (actionId === 'insert_column') {
        const mutation = executeDomTableMutation(snapshot, 'table_insert_column', {
          afterCol: safeCol,
          columnName: 'Observation',
        });
        window.contextualMenuManager?.forceInit?.();
        const nextCol = Math.min(safeCol + 1, Math.max(0, mutation.headers.length - 1));
        selectDomColumn(rootRef.current, snapshot.id, nextCol, mutation.summary);
        lastTablePosRef.current = { tableId: snapshot.id, row: safeRow, col: nextCol };
        refreshContextTableMeta(snapshot.id, safeRow, nextCol);
        triggerContextFeedback('insert_column', mutation.summary, 'user', 'base');
        showMcpNotice(mutation.summary);
        return;
      }

      if (actionId === 'delete_column') {
        const mutation = executeDomTableMutation(snapshot, 'table_delete_column', { col: safeCol });
        window.contextualMenuManager?.forceInit?.();
        const nextCol = Math.max(0, Math.min(safeCol, mutation.headers.length - 1));
        lastTablePosRef.current = { tableId: snapshot.id, row: safeRow, col: nextCol };
        refreshContextTableMeta(snapshot.id, safeRow, nextCol);
        triggerContextFeedback('delete_column', mutation.summary, 'user', 'base');
        showMcpNotice(mutation.summary);
        return;
      }

      const mutation = executeDomTableMutation(snapshot, 'table_execute_action', {
        action: actionId,
        row: safeRow,
        col: safeCol,
        sampleSize: 5,
      });
      window.contextualMenuManager?.forceInit?.();
      snapshot.tableEl.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
      refreshContextTableMeta(snapshot.id, safeRow, safeCol);
      triggerContextFeedback(actionId, mutation.summary, 'user', 'base');
      showMcpNotice(mutation.summary);
    },
    [openBaseContextMenuAt, refreshContextTableMeta, showMcpNotice, triggerContextFeedback],
  );

  useEffect(() => {
    const isVisibleInDom = () =>
      Boolean(rootRef.current && rootRef.current.offsetParent !== null);

    const handleAgentCommand = (event: Event) => {
      if (!isVisibleInDom()) return;
      const detail = (
        event as CustomEvent<{
          action?: 'insert' | 'send' | 'clear';
          command?: string;
        }>
      ).detail;
      if (!detail) return;
      if (detail.action === 'clear') {
        setMessages([]);
      } else if (detail.action === 'insert' && detail.command) {
        handleInsertCommand(detail.command);
      } else if (detail.action === 'send' && detail.command) {
        void executeTextCommand(detail.command);
      }
    };

    const handleSwitchToTemplateMenu = (event: Event) => {
      if (!isVisibleInDom()) return;
      const detail = (
        event as CustomEvent<{
          x?: number;
          y?: number;
          table?: HTMLTableElement | null;
          row?: number;
          col?: number;
        }>
      ).detail;
      const tableId = detail?.table?.dataset?.tableId || lastTablePosRef.current.tableId;
      setTemplateMenu({
        open: true,
        x: detail?.x ?? 260,
        y: detail?.y ?? 200,
        tableId,
        row: detail?.row ?? lastTablePosRef.current.row,
        col: detail?.col ?? lastTablePosRef.current.col,
      });
    };

    const handleMcpDispatch = (event: Event) => {
      if (!isVisibleInDom()) return;
      const detail = (
        event as CustomEvent<{
          name: string;
          args: Record<string, unknown>;
          handled: boolean;
          result?: Record<string, unknown>;
          promises: Promise<void>[];
        }>
      ).detail;
      if (!detail) return;

      const eventName = detail.name;
      const args = detail.args || {};
      const toolName = String(args.toolName || eventName);
      const toolArgs = (
        args.toolArgs && typeof args.toolArgs === 'object' ? args.toolArgs : args
      ) as Record<string, unknown>;

      if (eventName === 'atelier_inspect_dom') {
        const snapshots = listDomTables(rootRef.current);
        if (toolName === 'table_get') {
          const { snapshot } = findDomTableAndCell(
            rootRef.current,
            toolArgs.tableId ? String(toolArgs.tableId) : undefined,
          );
          if (!snapshot) {
            detail.handled = true;
            detail.result = {
              error: "Aucun tableau n'est encore affiché dans le Chat Atelier Pratique.",
            };
            return;
          }
          detail.handled = true;
          detail.result = {
            id: snapshot.id,
            title: snapshot.title,
            headers: snapshot.headers,
            rows: snapshot.rows,
            rowCount: snapshot.rowCount,
          };
          return;
        }

        const activeSnap =
          snapshots.find((t) => t.id === lastTablePosRef.current.tableId) ??
          snapshots[snapshots.length - 1] ??
          null;
        detail.handled = true;
        detail.result = {
          workspace: 'atelier-chat-execution',
          screen: 'chat-execution',
          commandInput: inputRef.current,
          activeTableId: activeSnap?.id ?? null,
          cursor: lastTablePosRef.current,
          tables: snapshots.map((t) => ({
            id: t.id,
            title: t.title,
            headers: t.headers,
            rowCount: t.rowCount,
          })),
          messageCount: messagesRef.current.length,
        };
        return;
      }

      if (eventName === 'context_menu_open') {
        const tableId = toolArgs.tableId ? String(toolArgs.tableId) : undefined;
        const row =
          typeof toolArgs.row === 'number' ? toolArgs.row : lastTablePosRef.current.row;
        const col =
          typeof toolArgs.col === 'number' ? toolArgs.col : lastTablePosRef.current.col;
        const variant = toolArgs.variant === 'templates' ? 'templates' : 'base';

        const { snapshot, cellEl, safeRow, safeCol } = findDomTableAndCell(
          rootRef.current,
          tableId,
          row,
          col,
        );
        if (!snapshot) {
          detail.handled = true;
          detail.result = { error: 'Aucun tableau trouvé à l’écran pour ouvrir le menu contextuel.' };
          return;
        }

        const anchorRect = (cellEl ?? snapshot.tableEl).getBoundingClientRect();
        const x = Math.min(window.innerWidth - 310, Math.max(16, anchorRect.right + 8));
        const y = Math.min(window.innerHeight - 360, Math.max(16, anchorRect.top));
        lastTablePosRef.current = { tableId: snapshot.id, row: safeRow, col: safeCol };
        highlightDomCell(
          rootRef.current,
          cellEl,
          `Menu ${variant === 'templates' ? 'Templates' : 'Base'} [${safeRow + 1}, ${safeCol + 1}]`,
        );

        if (variant === 'templates') {
          window.contextualMenuManager?.hideMenu?.();
          setTemplateMenu({
            open: true,
            x,
            y,
            tableId: snapshot.id,
            row: safeRow,
            col: safeCol,
          });
        } else {
          openBaseContextMenuAt(snapshot.id, safeRow, safeCol);
        }

        refreshContextTableMeta(snapshot.id, safeRow, safeCol);
        triggerContextFeedback(
          variant === 'templates' ? 'open_floating_templates' : 'open_floating_base',
          `Menu ${variant === 'templates' ? 'Templates' : 'Base'} ouvert [${safeRow + 1}, ${safeCol + 1}]`,
          'mcp',
          variant,
        );
        showMcpNotice(
          `MCP · Menu contextuel ${variant === 'templates' ? 'Templates' : 'Base (menu.js)'} ouvert`,
        );
        detail.handled = true;
        detail.result = {
          open: true,
          variant,
          tableId: snapshot.id,
          row: safeRow,
          col: safeCol,
        };
        return;
      }

      if (eventName === 'context_menu_switch') {
        const variant = toolArgs.variant === 'base' ? 'base' : 'templates';
        const { tableId, row, col } = lastTablePosRef.current;
        if (variant === 'templates') {
          window.contextualMenuManager?.hideMenu?.();
          const { snapshot, cellEl } = findDomTableAndCell(rootRef.current, tableId, row, col);
          const rect = (cellEl ?? snapshot?.tableEl)?.getBoundingClientRect();
          setTemplateMenu({
            open: true,
            x: rect ? Math.min(window.innerWidth - 310, Math.max(16, rect.right + 8)) : 260,
            y: rect ? Math.min(window.innerHeight - 360, Math.max(16, rect.top)) : 200,
            tableId: snapshot?.id ?? tableId,
            row,
            col,
          });
        } else {
          openBaseContextMenuAt(tableId, row, col);
        }
        refreshContextTableMeta(tableId, row, col);
        triggerContextFeedback(
          variant === 'templates' ? 'open_floating_templates' : 'open_floating_base',
          `Bascule Menu ${variant === 'templates' ? 'Templates' : 'Base'}`,
          'mcp',
          variant,
        );
        showMcpNotice(`MCP · Bascule vers menu ${variant === 'templates' ? 'Templates' : 'Base'}`);
        detail.handled = true;
        detail.result = { open: true, variant };
        return;
      }

      if (eventName === 'context_menu_close') {
        window.contextualMenuManager?.hideMenu?.();
        setTemplateMenu((prev) => ({ ...prev, open: false }));
        showMcpNotice('MCP · Menu contextuel fermé');
        detail.handled = true;
        detail.result = { open: false };
        return;
      }

      if (eventName !== 'atelier_sync_ui') return;

      if (toolName === 'atelier_set_command_input') {
        const cmdText = String(toolArgs.commandText ?? '');
        setInput(cmdText);
        window.setTimeout(() => textareaRef.current?.focus(), 30);
        showMcpNotice('MCP · Commande rédigée dans la zone de saisie');
        detail.handled = true;
        detail.result = { commandInput: cmdText };
        return;
      }

      if (toolName === 'demarrer_open') {
        const isClosing = Boolean(toolArgs.close);
        showMcpNotice(
          isClosing
            ? 'MCP · Fermeture du menu Démarrer'
            : 'MCP · Ouverture visuelle du bouton Démarrer…',
        );
        detail.handled = true;
        const p = new Promise<void>((resolve) => {
          let settled = false;
          const finish = (res?: {
            opened: boolean;
            softwareLabel?: string;
            phaseLabel?: string;
            stepLabel?: string;
            modeLabel?: string;
          }) => {
            if (settled) return;
            settled = true;
            detail.result = {
              opened: res?.opened ?? !isClosing,
              softwareLabel: res?.softwareLabel,
              phaseLabel: res?.phaseLabel,
              stepLabel: res?.stepLabel,
              modeLabel: res?.modeLabel,
              message: isClosing
                ? 'Menu Démarrer refermé.'
                : 'Bouton Démarrer cliqué et menu ouvert visuellement.',
            };
            resolve();
          };
          const timer = window.setTimeout(() => finish(), 900);
          window.dispatchEvent(
            new CustomEvent('eaudit:demarrer-mcp-ui', {
              detail: {
                action: isClosing ? 'close' : 'open',
                softwareId: toolArgs.softwareId ? String(toolArgs.softwareId) : undefined,
                phaseId: toolArgs.phaseId ? String(toolArgs.phaseId) : undefined,
                stepId: toolArgs.stepId ? String(toolArgs.stepId) : undefined,
                onComplete: (res: {
                  opened: boolean;
                  softwareLabel?: string;
                  phaseLabel?: string;
                  stepLabel?: string;
                  modeLabel?: string;
                }) => {
                  window.clearTimeout(timer);
                  finish(res);
                },
              },
            }),
          );
        });
        detail.promises.push(p);
        return;
      }

      if (toolName === 'demarrer_select') {
        const fallbackCmd = String(toolArgs.command ?? '');
        const label = `${toolArgs.softwareLabel || 'Logiciel'} → ${toolArgs.stepLabel || 'Étape'} (${toolArgs.modeLabel || 'Mode'})`;
        showMcpNotice(`MCP · Clic Démarrer : ${label}`);
        detail.handled = true;

        const p = new Promise<void>((resolve) => {
          let settled = false;
          const finalize = async (res?: {
            softwareLabel?: string;
            phaseLabel?: string;
            stepLabel?: string;
            modeLabel?: string;
            command?: string;
          }) => {
            if (settled) return;
            settled = true;
            const cmdText = String(res?.command || fallbackCmd || '');
            if (cmdText) {
              setInput(cmdText);
              window.setTimeout(() => textareaRef.current?.focus(), 30);
            }
            const resolvedLabel = res?.softwareLabel
              ? `${res.softwareLabel} → ${res.stepLabel || 'Étape'} (${res.modeLabel || 'Mode'})`
              : label;

            if (Boolean(toolArgs.executeNow) && cmdText) {
              await executeTextCommand(cmdText);
              await new Promise((r) => window.setTimeout(r, 120));
              const snapshots = listDomTables(rootRef.current);
              const last = snapshots[snapshots.length - 1];
              if (last) {
                lastTablePosRef.current = { tableId: last.id, row: 0, col: 0 };
              }
              detail.result = {
                selected: resolvedLabel,
                ...(res?.softwareLabel
                  ? {
                      software: res.softwareLabel,
                      phase: res.phaseLabel,
                      step: res.stepLabel,
                      mode: res.modeLabel,
                    }
                  : {}),
                commandInput: cmdText,
                executed: true,
                activeTableId: last?.id ?? null,
                tables: snapshots.map((t) => ({
                  id: t.id,
                  title: t.title,
                  headers: t.headers,
                  rowCount: t.rowCount,
                })),
              };
            } else {
              detail.result = {
                selected: resolvedLabel,
                ...(res?.softwareLabel
                  ? {
                      software: res.softwareLabel,
                      phase: res.phaseLabel,
                      step: res.stepLabel,
                      mode: res.modeLabel,
                    }
                  : {}),
                commandInput: cmdText,
                executed: false,
              };
            }
            resolve();
          };

          const timer = window.setTimeout(() => void finalize(), 1800);
          window.dispatchEvent(
            new CustomEvent('eaudit:demarrer-mcp-ui', {
              detail: {
                action: 'select',
                softwareId: toolArgs.softwareId ? String(toolArgs.softwareId) : undefined,
                phaseId: toolArgs.phaseId ? String(toolArgs.phaseId) : undefined,
                stepId: toolArgs.stepId ? String(toolArgs.stepId) : undefined,
                modeId: toolArgs.modeId ? String(toolArgs.modeId) : undefined,
                addRubriques: toolArgs.addRubriques as string[] | string | undefined,
                rubriqueTarget: toolArgs.rubriqueTarget as
                  | 'Modele'
                  | 'Modele de test'
                  | 'Extension'
                  | undefined,
                customVariables: toolArgs.customVariables as Record<string, string> | undefined,
                insertOnly: true,
                onComplete: (res: {
                  softwareLabel?: string;
                  phaseLabel?: string;
                  stepLabel?: string;
                  modeLabel?: string;
                  command?: string;
                }) => {
                  window.clearTimeout(timer);
                  void finalize(res);
                },
              },
            }),
          );
        });
        detail.promises.push(p);
        return;
      }

      if (toolName === 'atelier_add_command_rubriques') {
        const baseCmd = inputRef.current.trim()
          ? inputRef.current
          : String(toolArgs.fallbackCommand ?? '');
        const nextCmd = mergeCommandRubriques(baseCmd, {
          addRubriques: toolArgs.addRubriques as string[] | string | undefined,
          rubriqueTarget: toolArgs.rubriqueTarget as
            | 'Modele'
            | 'Modele de test'
            | 'Extension'
            | undefined,
          customVariables: toolArgs.customVariables as Record<string, string> | undefined,
        });
        setInput(nextCmd);
        window.setTimeout(() => textareaRef.current?.focus(), 30);
        showMcpNotice('MCP · Nouvelles rubriques ajoutées dans la commande');
        detail.handled = true;

        if (Boolean(toolArgs.executeNow) && nextCmd.trim()) {
          const p = executeTextCommand(nextCmd).then(async () => {
            await new Promise((r) => window.setTimeout(r, 120));
            const snapshots = listDomTables(rootRef.current);
            const last = snapshots[snapshots.length - 1];
            if (last) {
              lastTablePosRef.current = { tableId: last.id, row: 0, col: 0 };
            }
            detail.result = {
              commandInput: nextCmd,
              executed: true,
              activeTableId: last?.id ?? null,
              tables: snapshots.map((t) => ({
                id: t.id,
                title: t.title,
                headers: t.headers,
                rowCount: t.rowCount,
              })),
            };
          });
          detail.promises.push(p);
          return;
        }

        detail.result = {
          commandInput: nextCmd,
          executed: false,
          message: 'Rubriques et variables injectées dans la commande.',
        };
        return;
      }

      if (toolName === 'atelier_set_panels') {
        let nextCommands = commandsPanelOpen;
        if (toolArgs.commandsPanel === 'open') nextCommands = true;
        else if (toolArgs.commandsPanel === 'collapsed') nextCommands = false;
        else if (toolArgs.commandsPanel === 'toggle') nextCommands = !commandsPanelOpen;
        setCommandsPanelOpen(nextCommands);

        let nextContext = contextSidebarOpen;
        if (toolArgs.contextMenuPanel === 'open') nextContext = true;
        else if (toolArgs.contextMenuPanel === 'collapsed') nextContext = false;
        else if (toolArgs.contextMenuPanel === 'toggle') nextContext = !contextSidebarOpen;
        setContextSidebarOpen(nextContext);

        let nextTab = contextSidebarTab;
        if (toolArgs.contextMenuTab === 'base' || toolArgs.contextMenuTab === 'templates') {
          nextTab = toolArgs.contextMenuTab;
          setContextSidebarTab(nextTab);
        }

        showMcpNotice(
          `MCP · Panneaux : Commandes ${nextCommands ? 'ouvert' : 'rétracté'} · Menu contextuel ${nextContext ? 'ouvert' : 'rétracté'}`,
        );
        detail.handled = true;
        detail.result = {
          commandsPanelOpen: nextCommands,
          contextSidebarOpen: nextContext,
          contextSidebarTab: nextTab,
        };
        return;
      }

      if (toolName === 'atelier_scroll_to') {
        const posArg = toolArgs.position
          ? (String(toolArgs.position) as
              | 'top'
              | 'bottom'
              | 'up'
              | 'down'
              | 'table'
              | 'row'
              | 'cell')
          : undefined;
        const scrolled = scrollDomToTarget(rootRef.current, chatScrollRef.current, {
          tableId: toolArgs.tableId ? String(toolArgs.tableId) : lastTablePosRef.current.tableId,
          tableQuery: toolArgs.tableQuery ? String(toolArgs.tableQuery) : undefined,
          row: typeof toolArgs.row === 'number' ? toolArgs.row : undefined,
          col: typeof toolArgs.col === 'number' ? toolArgs.col : undefined,
          columnName: toolArgs.columnName ? String(toolArgs.columnName) : undefined,
          position: posArg,
        });

        if (scrolled.tableId) {
          const nextRow = typeof scrolled.row === 'number' ? scrolled.row : lastTablePosRef.current.row;
          const nextCol = typeof scrolled.col === 'number' ? scrolled.col : lastTablePosRef.current.col;
          lastTablePosRef.current = {
            tableId: scrolled.tableId,
            row: nextRow,
            col: nextCol,
          };
          refreshContextTableMeta(scrolled.tableId, nextRow, nextCol);
          if (scrolled.position === 'row' || scrolled.position === 'cell') {
            triggerContextFeedback(
              'select_row',
              `Scroll → Ligne ${nextRow + 1}`,
              'mcp',
              'base',
            );
          } else if (scrolled.position === 'col') {
            triggerContextFeedback(
              'select_column',
              `Scroll → Colonne « ${scrolled.header || nextCol + 1} »`,
              'mcp',
              'base',
            );
          }
        }
        showMcpNotice(
          scrolled.scrolled
            ? `MCP · Défilement vers ${scrolled.tableTitle || scrolled.position}`
            : 'MCP · Aucune cible trouvée pour le défilement',
        );
        detail.handled = true;
        detail.result = scrolled;
        return;
      }

      if (toolName === 'atelier_send_command') {
        const cmdText = String(toolArgs.commandText || inputRef.current || '').trim();
        if (!cmdText) {
          detail.handled = true;
          detail.result = { error: 'Aucune commande fournie ou présente dans la zone de saisie.' };
          return;
        }
        showMcpNotice('MCP · Envoi de la commande au chat E-audit…');
        detail.handled = true;
        const p = executeTextCommand(cmdText).then(async () => {
          await new Promise((r) => window.setTimeout(r, 150));
          const snapshots = listDomTables(rootRef.current);
          const last = snapshots[snapshots.length - 1];
          if (last) {
            lastTablePosRef.current = { tableId: last.id, row: 0, col: 0 };
            scrollDomToTarget(rootRef.current, chatScrollRef.current, {
              tableId: last.id,
              position: 'table',
            });
            refreshContextTableMeta(last.id, 0, 0);
          }
          detail.result = {
            executedCommand: cmdText,
            generatedTableIds: snapshots.map((t) => ({
              id: t.id,
              title: t.title,
              headers: t.headers,
              rows: t.rowCount,
            })),
          };
        });
        detail.promises.push(p);
        return;
      }

      if (toolName === 'table_highlight_cell') {
        const { snapshot, cellEl, safeRow, safeCol } = findDomTableAndCell(
          rootRef.current,
          toolArgs.tableId ? String(toolArgs.tableId) : undefined,
          typeof toolArgs.row === 'number' ? toolArgs.row : 0,
          typeof toolArgs.col === 'number' ? toolArgs.col : 0,
        );
        if (!snapshot) {
          detail.handled = true;
          detail.result = { error: 'Aucun tableau trouvé dans le Chat Atelier Pratique.' };
          return;
        }
        const note = toolArgs.note
          ? String(toolArgs.note)
          : `Curseur Gemini Live [${safeRow + 1}, ${safeCol + 1}]`;
        highlightDomCell(rootRef.current, cellEl, note);
        lastTablePosRef.current = { tableId: snapshot.id, row: safeRow, col: safeCol };
        refreshContextTableMeta(snapshot.id, safeRow, safeCol);
        triggerContextFeedback(
          'update_cell',
          `Curseur [L${safeRow + 1}, C${safeCol + 1}]`,
          'mcp',
          'base',
        );
        showMcpNotice(`MCP · ${note}`);
        detail.handled = true;
        detail.result = {
          tableId: snapshot.id,
          row: safeRow,
          col: safeCol,
          header: snapshot.headers[safeCol] ?? '',
          currentValue: (cellEl?.textContent || '').trim(),
          note,
        };
        return;
      }

      if (toolName === 'table_select_row') {
        const requestedRow =
          typeof toolArgs.row === 'number' ? toolArgs.row : lastTablePosRef.current.row;
        const note = toolArgs.note
          ? String(toolArgs.note)
          : `Ligne ${requestedRow + 1} sélectionnée`;
        const { snapshot, safeRow, rowValues } = selectDomRow(
          rootRef.current,
          toolArgs.tableId ? String(toolArgs.tableId) : lastTablePosRef.current.tableId,
          requestedRow,
          note,
        );
        if (!snapshot) {
          detail.handled = true;
          detail.result = { error: 'Aucun tableau trouvé dans le Chat Atelier Pratique.' };
          return;
        }
        lastTablePosRef.current = { tableId: snapshot.id, row: safeRow, col: 0 };
        refreshContextTableMeta(snapshot.id, safeRow, 0);
        triggerContextFeedback('select_row', `Ligne ${safeRow + 1} sélectionnée`, 'mcp', 'base');
        if (Boolean(toolArgs.openContextMenu)) {
          openBaseContextMenuAt(snapshot.id, safeRow, 0);
        }
        showMcpNotice(`MCP · Ligne ${safeRow + 1} sélectionnée`);
        detail.handled = true;
        detail.result = {
          tableId: snapshot.id,
          selectionMode: 'row',
          row: safeRow,
          headers: snapshot.headers,
          rowValues,
          note,
        };
        return;
      }

      if (toolName === 'table_select_column') {
        const colOrName =
          toolArgs.columnName && String(toolArgs.columnName).trim()
            ? String(toolArgs.columnName).trim()
            : typeof toolArgs.col === 'number'
              ? toolArgs.col
              : lastTablePosRef.current.col;
        const { snapshot, safeCol, header, columnValues } = selectDomColumn(
          rootRef.current,
          toolArgs.tableId ? String(toolArgs.tableId) : lastTablePosRef.current.tableId,
          colOrName,
          toolArgs.note ? String(toolArgs.note) : undefined,
        );
        if (!snapshot) {
          detail.handled = true;
          detail.result = { error: 'Aucun tableau trouvé dans le Chat Atelier Pratique.' };
          return;
        }
        lastTablePosRef.current = { tableId: snapshot.id, row: 0, col: safeCol };
        refreshContextTableMeta(snapshot.id, 0, safeCol);
        triggerContextFeedback(
          'select_column',
          `Colonne « ${header} » sélectionnée`,
          'mcp',
          'base',
        );
        if (Boolean(toolArgs.openContextMenu)) {
          openBaseContextMenuAt(snapshot.id, 0, safeCol);
        }
        showMcpNotice(`MCP · Colonne « ${header} » sélectionnée`);
        detail.handled = true;
        detail.result = {
          tableId: snapshot.id,
          selectionMode: 'column',
          col: safeCol,
          header,
          columnValues,
          note: toolArgs.note ? String(toolArgs.note) : `Colonne « ${header} » sélectionnée`,
        };
        return;
      }

      if (toolName === 'table_update_cell') {
        const row = typeof toolArgs.row === 'number' ? toolArgs.row : 0;
        const col = typeof toolArgs.col === 'number' ? toolArgs.col : 0;
        const { snapshot } = findDomTableAndCell(
          rootRef.current,
          toolArgs.tableId ? String(toolArgs.tableId) : undefined,
          row,
          col,
        );
        if (!snapshot) {
          detail.handled = true;
          detail.result = { error: 'Tableau introuvable.' };
          return;
        }
        const value = String(toolArgs.value ?? '');
        const updated = updateDomCellValue(
          rootRef.current,
          snapshot.tableEl,
          row,
          col,
          value,
        );
        lastTablePosRef.current = {
          tableId: snapshot.id,
          row: updated.safeRow,
          col: updated.safeCol,
        };
        refreshContextTableMeta(snapshot.id, updated.safeRow, updated.safeCol);
        triggerContextFeedback(
          'update_cell',
          `Cellule [${updated.safeRow + 1}, ${updated.header}] modifiée`,
          'mcp',
          'base',
        );
        showMcpNotice(
          `MCP · Cellule [${updated.safeRow + 1}, ${updated.header}] modifiée`,
        );
        detail.handled = true;
        detail.result = {
          tableId: snapshot.id,
          row: updated.safeRow,
          col: updated.safeCol,
          column: updated.header,
          value,
        };
        return;
      }

      if (
        toolName === 'table_insert_row' ||
        toolName === 'table_duplicate_row' ||
        toolName === 'table_delete_row' ||
        toolName === 'table_insert_column' ||
        toolName === 'table_delete_column' ||
        toolName === 'table_execute_action'
      ) {
        const { snapshot } = findDomTableAndCell(
          rootRef.current,
          toolArgs.tableId ? String(toolArgs.tableId) : lastTablePosRef.current.tableId,
        );
        if (!snapshot) {
          detail.handled = true;
          detail.result = { error: 'Aucun tableau trouvé à modifier.' };
          return;
        }
        const effectiveArgs: Record<string, unknown> = { ...toolArgs };
        if (effectiveArgs.row === undefined && effectiveArgs.afterRow === undefined) {
          effectiveArgs.row = lastTablePosRef.current.row;
          effectiveArgs.afterRow = lastTablePosRef.current.row;
        }
        if (effectiveArgs.col === undefined && effectiveArgs.afterCol === undefined) {
          effectiveArgs.col = lastTablePosRef.current.col;
          effectiveArgs.afterCol = lastTablePosRef.current.col;
        }
        const mutation = executeDomTableMutation(snapshot, toolName, effectiveArgs);
        window.contextualMenuManager?.forceInit?.();

        let nextRow = lastTablePosRef.current.row;
        let nextCol = lastTablePosRef.current.col;
        if (toolName === 'table_insert_row' || toolName === 'table_duplicate_row') {
          nextRow = Math.min(
            Math.max(0, Number(effectiveArgs.afterRow ?? effectiveArgs.row ?? 0) + 1),
            Math.max(0, mutation.rowCount - 1),
          );
          selectDomRow(rootRef.current, snapshot.id, nextRow, mutation.summary);
        } else if (toolName === 'table_delete_row') {
          nextRow = Math.max(
            0,
            Math.min(Number(effectiveArgs.row ?? 0), Math.max(0, mutation.rowCount - 1)),
          );
          if (mutation.rowCount > 0) {
            selectDomRow(rootRef.current, snapshot.id, nextRow, mutation.summary);
          } else {
            snapshot.tableEl.scrollIntoView({
              block: 'center',
              inline: 'nearest',
              behavior: 'smooth',
            });
          }
        } else if (toolName === 'table_insert_column') {
          nextCol = Math.min(
            Math.max(0, Number(effectiveArgs.afterCol ?? 0) + 1),
            Math.max(0, mutation.headers.length - 1),
          );
          selectDomColumn(rootRef.current, snapshot.id, nextCol, mutation.summary);
        } else if (toolName === 'table_delete_column') {
          nextCol = Math.max(
            0,
            Math.min(Number(effectiveArgs.col ?? 0), Math.max(0, mutation.headers.length - 1)),
          );
          snapshot.tableEl.scrollIntoView({
            block: 'center',
            inline: 'nearest',
            behavior: 'smooth',
          });
        } else {
          snapshot.tableEl.scrollIntoView({
            block: 'center',
            inline: 'nearest',
            behavior: 'smooth',
          });
        }

        lastTablePosRef.current = {
          tableId: snapshot.id,
          row: nextRow,
          col: nextCol,
        };
        refreshContextTableMeta(snapshot.id, nextRow, nextCol);

        const sidebarActionId =
          toolName === 'table_execute_action'
            ? String(toolArgs.action || 'evaluate_risks')
            : toolName.replace(/^table_/, '');
        triggerContextFeedback(sidebarActionId, mutation.summary, 'mcp', 'base');

        showMcpNotice(`MCP · ${mutation.summary}`);
        detail.handled = true;
        detail.result = {
          tableId: snapshot.id,
          summary: mutation.summary,
          headers: mutation.headers,
          rowCount: mutation.rowCount,
        };
        return;
      }

      if (toolName === 'table_export_data') {
        const { snapshot } = findDomTableAndCell(
          rootRef.current,
          toolArgs.tableId ? String(toolArgs.tableId) : undefined,
        );
        if (!snapshot) {
          detail.handled = true;
          detail.result = { error: 'Aucun tableau trouvé à exporter.' };
          return;
        }
        const format = String(toolArgs.format || 'markdown') as
          | 'markdown'
          | 'csv'
          | 'json'
          | 'word_doc';
        const exported = exportDomTableContent(snapshot, format);
        if (Boolean(toolArgs.triggerDownload)) {
          triggerFileDownload(exported.filename, exported.mimeType, exported.content);
        }
        const exportActionMap: Record<string, string> = {
          word_doc: 'export_word',
          csv: 'export_csv',
          markdown: 'export_markdown',
          json: 'export_json',
        };
        refreshContextTableMeta(snapshot.id);
        triggerContextFeedback(
          exportActionMap[format] ?? 'export_csv',
          `Export ${format} (${exported.filename})`,
          'mcp',
          'templates',
        );
        showMcpNotice(`MCP · Export ${format} (${exported.filename})`);
        detail.handled = true;
        detail.result = {
          filename: exported.filename,
          mimeType: exported.mimeType,
          preview: exported.content.slice(0, 1800),
        };
      }
    };

    window.addEventListener('eaudit:execution-chat-command', handleAgentCommand);
    window.addEventListener('eaudit:switch-to-template-menu', handleSwitchToTemplateMenu);
    window.addEventListener('eaudit:mcp-ui-dispatch', handleMcpDispatch);
    return () => {
      window.removeEventListener('eaudit:execution-chat-command', handleAgentCommand);
      window.removeEventListener('eaudit:switch-to-template-menu', handleSwitchToTemplateMenu);
      window.removeEventListener('eaudit:mcp-ui-dispatch', handleMcpDispatch);
    };
  }, [
    commandsPanelOpen,
    contextSidebarOpen,
    contextSidebarTab,
    executeTextCommand,
    handleInsertCommand,
    openBaseContextMenuAt,
    refreshContextTableMeta,
    showMcpNotice,
    triggerContextFeedback,
  ]);

  const handleTemplateExport = (
    format: TemplateMenuImportFormat,
    _designMode: TemplateMenuDesignMode,
  ) => {
    const { snapshot } = findDomTableAndCell(rootRef.current, templateMenu.tableId);
    if (!snapshot) return;
    const fmt = format === 'excel' || format === 'excel-multi' ? 'csv' : 'word_doc';
    const exp = exportDomTableContent(snapshot, fmt);
    triggerFileDownload(exp.filename, exp.mimeType, exp.content);
    setTemplateMenu((prev) => ({ ...prev, open: false }));
  };

  return (
    <div
      ref={rootRef}
      data-execution-chat-root="true"
      className="flex h-full min-h-0 flex-1 flex-col gap-2.5 lg:flex-row"
    >
      {/* PARTIE 1 : Barre latérale gauche Commandes à exécuter (rétractable) */}
      {commandsPanelOpen ? (
        <aside
          data-commands-panel="open"
          className="flex max-h-64 w-full shrink-0 flex-col rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 lg:max-h-none lg:w-[250px] xl:w-[270px]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
            <div className="min-w-0">
              <h2 className="font-display truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Commandes à exécuter
              </h2>
              <p className="truncate text-[10.5px] text-zinc-500 dark:text-zinc-400">
                Simulateur · Copier / coller
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onBackToCommands}
                title="Retour au simulateur"
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2 py-1 text-[10.5px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="h-3 w-3" />
                <span>Simul.</span>
              </button>
              <button
                type="button"
                onClick={() => setCommandsPanelOpen(false)}
                title="Rétracter le panneau Commandes pour agrandir le chat"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <PanelLeftClose className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-2.5">
            {commands.map((step, idx) => (
              <div
                key={`${step.stepId}-${idx}`}
                className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="flex items-center justify-between gap-1.5 border-b border-zinc-200 bg-white px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-900">
                  <span className="truncate text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                    {idx === 0 ? 'Active' : `Étape ${idx}`} · {step.title}
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleCopyCommand(step.commandText, idx)}
                      title="Copier la commande"
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-1.5 py-1 text-[10.5px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {copiedCmdIdx === idx ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertCommand(step.commandText)}
                      title="Coller directement dans la zone de saisie du chat"
                      className="inline-flex items-center gap-1 rounded-md bg-[#7B1E3A] px-2 py-1 text-[10.5px] font-medium text-white transition-colors hover:bg-[#64162e] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <ArrowDownToLine className="h-3 w-3" />
                      <span>Coller</span>
                    </button>
                  </div>
                </div>
                <pre className="overflow-x-auto px-2.5 py-2 font-mono text-[11px] leading-relaxed text-zinc-800 whitespace-pre-wrap dark:text-zinc-200">
                  {step.commandText}
                </pre>
              </div>
            ))}
          </div>
        </aside>
      ) : (
        <aside
          data-commands-panel="collapsed"
          className="flex shrink-0 items-center justify-between rounded-2xl border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900 lg:w-11 lg:flex-col lg:justify-start lg:gap-3 lg:px-1.5 lg:py-3"
        >
          <button
            type="button"
            onClick={() => setCommandsPanelOpen(true)}
            title="Déplier les commandes du simulateur"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors hover:border-[#7B1E3A] hover:text-[#7B1E3A] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer shrink-0"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setCommandsPanelOpen(true)}
            className="flex items-center gap-2 text-[11px] font-semibold text-zinc-700 hover:text-[#7B1E3A] dark:text-zinc-300 lg:flex-col lg:gap-2 cursor-pointer"
          >
            <Terminal className="h-4 w-4 text-[#7B1E3A] dark:text-[#ff8fa8]" />
            <span className="lg:[writing-mode:vertical-rl] lg:rotate-180 whitespace-nowrap">
              Commandes
            </span>
            <span className="rounded-full bg-[#7B1E3A]/10 px-1.5 py-0.5 text-[9.5px] font-bold text-[#7B1E3A] dark:bg-[#ff8fa8]/15 dark:text-[#ff8fa8] tabular-nums">
              {commands.length}
            </span>
          </button>

          <button
            type="button"
            onClick={onBackToCommands}
            title="Retour au simulateur"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 lg:mt-auto cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </aside>
      )}

      {/* PARTIE 1 bis : Barre latérale gauche Menu contextuel Table (entre Commandes et Chat) */}
      <ContextMenuSidebar
        isOpen={contextSidebarOpen}
        onToggleOpen={() => setContextSidebarOpen((prev) => !prev)}
        activeTab={contextSidebarTab}
        onChangeTab={setContextSidebarTab}
        activeTableTitle={contextTableMeta.tableTitle}
        hasActiveTable={contextTableMeta.hasTable}
        rowCount={contextTableMeta.rowCount}
        colCount={contextTableMeta.colCount}
        cursorRow={contextTableMeta.row}
        cursorCol={contextTableMeta.col}
        activeColumnHeader={contextTableMeta.header}
        highlightedActionId={contextHighlight.actionId}
        activeActionBanner={contextHighlight.banner}
        actionSource={contextHighlight.source}
        onRunAction={runContextSidebarAction}
      />

      {/* COLONNE PRINCIPALE : Fil de discussion & Tables + Zone de saisie */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
        {/* Fil de discussion & Tables générées (Formatage data Types 1-5) */}
        <section className="flex min-h-[280px] lg:min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-3.5 py-1.5 dark:border-zinc-800">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <MessageSquare className="h-4 w-4 shrink-0 text-[#7B1E3A] dark:text-[#ff8fa8]" />
              <h2 className="font-display text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Atelier pratique Chat E-Audit & Tables générées
              </h2>
              {mcpNotice && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#7B1E3A]/30 bg-[#7B1E3A]/10 px-2 py-0.5 text-[11px] font-medium text-[#7B1E3A] dark:border-[#ff8fa8]/40 dark:bg-[#ff8fa8]/15 dark:text-[#ff8fa8]">
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span className="truncate max-w-[280px]">{mcpNotice}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <ScreenSelector showLabel={false} />
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  title="Vider le fil du chat"
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Effacer</span>
                </button>
              )}
            </div>
          </div>

          <div ref={chatScrollRef} className="flex-1 min-h-0 overflow-y-auto px-2.5 py-3 sm:px-4">
            <div
              data-widescreen-target="container"
              className="w-full space-y-4"
            >
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <BrandMark size="lg" />
                  <h3 className="mt-4 font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    Prêt pour l’exécution de vos commandes E-audit
                  </h3>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    Cliquez sur <strong>Coller</strong> dans le panneau de gauche, utilisez le menu{' '}
                    <strong>Démarrer</strong> ci-dessous ou sollicitez{' '}
                    <strong>Gemini Live</strong> pour générer vos tableaux structurés (Types 1 à 5). Faites un{' '}
                    <strong>clic droit</strong> sur n’importe quelle table générée pour modifier cellules/lignes/colonnes, importer ou exporter.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  if (msg.role === 'user') {
                    return (
                      <div
                        key={msg.id}
                        className="flex w-full justify-end pl-10 sm:pl-24 lg:pl-36"
                      >
                        <div className="max-w-xl sm:max-w-2xl rounded-2xl rounded-tr-sm bg-[#7B1E3A] px-4 py-2.5 font-mono text-xs leading-relaxed text-white whitespace-pre-wrap shadow-xs">
                          {msg.content}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      data-execution-msg-id={msg.id}
                      className="flex w-full items-start justify-start gap-2.5 pr-4 sm:pr-12 lg:pr-20"
                    >
                      <BrandMark size="sm" className="mt-1" />
                      <div
                        data-widescreen-target="bubble"
                        className="min-w-0 flex-1"
                      >
                        <div
                          data-widescreen-target="bubble-inner"
                          className="rounded-2xl rounded-tl-sm border border-zinc-200 bg-zinc-50/50 px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-950/50"
                        >
                          <MarkdownMessage
                            content={msg.content}
                            isDark={isDark}
                          />

                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/80 pt-1.5 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                            <span className="font-mono">
                              {formatClock(msg.createdAt)}
                              {msg.metadata?.caseName
                                ? ` · ${msg.metadata.caseName}`
                                : ''}
                              {msg.metadata?.routeKey
                                ? ` (${msg.metadata.routeKey})`
                                : ''}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleCopyMessage(msg)}
                              className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                            >
                              {copiedMsgId === msg.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                                  <span>Copié</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Copier brut</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {sending && (
                <div className="flex w-full items-start justify-start gap-2.5 pr-12">
                  <BrandMark size="sm" className="mt-1" />
                  <div className="inline-flex items-center gap-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                    <Loader2 className="h-4 w-4 animate-spin text-[#7B1E3A] dark:text-[#ff8fa8]" />
                    <span>Exécution du workflow n8n en cours…</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </section>

        {/* Zone de saisie du chat : demi-hauteur par défaut, se déploie vers le haut au clic ou dès qu'un texte est saisi */}
        <section
          ref={composerSectionRef}
          data-demo-id="spec-zone-saisie"
          onClick={() => {
            if (!isComposerExpanded) {
              setComposerFocused(true);
              window.setTimeout(() => textareaRef.current?.focus(), 20);
            }
          }}
          className={`shrink-0 rounded-2xl border border-zinc-200 bg-white shadow-xs transition-all duration-150 dark:border-zinc-800 dark:bg-zinc-900 ${
            isComposerExpanded
              ? 'flex flex-col p-2.5'
              : 'flex items-center gap-2 px-2.5 py-1.5 cursor-text'
          }`}
        >
          {!isComposerExpanded && (
            <div
              data-demo-id="spec-menu-demarrer"
              className="shrink-0"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <DemarrerMenu
                onInsertCommand={handleInsertCommand}
                disabled={sending}
              />
            </div>
          )}

          <textarea
            ref={textareaRef}
            rows={isComposerExpanded ? 3 : 1}
            value={input}
            onFocus={() => setComposerFocused(true)}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            placeholder={
              isComposerExpanded
                ? 'Saisissez votre commande d’audit ou sélectionnez via Démarrer... (Entrée pour envoyer)'
                : 'Saisissez votre commande d’audit...'
            }
            className={`w-full resize-none bg-transparent text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
              isComposerExpanded
                ? 'min-h-[76px] max-h-[180px] text-sm'
                : 'h-7 min-h-[28px] max-h-[28px] flex-1 overflow-hidden py-1 text-xs sm:text-sm leading-tight'
            }`}
          />

          {isComposerExpanded ? (
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/80 pt-2 dark:border-zinc-800">
              <div className="flex flex-wrap items-center gap-2">
                <DemarrerMenu
                  onInsertCommand={handleInsertCommand}
                  disabled={sending}
                />
                <button
                  type="button"
                  onClick={() => askGeminiDraftCommand(input || undefined)}
                  title="Demander à l'agent Gemini Live de rédiger ou corriger votre commande"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#7B1E3A]/30 bg-[#7B1E3A]/5 px-3 py-1.5 text-xs font-semibold text-[#7B1E3A] transition-colors hover:bg-[#7B1E3A]/15 dark:border-[#ff8fa8]/35 dark:bg-[#ff8fa8]/10 dark:text-[#ff8fa8] dark:hover:bg-[#ff8fa8]/20 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Rédiger avec Gemini Live</span>
                </button>
              </div>
              <button
                type="button"
                disabled={!input.trim() || sending}
                onClick={() => void handleSend()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#7B1E3A] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#64162e] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Envoyer</span>
              </button>
            </div>
          ) : (
            <div
              className="flex shrink-0 items-center gap-1.5"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <button
                type="button"
                onClick={() => askGeminiDraftCommand(input || undefined)}
                title="Demander à l'agent Gemini Live de rédiger ou corriger votre commande"
                className="inline-flex items-center gap-1 rounded-full border border-[#7B1E3A]/30 bg-[#7B1E3A]/5 px-2.5 py-1 text-[11px] font-semibold text-[#7B1E3A] transition-colors hover:bg-[#7B1E3A]/15 dark:border-[#ff8fa8]/35 dark:bg-[#ff8fa8]/10 dark:text-[#ff8fa8] dark:hover:bg-[#ff8fa8]/20 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3 w-3" />
                <span className="hidden sm:inline">Gemini</span>
              </button>
              <button
                type="button"
                disabled={!input.trim() || sending}
                onClick={() => void handleSend()}
                title="Envoyer"
                className="inline-flex items-center gap-1 rounded-xl bg-[#7B1E3A] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#64162e] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Envoyer</span>
              </button>
            </div>
          )}
        </section>
      </div>

      <AtelierTemplateContextMenu
        isOpen={templateMenu.open}
        position={{ x: templateMenu.x, y: templateMenu.y }}
        onClose={() => setTemplateMenu((prev) => ({ ...prev, open: false }))}
        onSwitchToBaseMenu={() => {
          setTemplateMenu((prev) => ({ ...prev, open: false }));
          openBaseContextMenuAt(templateMenu.tableId, templateMenu.row, templateMenu.col);
        }}
        onImport={() => setTemplateMenu((prev) => ({ ...prev, open: false }))}
        onExport={handleTemplateExport}
      />
    </div>
  );
};
