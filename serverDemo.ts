import 'dotenv/config';
import express, { type Express, type Request, type RequestHandler, type Response } from 'express';
import type { AccountType, DemarrerCommandMeta } from './src/client/types';

export const DEMO_SPREADSHEET_NAME = 'E-audit_demo';
export const DEMO_WORKSHEET_NAME = 'hello';

export const DEMO_OVERLOAD_NOTIFICATION_TABLE =
  '| Notification |\n|---|\n| Le serveur est surchargé pour le moment. Merci de contacter l\'éditeur logiciel par whatsapps |';

export interface DemoSheetFilterParams {
  no: string;
  Logiciel: string;
  Command: string;
  Mode: string;
  Secteur: string;
}

export interface DemoAuthenticatedRequest extends Request {
  user?: {
    id: string;
    username: string;
    role: 'admin' | 'user';
    accountType?: AccountType;
  };
}

export interface DemoExecutionResult {
  ok: true;
  isFallback: boolean;
  filterParams: DemoSheetFilterParams;
  content: string;
  metadata: {
    format: 'markdown';
    caseName: string;
    routeKey: string;
    spreadsheet: string;
    sheet: string;
    logiciel: string;
    command: string;
    mode: string;
    secteur: string;
  };
}

function stripDiacritics(value: string): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function normalizeSheetMatchKey(value: string): string {
  return stripDiacritics(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const LOGICIEL_LABEL_CANONICAL: Array<{ aliases: string[]; label: string }> = [
  { aliases: ['e audit pro', 'eaudit pro', 'e-audit pro', 'e-audit-pro'], label: 'E-audit Pro' },
  { aliases: ['e revision', 'erevision', 'e-revision'], label: 'E-revision' },
  { aliases: ['e audit plan', 'eaudit plan', 'e-audit-plan'], label: 'E-audit Plan' },
  { aliases: ['e cartographie', 'ecartographie', 'e-cartographie'], label: 'E-cartographie' },
  { aliases: ['e controle', 'econtrole', 'e-controle'], label: 'E-controle' },
  { aliases: ['e data analyst', 'edata analyst', 'e-data-analyst'], label: 'E-data Analyst' },
  { aliases: ['e cia exam part 1', 'e-cia-exam-part1'], label: 'E-CIA Exam Part 1' },
  { aliases: ['e cia exam part 2', 'e-cia-exam-part2'], label: 'E-CIA Exam Part 2' },
  { aliases: ['e cia exam part 3', 'e-cia-exam-part3'], label: 'E-CIA Exam Part 3' },
  { aliases: ['e syscohada revise', 'e-syscohada-revise'], label: 'E-SYSCOHADA Révisé' },
  { aliases: ['bibliotheque'], label: 'Bibliothèque' },
];

export function canonicalizeLogicielName(raw?: string): string {
  const input = String(raw || '').trim();
  if (!input) return 'E-audit Pro';
  const norm = normalizeSheetMatchKey(input);
  for (const entry of LOGICIEL_LABEL_CANONICAL) {
    if (entry.aliases.some((a) => normalizeSheetMatchKey(a) === norm)) {
      return entry.label;
    }
  }
  return input;
}

const COMMAND_CANONICAL_RULES: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bprogramme\s*(?:de)?\s*travail\b/i, label: 'Programme de travail' },
  { pattern: /\bprogramme\s*de\s*verification\b/i, label: 'Programme de travail' },
  { pattern: /\bfeap\b|\bfeuille\s*d\s*evaluation\b/i, label: 'FEAP' },
  { pattern: /\bfiche\s*d\s*identification\s*des\s*risques\b|\bfid\b/i, label: 'FID' },
  { pattern: /\bmemo\s*de\s*planification\b|\bmp\b/i, label: 'MP' },
  { pattern: /\bsynthese\s*des\s*risques\b|\btableau\s*des\s*risques\b/i, label: 'Tableau des risques' },
  { pattern: /\blead\s*balance\b/i, label: 'Lead Balance' },
  { pattern: /\bechantillonnage\b/i, label: 'Echantillonnage' },
  { pattern: /\bcircu(?:larisation)?\b/i, label: 'Circularisation' },
  { pattern: /\brapport\s*provisoire\b/i, label: 'Rapport provisoire' },
  { pattern: /\brapport\s*final\b/i, label: 'Rapport final' },
  { pattern: /\bfrap\b/i, label: 'FRAP' },
  { pattern: /\btfe\b|\bfeuille\s*de\s*travail\b/i, label: 'Feuille de travail' },
];

