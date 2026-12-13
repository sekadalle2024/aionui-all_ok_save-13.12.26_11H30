import type { AtelierTable } from '../types/atelier';
import { formatMoneyFr, parseNumericValue } from './atelierFixtures';

export interface BridgeHandlers {
  onSyncTableFromDom?: (tableId: string, headers: string[], rows: string[][]) => void;
  onImportTables?: (tables: AtelierTable[], appendIntegrale?: boolean) => void;
  onDeleteTable?: (tableId: string) => { remaining: number; deletedTitle: string };
  onDeleteAllNonCouverture?: () => number;
  getAllTables?: () => AtelierTable[];
}

declare global {
  interface Window {
    contextualMenuManager?: {
      init: () => void;
      forceInit: () => void;
      openMenuAt: (opts?: {
        table?: HTMLTableElement | null;
        cell?: HTMLTableCellElement | null;
        x?: number;
        y?: number;
        onSwitchBack?: () => void;
      }) => void;
      hideMenu: () => void;
      switchToTemplateMenu: () => void;
      handleCellClick?: (
        e: Event | null,
        cell: HTMLTableCellElement,
        table: HTMLTableElement
      ) => void;
      targetTable?: HTMLTableElement | null;
    };
    claraverseSyncAPI?: {
      forceSaveTable: (tableEl: Element) => void;
      notifyTableUpdate: (tableId: string, tableEl: Element, source?: string) => void;
    };
    eauditMissionTemplatesAPI?: {
      importToTable: (
        targetTable: HTMLTableElement | null,
        file: File,
        format?: string,
        style?: string
      ) => Promise<{ fileName: string; tableCount: number; sheetCount: number }>;
      importMissionStepsIntegrale: (
        targetTable: HTMLTableElement | null,
        files: File[],
        onProgress?: (idx: number, total: number, name: string) => void
      ) => Promise<{
        importedCount: number;
        totalSections: number;
        createdNewAccordion: boolean;
        errors: string[];
      }>;
      exportFromTable: (
        targetTable: HTMLTableElement | null,
        format: string
      ) => Promise<{ filename: string; tableCount: number; sheetCount?: number; blockCount?: number }>;
      exportMissionStepsIntegrale: (
        targetTable: HTMLTableElement | null,
        onProgress?: (idx: number, total: number, title: string) => void
      ) => Promise<{ exportedCount: number; skippedCount: number }>;
      deleteMissionStep: (targetTable: HTMLTableElement | null) => Promise<{
        deletedStepTitle: string;
        remainingSections: number;
        deletedEntireMessage: boolean;
      }>;
      deleteAllMissionStepsIntegrale: (
        targetTable?: HTMLTableElement | null
      ) => Promise<{ deletedCount: number }>;
      exportWordTablesDocx: (payload: {
        tables?: { headers: string[]; rows: string[][] }[];
        filename?: string;
      }) => Promise<{ success: boolean; filename: string }>;
      exportAuditReport: (payload: {
        headers: string[];
        rows: string[][];
        etape?: string;
      }) => Promise<{ success: boolean; filename: string }>;
      exportFrapIndividuelle: (payload: {
        tables?: { header: string; content: string }[];
      }) => Promise<{ success: boolean; filename: string }>;
    };
    PapierTravailTotalisation?: {
      toggleTotalisation: (table: HTMLTableElement) => { active: boolean } | null;
      actualiserTotalisation: (table: HTMLTableElement) => HTMLTableRowElement | null;
      supprimerTotalisation: (table: HTMLTableElement) => void;
    };
    SchemaCalculManager?: {
      extractNatureFromContext: (table: HTMLTableElement) => { natureDeTest: string };
      createSchemaForTable: (table: HTMLTableElement, nature: string) => boolean;
      deleteSchemaForTable: (table: HTMLTableElement) => void;
    };
    CrossRefHorizontaleManager?: {
      createCrossRefForTable: (table: HTMLTableElement, nature: string) => boolean;
      deleteCrossRefForTable: (table: HTMLTableElement) => void;
    };
  }
}