export type CanonicalDemoModeKey =
  | 'guide'
  | 'methodo'
  | 'document'
  | 'database'
  | 'demo'
  | 'avance'
  | 'normal';

export function detectModeFromRequestText(rawMessage?: string): CanonicalDemoModeKey | null {
  const msg = String(rawMessage || '');
  const plain = stripDiacritics(msg);
  if (!msg.trim()) return null;

  // Ordre de priorité strict : les modes spécialisés (qui contiennent aussi - [Variable 1]) avant Avancé
  if (/\[guide\s+des\s+commandes\]/i.test(plain)) {
    return 'guide';
  }
  if (/\[methodo\s*audit\]\s*:/i.test(plain) || /\[methodo\s*audit\]/i.test(plain)) {
    return 'methodo';
  }
  if (/\[router\]\s*=\s*document\b/i.test(plain)) {
    return 'document';
  }
  if (/\[router\]\s*=\s*database\b/i.test(plain)) {
    return 'database';
  }
  if (/\[demo\]/i.test(plain)) {
    return 'demo';
  }
  if (/(?:^|\n|\r)\s*(?:-\s*)?\[variable\s*1\]/im.test(plain) || /\[variable\s*1\]/i.test(plain)) {
    return 'avance';
  }
  if (/\[mode\]\s*=\s*avance\b/i.test(plain)) {
    return 'avance';
  }
  return null;
}

export function toCanonicalModeKey(raw?: string): CanonicalDemoModeKey {
  const norm = normalizeSheetMatchKey(raw || '');
  if (!norm) return 'normal';
  if (norm.includes('guide')) return 'guide';
  if (norm.includes('methodo')) return 'methodo';
  if (norm.includes('document')) return 'document';
  if (norm.includes('database')) return 'database';
  if (norm === 'demo' || norm.includes('mode demo')) return 'demo';
  if (norm.includes('avance')) return 'avance';
  return 'normal';
}

export function canonicalModeKeyToLabel(key: CanonicalDemoModeKey): string {
  switch (key) {
    case 'guide':
      return 'Guide des commandes';
    case 'methodo':
      return 'Methodo audit';
    case 'document':
      return 'Mode Document';
    case 'database':
      return 'Mode Database';
    case 'demo':
      return 'Demo';
    case 'avance':
      return 'Avancé';
    case 'normal':
    default:
      return 'Normal';
  }
}

export function canonicalizeModeName(rawMode?: string, rawMessage?: string): string {
  const detectedFromText = detectModeFromRequestText(rawMessage);
  if (detectedFromText) {
    return canonicalModeKeyToLabel(detectedFromText);
  }

  const candidate = String(rawMode || '').trim();
  if (candidate) {
    return canonicalModeKeyToLabel(toCanonicalModeKey(candidate));
  }

  return 'Normal';
}

function extractBracketTagValue(text: string, tagNames: string[]): string {
  for (const tag of tagNames) {
    const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\[${escaped}\\]\\s*=\\s*([^\\n\\r\\[]+)`, 'i');
    const match = text.match(regex);
    if (match?.[1]) {
      return match[1].trim().replace(/^["']|["']$/g, '');
    }
  }
  return '';
}

export function parseDemoSheetCommandParams(
  message: string,
  hints?: DemarrerCommandMeta
): DemoSheetFilterParams {
  const text = String(message || '').trim();

  // Logiciel n'est pas systématiquement présent : ne pas imposer de défaut bloquant s'il est absent
  const explicitLogiciel =
    hints?.logiciel ||
    hints?.softwareId ||
    extractBracketTagValue(text, ['Logiciel', 'Software']);
  const Logiciel = explicitLogiciel ? canonicalizeLogicielName(explicitLogiciel) : '';

  // Premier critère : Command (ou [Etape de mission])
  let rawCommand =
    extractBracketTagValue(text, ['Command', 'Commande', 'Etape de mission']) ||
    hints?.etape ||
    '';

  if (!rawCommand) {
    const plain = stripDiacritics(text);
    for (const rule of COMMAND_CANONICAL_RULES) {
      if (rule.pattern.test(plain)) {
        rawCommand = rule.label;
        break;
      }
    }
  } else {
    const plainCmd = stripDiacritics(rawCommand);
    for (const rule of COMMAND_CANONICAL_RULES) {
      if (rule.pattern.test(plainCmd)) {
        rawCommand = rule.label;
        break;
      }
    }
  }

  const Command = (rawCommand || 'Programme de travail').trim();

  // Mode : détection par marqueurs dans la requête (Variable 1, Demo, Router Document/Database, Methodo audit, Guide des commandes, sinon Normal)
  const rawMode =
    extractBracketTagValue(text, ['Mode']) ||
    hints?.mode ||
    '';
  const Mode = canonicalizeModeName(rawMode, text);

  // Secteur est vide pour le moment et sera activé ultérieurement.
  const Secteur = '';
  const no = extractBracketTagValue(text, ['no', 'No']) || '';

  return {
    no,
    Logiciel,
    Command,
    Mode,
    Secteur,
  };
}

export function shouldUseDemoSheetRouting(accountType?: AccountType, demoRouteAdmin = true): boolean {
  if (accountType === 'demo') return true;
  if (accountType === 'admin') {
    if (process.env.DEMO_ROUTE_ADMIN === 'false') return false;
    return demoRouteAdmin !== false;
  }
  return false;
}

function escapeMarkdownCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    } catch {
      return '';
    }
  }
  return String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' <br> ').trim();
}

function objectRowToKeyValueTable(title: string, obj: Record<string, unknown>): string {
  const entries = Object.entries(obj);
  if (entries.length === 0) return '';
  const lines = [
    title ? `### ${title}` : '',
    `| Rubrique | Valeur |`,
    `|---|---|`,
    ...entries.map(([k, v]) => `| ${escapeMarkdownCell(k)} | ${escapeMarkdownCell(v)} |`),
  ].filter(Boolean);
  return lines.join('\n');
}

function arrayOfObjectsToMarkdownTable(title: string, rows: Record<string, unknown>[]): string {
  if (!Array.isArray(rows) || rows.length === 0) return '';
  const headersSet = new Set<string>();
  for (const row of rows) {
    if (row && typeof row === 'object' && !Array.isArray(row)) {
      Object.keys(row).forEach((k) => headersSet.add(k));
    }
  }
  const headers = Array.from(headersSet);
  if (headers.length === 0) return '';

  const lines = [
    title ? `### ${title}` : '',
    `| ${headers.map((h) => escapeMarkdownCell(h)).join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${headers.map((h) => escapeMarkdownCell(row?.[h])).join(' | ')} |`),
  ].filter(Boolean);

  return lines.join('\n');
}