let activeHandlers: BridgeHandlers = {};

export function triggerFileDownload(filename: string, mimeType: string, content: string | Blob) {
  const blob =
    content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  (document.fullscreenElement || document.body).appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function extractDomTableData(tableEl: HTMLTableElement): {
  tableId: string;
  headers: string[];
  rows: string[][];
} {
  const tableId =
    tableEl.dataset.stableTableId ||
    tableEl.dataset.tableId ||
    `dom-table-${Date.now()}`;

  const theadThs = Array.from(tableEl.querySelectorAll('thead tr th'));
  let headers: string[] = [];
  if (theadThs.length > 0) {
    headers = theadThs.map((th) => (th.textContent || '').trim());
  } else {
    const firstRow = tableEl.querySelector('tr');
    if (firstRow) {
      headers = Array.from(firstRow.querySelectorAll('th, td')).map((c) =>
        (c.textContent || '').trim()
      );
    }
  }

  const tbodyRows = Array.from(
    tableEl.querySelectorAll('tbody tr:not([data-eaudit-total-row="true"])')
  );
  const sourceRows =
    tbodyRows.length > 0
      ? tbodyRows
      : Array.from(tableEl.querySelectorAll('tr:not([data-eaudit-total-row="true"])')).slice(1);

  const rows = sourceRows.map((tr) =>
    Array.from(tr.querySelectorAll('td, th')).map((cell) => {
      // Strip transient edit hints or cursor badges if any
      const clone = cell.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('[data-virtual-cursor="true"]').forEach((n) => n.remove());
      return (clone.textContent || '').trim();
    })
  );

  return { tableId, headers, rows };
}

function parseDelimitedText(text: string): { headers: string[]; rows: string[][] } {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return { headers: ['Colonne 1'], rows: [] };
  const sep = lines[0].includes(';') ? ';' : lines[0].includes('\t') ? '\t' : ',';
  const parseLine = (line: string) =>
    line
      .split(sep)
      .map((cell) => cell.replace(/^"(.*)"$/, '$1').replace(/""/g, '"').trim());
  const headers = parseLine(lines[0]);
  const rows = lines.slice(1).map(parseLine);
  return { headers, rows };
}

function parseHtmlTables(htmlText: string): { title: string; headers: string[]; rows: string[][] }[] {
  const doc = new DOMParser().parseFromString(htmlText, 'text/html');
  const tables = Array.from(doc.querySelectorAll('table'));
  return tables.map((tbl, idx) => {
    const extracted = extractDomTableData(tbl);
    return {
      title: `Table importée ${idx + 1}`,
      headers: extracted.headers,
      rows: extracted.rows,
    };
  });
}

function buildWordHtmlDoc(title: string, tables: { title?: string; headers: string[]; rows: string[][] }[]): string {
  const sections = tables
    .map((t) => {
      const ths = t.headers
        .map(
          (h) =>
            `<th style="background:#8B0000;color:#fff;padding:7px 9px;border:1px solid #cbd5e1;text-align:left;">${h}</th>`
        )
        .join('');
      const trs = t.rows
        .map(
          (r) =>
            `<tr>${r
              .map((c) => `<td style="padding:6px 8px;border:1px solid #cbd5e1;">${c}</td>`)
              .join('')}</tr>`
        )
        .join('');
      return `
        ${t.title ? `<h3 style="color:#8B0000;margin:14px 0 6px;">${t.title}</h3>` : ''}
        <table style="border-collapse:collapse;width:100%;font-size:12px;margin-bottom:14px;">
          <thead><tr>${ths}</tr></thead>
          <tbody>${trs}</tbody>
        </table>
      `;
    })
    .join('');

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title></head><body style="font-family:Calibri,Arial,sans-serif;padding:18px;"><h1 style="color:#8B0000;border-bottom:2px solid #8B0000;padding-bottom:6px;">${title}</h1>${sections}</body></html>`;
}

export function registerAtelierBridgeHandlers(handlers: BridgeHandlers) {
  activeHandlers = handlers;
  if (typeof window === 'undefined') return;

  window.claraverseSyncAPI = {
    forceSaveTable: (tableEl: Element) => {
      if (!(tableEl instanceof HTMLTableElement)) return;
      const { tableId, headers, rows } = extractDomTableData(tableEl);
      activeHandlers.onSyncTableFromDom?.(tableId, headers, rows);
    },
    notifyTableUpdate: (tableId: string, tableEl: Element) => {
      if (!(tableEl instanceof HTMLTableElement)) return;
      const extracted = extractDomTableData(tableEl);
      activeHandlers.onSyncTableFromDom?.(
        tableId || extracted.tableId,
        extracted.headers,
        extracted.rows
      );
    },
  };

  window.PapierTravailTotalisation = {
    toggleTotalisation: (table: HTMLTableElement) => {
      if (!table) return null;
      const existing = table.querySelector('tr[data-eaudit-total-row="true"]');
      if (existing) {
        existing.remove();
        return { active: false };
      }
      const row = window.PapierTravailTotalisation?.actualiserTotalisation(table);
      return row ? { active: true } : null;
    },
    actualiserTotalisation: (table: HTMLTableElement) => {
      if (!table) return null;
      table.querySelectorAll('tr[data-eaudit-total-row="true"]').forEach((n) => n.remove());
      const { headers, rows } = extractDomTableData(table);
      if (headers.length === 0 || rows.length === 0) return null;

      let anyNumeric = false;
      const totals = headers.map((h, cIdx) => {
        if (cIdx === 0) return 'TOTAL';
        const hl = h.toLowerCase();
        if (hl === 'no' || hl === 'n°' || hl === '#') return '';
        let sum = 0;
        let colHasNum = false;
        rows.forEach((r) => {
          const val = parseNumericValue(r[cIdx] || '');
          if (val !== null) {
            sum += val;
            colHasNum = true;
            anyNumeric = true;
          }
        });
        return colHasNum ? formatMoneyFr(sum) : '';
      });

      if (!anyNumeric) return null;
      const tr = document.createElement('tr');
      tr.setAttribute('data-eaudit-total-row', 'true');
      tr.style.background = '#f8fafc';
      tr.style.fontWeight = '700';
      totals.forEach((val) => {
        const td = document.createElement('td');
        td.style.padding = '8px 10px';
        td.style.borderTop = '2px solid #8B0000';
        td.textContent = val;
        tr.appendChild(td);
      });
      const tbody = table.querySelector('tbody') || table;
      tbody.appendChild(tr);
      return tr;
    },
    supprimerTotalisation: (table: HTMLTableElement) => {
      table?.querySelectorAll('tr[data-eaudit-total-row="true"]').forEach((n) => n.remove());
    },
  };

  window.SchemaCalculManager = {
    extractNatureFromContext: () => ({ natureDeTest: 'Rapprochement' }),
    createSchemaForTable: (table: HTMLTableElement, nature: string) => {
      if (!table?.parentElement) return false;
      const id = table.dataset.tableId || 'main';
      table.parentElement
        .querySelectorAll(`.claraverse-schema-calcul[data-for-table="${id}"]`)
        .forEach((n) => n.remove());
      const banner = document.createElement('div');
      banner.className = 'claraverse-schema-calcul';
      banner.dataset.forTable = id;
      banner.style.cssText =
        'margin-top:8px;padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#1e293b;font-size:12px;';
      banner.textContent = `Schéma de calcul (${nature}) : (A) Montant comptable - (B) Montant justifié = (C) Écart · Contrôles CTR 1/2/3 appliqués.`;
      table.insertAdjacentElement('afterend', banner);
      return true;
    },
    deleteSchemaForTable: (table: HTMLTableElement) => {
      const id = table?.dataset.tableId || 'main';
      table?.parentElement
        ?.querySelectorAll(`.claraverse-schema-calcul[data-for-table="${id}"]`)
        .forEach((n) => n.remove());
    },
  };

  window.CrossRefHorizontaleManager = {
    createCrossRefForTable: (table: HTMLTableElement) => {
      if (!table?.parentElement) return false;
      const id = table.dataset.tableId || 'main';
      table.parentElement
        .querySelectorAll(`.claraverse-cross-ref-horizontale[data-for-table="${id}"]`)
        .forEach((n) => n.remove());
      const banner = document.createElement('div');
      banner.className = 'claraverse-cross-ref-horizontale';
      banner.dataset.forTable = id;
      banner.style.cssText =
        'margin-top:6px;padding:8px 12px;border-radius:8px;border:1px solid #e2e8f0;background:#fff1f2;color:#8B0000;font-size:12px;';
      banner.textContent =
        'Cross-référence horizontale : [B02] Brouillard de caisse Sage 100 · [PV-2026] PV d’inventaire physique · [GL-571] Grand-livre.';
      table.insertAdjacentElement('afterend', banner);
      return true;
    },
    deleteCrossRefForTable: (table: HTMLTableElement) => {
      const id = table?.dataset.tableId || 'main';
      table?.parentElement
        ?.querySelectorAll(`.claraverse-cross-ref-horizontale[data-for-table="${id}"]`)
        .forEach((n) => n.remove());
    },
  };

  window.eauditMissionTemplatesAPI = {
    importToTable: async (
      _targetTable: HTMLTableElement | null,
      file: File,
      _format?: string,
      _style?: string
    ) => {
      const text = await file.text();
      let importedTables: AtelierTable[] = [];
      if (file.name.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(text);
        if (parsed && Array.isArray(parsed.headers) && Array.isArray(parsed.rows)) {
          importedTables = [
            {
              id: `imp-${Date.now()}`,
              title: parsed.title || file.name,
              kind: 'data',
              headers: parsed.headers.map(String),
              rows: parsed.rows.map((r: unknown[]) => r.map(String)),
            },
          ];
        }
      } else if (text.includes('<table')) {
        importedTables = parseHtmlTables(text).map((t, i) => ({
          id: `imp-html-${Date.now()}-${i}`,
          title: `${file.name} · ${t.title}`,
          kind: 'data',
          headers: t.headers,
          rows: t.rows,
        }));
      } else {
        const parsed = parseDelimitedText(text);
        importedTables = [
          {
            id: `imp-csv-${Date.now()}`,
            title: file.name,
            kind: 'data',
            headers: parsed.headers,
            rows: parsed.rows,
          },
        ];
      }

      if (importedTables.length === 0) {
        importedTables = [
          {
            id: `imp-raw-${Date.now()}`,
            title: file.name,
            kind: 'data',
            headers: ['N°', 'Contenu importé'],
            rows: text
              .split(/\r?\n/)
              .filter(Boolean)
              .slice(0, 30)
              .map((line, i) => [String(i + 1), line]),
          },
        ];
      }

      activeHandlers.onImportTables?.(importedTables, false);
      return {
        fileName: file.name,
        tableCount: importedTables.length,
        sheetCount: 1,
      };
    },

    importMissionStepsIntegrale: async (
      _targetTable: HTMLTableElement | null,
      files: File[],
      onProgress?: (idx: number, total: number, name: string) => void
    ) => {
      const imported: AtelierTable[] = [];
      const errors: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        onProgress?.(i + 1, files.length, f.name);
        try {
          const text = await f.text();
          const parsed = parseDelimitedText(text);
          imported.push({
            id: `integrale-${Date.now()}-${i}`,
            title: f.name.replace(/\.[^.]+$/, ''),
            kind: 'data',
            headers: parsed.headers,
            rows: parsed.rows,
          });
        } catch (err) {
          errors.push(`${f.name}: ${err instanceof Error ? err.message : 'Erreur lecture'}`);
        }
      }
      if (imported.length > 0) {
        activeHandlers.onImportTables?.(imported, true);
      }
      return {
        importedCount: imported.length,
        totalSections: imported.length,
        createdNewAccordion: false,
        errors,
      };
    },

    exportFromTable: async (
      targetTable: HTMLTableElement | null,
      format: string
    ) => {
      const extracted = targetTable
        ? extractDomTableData(targetTable)
        : { tableId: 'table', headers: ['Colonne'], rows: [] };
      const isExcel = format === 'excel' || format === 'excel-multi';
      const base = extracted.tableId.replace(/[^a-z0-9_-]/gi, '_');
      if (isExcel) {
        const esc = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const csv =
          '\uFEFF' +
          [
            extracted.headers.map(esc).join(';'),
            ...extracted.rows.map((r) => r.map(esc).join(';')),
          ].join('\n');
        const filename = `${base}.csv`;
        triggerFileDownload(filename, 'text/csv;charset=utf-8', csv);
        return { filename, tableCount: 1, sheetCount: 1 };
      }
      const html = buildWordHtmlDoc(`Livrable E-audit · ${base}`, [
        { headers: extracted.headers, rows: extracted.rows },
      ]);
      const filename = `${base}.doc`;
      triggerFileDownload(filename, 'application/msword', html);
      return { filename, tableCount: 1, blockCount: 1 };
    },

    exportMissionStepsIntegrale: async (
      _targetTable: HTMLTableElement | null,
      onProgress?: (idx: number, total: number, title: string) => void
    ) => {
      const tables = activeHandlers.getAllTables?.() ?? [];
      tables.forEach((t, idx) => onProgress?.(idx + 1, tables.length, t.title));
      const html = buildWordHtmlDoc('Dossier Intégral E-audit', tables);
      triggerFileDownload('dossier_integral_eaudit.doc', 'application/msword', html);
      return { exportedCount: tables.length, skippedCount: 0 };
    },

    deleteMissionStep: async (targetTable: HTMLTableElement | null) => {
      const id =
        targetTable?.dataset.stableTableId ||
        targetTable?.dataset.tableId ||
        '';
      const res = activeHandlers.onDeleteTable?.(id) ?? {
        remaining: 0,
        deletedTitle: id || 'Étape',
      };
      return {
        deletedStepTitle: res.deletedTitle,
        remainingSections: res.remaining,
        deletedEntireMessage: res.remaining === 0,
      };
    },

    deleteAllMissionStepsIntegrale: async () => {
      const deletedCount = activeHandlers.onDeleteAllNonCouverture?.() ?? 0;
      return { deletedCount };
    },

    exportWordTablesDocx: async (payload: { tables?: { headers: string[]; rows: string[][] }[]; filename?: string }) => {
      const tables = payload?.tables ?? [];
      const html = buildWordHtmlDoc('Tables E-audit', tables);
      const filename = payload?.filename || `eaudit_tables_${Date.now()}.doc`;
      triggerFileDownload(filename, 'application/msword', html);
      return { success: true, filename };
    },

    exportAuditReport: async (payload: { headers: string[]; rows: string[][]; etape?: string }) => {
      const title = payload?.etape ? `Rapport Audit · ${payload.etape}` : 'Rapport Audit E-audit';
      const html = buildWordHtmlDoc(title, [
        { headers: payload?.headers ?? [], rows: payload?.rows ?? [] },
      ]);
      const filename = `rapport_audit_${Date.now()}.doc`;
      triggerFileDownload(filename, 'application/msword', html);
      return { success: true, filename };
    },

    exportFrapIndividuelle: async (payload: { tables?: { header: string; content: string }[] }) => {
      const tables = (payload?.tables ?? []).map((t) => ({
        title: t.header,
        headers: [t.header],
        rows: [[t.content]],
      }));
      const html = buildWordHtmlDoc('FRAP Individuelle E-audit', tables);
      const filename = `frap_individuelle_${Date.now()}.doc`;
      triggerFileDownload(filename, 'application/msword', html);
      return { success: true, filename };
    },
  };
}