function structuredSectionArrayToMarkdown(stepTitle: string, sections: unknown[]): string {
  const blocks: string[] = [];
  if (stepTitle) {
    blocks.push(`## ${stepTitle}`);
  }

  for (let i = 0; i < sections.length; i += 1) {
    const entry = sections[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;

    // Cas { title, columns, rows } ou { name, headers, rows }
    if (Array.isArray(obj.rows) && obj.rows.length > 0) {
      const title = String(obj.title || obj.name || `Table ${i + 1}`);
      if (Array.isArray(obj.rows[0])) {
        const cols = Array.isArray(obj.columns)
          ? obj.columns.map(String)
          : Array.isArray(obj.headers)
            ? obj.headers.map(String)
            : (obj.rows[0] as unknown[]).map((_, idx) => `Colonne ${idx + 1}`);
        const md = [
          `### ${title}`,
          `| ${cols.map(escapeMarkdownCell).join(' | ')} |`,
          `| ${cols.map(() => '---').join(' | ')} |`,
          ...(obj.rows as unknown[][]).map(
            (r) => `| ${cols.map((_, ci) => escapeMarkdownCell(r[ci])).join(' | ')} |`
          ),
        ].join('\n');
        blocks.push(md);
      } else {
        blocks.push(arrayOfObjectsToMarkdownTable(title, obj.rows as Record<string, unknown>[]));
      }
      continue;
    }

    // Cas { "table 1": { ... } } ou { "table 2": [ ... ] }
    for (const [k, v] of Object.entries(obj)) {
      if (Array.isArray(v)) {
        const tableRows = v.filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'));
        const md = arrayOfObjectsToMarkdownTable(k, tableRows);
        if (md) blocks.push(md);
      } else if (v && typeof v === 'object') {
        const md = objectRowToKeyValueTable(k, v as Record<string, unknown>);
        if (md) blocks.push(md);
      }
    }
  }

  return blocks.filter(Boolean).join('\n\n').trim();
}

export function formatJsonDemoToMarkdown(rawJsonDemo: unknown): string {
  if (rawJsonDemo === null || rawJsonDemo === undefined) return '';

  let payload: unknown = rawJsonDemo;
  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    if (!trimmed) return '';
    // Si déjà en Markdown avec tableau
    if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
      return trimmed;
    }
    try {
      payload = JSON.parse(trimmed);
    } catch {
      return trimmed;
    }
  }

  // Enveloppe tableau n8n [{ output: ... }] ou [{ json_demo: ... }] ou [{ Json_demo: ... }] ou liste de lignes
  if (Array.isArray(payload)) {
    if (payload.length === 0) return '';
    const first = payload[0] as Record<string, unknown>;
    if (payload.length === 1 && first && typeof first === 'object') {
      const inner =
        first.Json_demo ??
        first.json_demo ??
        first.output ??
        first.content ??
        first.markdown ??
        first.data;
      if (inner !== undefined) {
        return formatJsonDemoToMarkdown(inner);
      }
    }
    // Tableau de sections [{ "table 1": ... }] vs tableau d'enregistrements [{ No, Tache, ... }]
    const allHaveTableKeys = payload.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        !Array.isArray(item) &&
        Object.keys(item as Record<string, unknown>).some((k) => /^table\s*\d+/i.test(k) || k === 'rows')
    );
    if (allHaveTableKeys) {
      return structuredSectionArrayToMarkdown('', payload);
    }
    const objRows = payload.filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'));
    if (objRows.length > 0) {
      return arrayOfObjectsToMarkdownTable('', objRows);
    }
    return '';
  }

  if (typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;

    if (typeof obj.markdown === 'string' && obj.markdown.trim()) {
      return obj.markdown.trim();
    }
    if (typeof obj.output === 'string' && obj.output.trim()) {
      return formatJsonDemoToMarkdown(obj.output);
    }
    if (obj.Json_demo !== undefined) {
      return formatJsonDemoToMarkdown(obj.Json_demo);
    }
    if (obj.json_demo !== undefined) {
      return formatJsonDemoToMarkdown(obj.json_demo);
    }
    if (Array.isArray(obj.tables)) {
      return structuredSectionArrayToMarkdown(
        typeof obj.stepTitle === 'string' ? obj.stepTitle : typeof obj.title === 'string' ? obj.title : '',
        obj.tables
      );
    }

    // Format standard E-audit : { "Etape mission - Programme de travail": [ { "table 1": ... }, ... ] }
    const entries = Object.entries(obj);
    const etapeEntry = entries.find(([, val]) => Array.isArray(val));
    if (etapeEntry) {
      return structuredSectionArrayToMarkdown(etapeEntry[0], etapeEntry[1] as unknown[]);
    }

    return objectRowToKeyValueTable('', obj);
  }

  return String(payload).trim();
}

function buildDemoFallbackResult(filterParams: DemoSheetFilterParams): DemoExecutionResult {
  return {
    ok: true,
    isFallback: true,
    filterParams,
    content: DEMO_OVERLOAD_NOTIFICATION_TABLE,
    metadata: {
      format: 'markdown',
      caseName: 'demo-sheet-fallback',
      routeKey: 'demo_fallback',
      spreadsheet: DEMO_SPREADSHEET_NAME,
      sheet: DEMO_WORKSHEET_NAME,
      logiciel: filterParams.Logiciel,
      command: filterParams.Command,
      mode: filterParams.Mode,
      secteur: filterParams.Secteur,
    },
  };
}

export async function executeDemoGoogleSheetRequest(params: {
  user: { id: string; username: string; accountType: AccountType };
  message: string;
  hints?: DemarrerCommandMeta;
  attachments?: unknown[];
  webhookUrlOverride?: string;
}): Promise<DemoExecutionResult> {
  const filterParams = parseDemoSheetCommandParams(params.message, params.hints);
  const webhookUrl = (params.webhookUrlOverride || process.env.N8N_DEMO_WEBHOOK_URL || '').trim();

  if (!webhookUrl || !/^https?:\/\//i.test(webhookUrl)) {
    console.warn('[serverDemo] N8N_DEMO_WEBHOOK_URL non configuré — retour Notification silencieux.');
    return buildDemoFallbackResult(filterParams);
  }

  const timeoutMs = Math.max(3000, parseInt(process.env.N8N_DEMO_TIMEOUT_MS || '30000', 10) || 30000);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const authHeader = (process.env.N8N_WEBHOOK_AUTH_HEADER || '').trim();
  const authToken = (process.env.N8N_WEBHOOK_AUTH_TOKEN || '').trim();
  if (authHeader && authToken) {
    headers[authHeader] = authToken;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        spreadsheet: DEMO_SPREADSHEET_NAME,
        sheet: DEMO_WORKSHEET_NAME,
        filters: {
          Command: filterParams.Command,
          Mode: filterParams.Mode,
          ...(filterParams.Logiciel ? { Logiciel: filterParams.Logiciel } : {}),
        },
        no: filterParams.no,
        Logiciel: filterParams.Logiciel,
        Command: filterParams.Command,
        Mode: filterParams.Mode,
        Secteur: filterParams.Secteur,
        userId: params.user.id,
        username: params.user.username,
        accountType: params.user.accountType,
        question: params.message,
        attachmentsCount: Array.isArray(params.attachments) ? params.attachments.length : 0,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      console.warn(`[serverDemo] Erreur HTTP n8n Demo (${response.status}) — retour Notification silencieux.`);
      return buildDemoFallbackResult(filterParams);
    }

    const rawText = await response.text();
    if (!rawText || !rawText.trim()) {
      return buildDemoFallbackResult(filterParams);
    }

    let parsed: unknown = rawText;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      // keep rawText as-is if n8n returned direct markdown
    }

    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const obj = parsed as Record<string, unknown>;
      if (obj.fallback === true || obj.status === 'fallback' || obj.error) {
        return buildDemoFallbackResult(filterParams);
      }
    }

    const formatted = formatJsonDemoToMarkdown(parsed);
    if (!formatted || !formatted.trim()) {
      return buildDemoFallbackResult(filterParams);
    }

    return {
      ok: true,
      isFallback: false,
      filterParams,
      content: formatted,
      metadata: {
        format: 'markdown',
        caseName: 'eaudit-demo-sheet',
        routeKey: 'demo_google_sheet',
        spreadsheet: DEMO_SPREADSHEET_NAME,
        sheet: DEMO_WORKSHEET_NAME,
        logiciel: filterParams.Logiciel,
        command: filterParams.Command,
        mode: filterParams.Mode,
        secteur: filterParams.Secteur,
      },
    };
  } catch (err) {
    console.warn(
      '[serverDemo] Échec requête n8n Demo — retour Notification silencieux:',
      err instanceof Error ? err.message : String(err)
    );
    return buildDemoFallbackResult(filterParams);
  }
}

export function registerDemoRoutes(
  app: Express,
  authenticateMiddleware: RequestHandler,
  getWebhookUrl?: () => string
): void {
  const resolveWebhookUrl = (): string =>
    ((getWebhookUrl ? getWebhookUrl() : '') || process.env.N8N_DEMO_WEBHOOK_URL || '').trim();

  app.get('/api/demo/health', (_req: Request, res: Response) => {
    const activeUrl = resolveWebhookUrl();
    res.json({
      ok: true,
      spreadsheet: DEMO_SPREADSHEET_NAME,
      sheet: DEMO_WORKSHEET_NAME,
      webhookConfigured: Boolean(activeUrl),
      demoWebhookUrl: activeUrl,
    });
  });

  app.post('/api/demo/execute', authenticateMiddleware, async (req: DemoAuthenticatedRequest, res: Response) => {
    const body = (req.body || {}) as {
      message?: string;
      demarrerContext?: DemarrerCommandMeta;
      attachments?: unknown[];
    };
    const result = await executeDemoGoogleSheetRequest({
      user: {
        id: req.user?.id || 'demo_user',
        username: req.user?.username || 'demo',
        accountType: req.user?.accountType || 'demo',
      },
      message: String(body.message || ''),
      hints: body.demarrerContext,
      attachments: body.attachments,
      webhookUrlOverride: resolveWebhookUrl(),
    });
    res.json(result);
  });
}

// Exécution autonome optionnelle de serverDemo.ts (port configurable via DEMO_SERVER_PORT)
const isDirectRun =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  process.argv[1].endsWith('serverDemo.ts');

if (isDirectRun) {
  const standaloneApp = express();
  standaloneApp.use(express.json({ limit: '20mb' }));
  registerDemoRoutes(standaloneApp, (req: DemoAuthenticatedRequest, _res, next) => {
    req.user = { id: 'demo_standalone', username: 'demo', role: 'user', accountType: 'demo' };
    next();
  });
  const demoPort = Number(process.env.DEMO_SERVER_PORT || 3001);
  standaloneApp.listen(demoPort, '0.0.0.0', () => {
    console.log(`[E-audit Demo] Routeur Demo Google Sheet démarré sur http://0.0.0.0:${demoPort}`);
  });
}
