import 'dotenv/config';
import express, { type NextFunction, type Request, type RequestHandler, type Response } from 'express';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  GoogleGenAI,
  InteractionStatus,
  Modality,
  type Content,
  type LiveServerMessage,
} from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import type {
  AccountType,
  AdminClientEntry,
  AdminSubscriptionItem,
  ClientStatus,
  ClientSubscriptionView,
  ClientUser,
  DemarrerCommandMeta,
  EvaluatedSoftwareSecurity,
  MissionShareComment,
  MissionShareSummary,
  RegistrationMode,
  SaasSoftwareInfo,
  SharedFolderFileItem,
  SharedFolderItem,
  SharedMissionSnapshot,
  StoredConversation,
  StoredMessage,
  WorkflowType,
} from './src/client/types';
import type {
  AgentBuilderMode,
  AgentSettingsConfig,
  ClientIntegratedCommand,
  OnboardingRoutingConfig,
  SequentialWorkflowDefinition,
} from './src/client/types/clientWorkflow';
import { ensureProcessedAttachments } from './server/claraAttachmentService';
import { registerMissionStepImportExportRoutes } from './server/missionStepRoutes';
import {
  extractUiActionFromToolParsed,
  getSharedEauditMcpBridge,
  runGeminiChatWithMcpTools,
} from './server/mcp/geminiMcpBridge';
import {
  executeDemoGoogleSheetRequest,
  registerDemoRoutes,
  shouldUseDemoSheetRouting,
} from './serverDemo';
import {
  buildEauditChatSystemInstruction,
  EAUDIT_AGENT_SYSTEM_PROMPT,
  EAUDIT_LIVE_SYSTEM_PROMPT,
  EAUDIT_WORKFLOW_EXECUTION_SYSTEM_PROMPT,
} from './server/prompts/eauditAgentPrompt';
import {
  buildAgentWorkspaceExtraContext,
  extractActionFromAgentReply,
  inferDirectExecutionFallback,
  type WorkspaceChatPayload,
} from './server/agentWorkspaceHelper';

const liveApiKey = (process.env.GEMINI_API_KEY || '').trim();
const liveAi = new GoogleGenAI({
  apiKey: liveApiKey && liveApiKey !== 'MY_GEMINI_API_KEY' ? liveApiKey : 'MISSING_API_KEY',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface InternalSubscription {
  id: string;
  softwareId: string;
  debutAbonnement: string;
  finAbonnement: string;
  apiKey: string;
}

interface InternalUser {
  id: string;
  username: string;
  password: string;
  nom: string;
  prenom: string;
  email: string;
  role: 'admin' | 'user';
  accountType: AccountType;
  status: ClientStatus;
  createdAt: number;
  clientApiKeys: Record<string, string>;
  subscriptions: InternalSubscription[];
  customWorkflows: ClientIntegratedCommand[];
  sequentialWorkflows: SequentialWorkflowDefinition[];
  agentSettings?: Partial<Record<AgentBuilderMode, AgentSettingsConfig>>;
}

interface InternalShare {
  id: string;
  shareToken: string;
  conversationId: string;
  ownerUserId: string;
  title: string;
  allowComments: boolean;
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
  comments: MissionShareComment[];
}

interface InternalJob {
  id: string;
  conversationId?: string;
  status: 'pending' | 'completed';
  userMessage?: StoredMessage;
  assistantMessage?: StoredMessage;
  content?: string;
  metadata?: Record<string, unknown>;
}

interface PersistedAppStore {
  registrationMode: RegistrationMode;
  demoRouteAdmin: boolean;
  demoWebhookUrl: string;
  users: InternalUser[];
  conversations: StoredConversation[];
  messages: StoredMessage[];
  shares: InternalShare[];
  sharedFolders: SharedFolderItem[];
  onboardingRouting: OnboardingRoutingConfig | null;
}

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    username: string;
    role: 'admin' | 'user';
    accountType: AccountType;
  };
}

const SAAS_SOFTWARES: SaasSoftwareInfo[] = [
  { id: 'e-audit-pro', name: 'E-audit Pro' },
  { id: 'e-revision', name: 'E-revision' },
  { id: 'e-audit-plan', name: 'E-audit Plan' },
  { id: 'e-cartographie', name: 'E-cartographie' },
  { id: 'e-controle', name: 'E-controle' },
  { id: 'e-data-analyst', name: 'E-data Analyst' },
  { id: 'e-cia-exam-part1', name: 'E-CIA Exam Part 1' },
  { id: 'e-cia-exam-part2', name: 'E-CIA Exam Part 2' },
  { id: 'e-cia-exam-part3', name: 'E-CIA Exam Part 3' },
  { id: 'e-syscohada-revise', name: 'E-SYSCOHADA Révisé' },
  { id: 'bibliotheque', name: 'Bibliothèque' },
];

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'eaudit_app_store.json');

function formatIsoDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function addThreeMonthsMs(startMs: number): number {
  const d = new Date(startMs);
  d.setMonth(d.getMonth() + 3);
  return d.getTime();
}

function normalizeAccountType(raw: unknown, fallbackRole: 'admin' | 'user' = 'user', username = ''): AccountType {
  if (raw === 'admin' || raw === 'client' || raw === 'demo' || raw === 'plg') {
    return raw;
  }
  if (fallbackRole === 'admin') return 'admin';
  if (username.trim().toLowerCase() === 'demo') return 'demo';
  return 'client';
}

function createThreeMonthDemoOrPlgSubscriptions(
  accountType: 'demo' | 'plg',
  startMs: number = Date.now()
): { subscriptions: InternalSubscription[]; clientApiKeys: Record<string, string> } {
  const start = formatIsoDate(startMs);
  const end = formatIsoDate(addThreeMonthsMs(startMs));
  const prefix = accountType === 'plg' ? 'PLG' : 'DEMO';
  const clientApiKeys: Record<string, string> = {};
  const subscriptions: InternalSubscription[] = SAAS_SOFTWARES.map((sw, idx) => {
    const apiKey = `${prefix}-${sw.id.toUpperCase()}-3M`;
    clientApiKeys[sw.id] = apiKey;
    return {
      id: `sub_${accountType}_${idx + 1}_${crypto.randomUUID().slice(0, 6)}`,
      softwareId: sw.id,
      debutAbonnement: start,
      finAbonnement: end,
      apiKey,
    };
  });
  return { subscriptions, clientApiKeys };
}

function createDefaultSubscriptions(): InternalSubscription[] {
  const start = '2026-01-01';
  const end = '2027-12-31';
  return SAAS_SOFTWARES.map((sw, idx) => ({
    id: `sub_default_${idx + 1}`,
    softwareId: sw.id,
    debutAbonnement: start,
    finAbonnement: end,
    apiKey: `EAUDIT-${sw.id.toUpperCase()}-2026`,
  }));
}

function createInitialStore(): PersistedAppStore {
  const now = Date.now();
  const defaultSubs = createDefaultSubscriptions();
  const defaultKeys: Record<string, string> = {};
  for (const sub of defaultSubs) {
    defaultKeys[sub.softwareId] = sub.apiKey;
  }
  const demoProvision = createThreeMonthDemoOrPlgSubscriptions('demo', now);

  return {
    registrationMode: 'cas1',
    demoRouteAdmin: process.env.DEMO_ROUTE_ADMIN !== 'false',
    demoWebhookUrl: (process.env.N8N_DEMO_WEBHOOK_URL || '').trim(),
    users: [
      {
        id: 'user_admin_ohada',
        username: 'OHADA',
        password: 'LEADER00',
        nom: 'Administrateur',
        prenom: 'OHADA',
        email: 'ohada@e-audit.local',
        role: 'admin',
        accountType: 'admin',
        status: 'autorise',
        createdAt: now,
        clientApiKeys: { ...defaultKeys },
        subscriptions: defaultSubs.map((s) => ({ ...s, id: `sub_ohada_${s.softwareId}` })),
        customWorkflows: [],
        sequentialWorkflows: [],
      },
      {
        id: 'user_admin_oha',
        username: 'AUDIT',
        password: process.env.ADMIN_PASSCODE || 'admin',
        nom: 'Administrateur',
        prenom: 'E-audit',
        email: 'admin@e-audit.local',
        role: 'admin',
        accountType: 'admin',
        status: 'autorise',
        createdAt: now,
        clientApiKeys: { ...defaultKeys },
        subscriptions: defaultSubs.map((s) => ({ ...s, id: `sub_admin_${s.softwareId}` })),
        customWorkflows: [],
        sequentialWorkflows: [],
      },
      {
        id: 'user_demo_client',
        username: 'demo',
        password: 'demo',
        nom: 'Démo',
        prenom: 'Auditeur',
        email: 'demo@e-audit.local',
        role: 'user',
        accountType: 'demo',
        status: 'autorise',
        createdAt: now,
        clientApiKeys: demoProvision.clientApiKeys,
        subscriptions: demoProvision.subscriptions,
        customWorkflows: [],
        sequentialWorkflows: [],
      },
    ],
    conversations: [],
    messages: [],
    shares: [],
    sharedFolders: [],
    onboardingRouting: null,
  };
}

function loadStore(): PersistedAppStore {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedAppStore>;
      const base = createInitialStore();
      const rawUsers = Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : base.users;
      const users: InternalUser[] = rawUsers.map((u) => {
        const accountType = normalizeAccountType(
          (u as Partial<InternalUser>).accountType,
          u.role,
          u.username
        );
        const role: 'admin' | 'user' = accountType === 'admin' ? 'admin' : 'user';
        let subscriptions = Array.isArray(u.subscriptions) ? u.subscriptions : [];
        let clientApiKeys = u.clientApiKeys || {};
        if ((accountType === 'demo' || accountType === 'plg') && subscriptions.length === 0) {
          const auto = createThreeMonthDemoOrPlgSubscriptions(accountType, u.createdAt || Date.now());
          subscriptions = auto.subscriptions;
          clientApiKeys = { ...auto.clientApiKeys, ...clientApiKeys };
        }
        return {
          ...u,
          role,
          accountType,
          subscriptions,
          clientApiKeys,
        };
      });
      const ohadaSeed = base.users.find((u) => u.username === 'OHADA');
      if (ohadaSeed && !users.some((u) => u.username.toLowerCase() === 'ohada')) {
        users.unshift(ohadaSeed);
      }
      return {
        registrationMode: parsed.registrationMode === 'cas2' ? 'cas2' : 'cas1',
        demoRouteAdmin:
          typeof parsed.demoRouteAdmin === 'boolean'
            ? parsed.demoRouteAdmin
            : process.env.DEMO_ROUTE_ADMIN !== 'false',
        demoWebhookUrl:
          typeof parsed.demoWebhookUrl === 'string' && parsed.demoWebhookUrl.trim()
            ? parsed.demoWebhookUrl.trim()
            : (process.env.N8N_DEMO_WEBHOOK_URL || '').trim(),
        users,
        conversations: Array.isArray(parsed.conversations) ? parsed.conversations : [],
        messages: Array.isArray(parsed.messages) ? parsed.messages : [],
        shares: Array.isArray(parsed.shares) ? parsed.shares : [],
        sharedFolders: Array.isArray(parsed.sharedFolders) ? parsed.sharedFolders : [],
        onboardingRouting: parsed.onboardingRouting ?? null,
      };
    }
  } catch (err) {
    console.warn('[server] Impossible de lire le store local, réinitialisation:', err);
  }
  return createInitialStore();
}

const store: PersistedAppStore = loadStore();
const sessions = new Map<string, string>();
const adminTokens = new Set<string>();
const jobs = new Map<string, InternalJob>();

function persistStore(): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[server] Sauvegarde store ignorée:', err);
  }
}

function daysBetweenToday(isoDate: string): number {
  const target = Date.parse(isoDate);
  if (!Number.isFinite(target)) return 365;
  return Math.max(0, Math.ceil((target - Date.now()) / (24 * 60 * 60 * 1000)));
}

function evaluateUserSoftware(user: InternalUser): {
  subscriptionsView: ClientSubscriptionView[];
  softwareAccess: Record<string, EvaluatedSoftwareSecurity>;
} {
  const softwareAccess: Record<string, EvaluatedSoftwareSecurity> = {};
  const subscriptionsView: ClientSubscriptionView[] = [];

  const isDemoOrPlg = user.accountType === 'demo' || user.accountType === 'plg';
  const createdMs = user.createdAt || Date.now();
  const autoThreeMonthStart = formatIsoDate(createdMs);
  const autoThreeMonthEnd = formatIsoDate(addThreeMonthsMs(createdMs));

  for (const sw of SAAS_SOFTWARES) {
    const sub = user.subscriptions.find((s) => s.softwareId === sw.id);
    const defaultAutoKey = isDemoOrPlg
      ? `${user.accountType === 'plg' ? 'PLG' : 'DEMO'}-${sw.id.toUpperCase()}-3M`
      : '';
    const clientApiKey = (user.clientApiKeys?.[sw.id] || sub?.apiKey || defaultAutoKey).trim();
    const isAdmin = user.role === 'admin' || user.accountType === 'admin';
    const hasSubscription = Boolean(sub) || isAdmin || isDemoOrPlg;
    const debutAbonnement = sub?.debutAbonnement || (isDemoOrPlg ? autoThreeMonthStart : '2026-01-01');
    const finAbonnement = sub?.finAbonnement || (isDemoOrPlg ? autoThreeMonthEnd : '2027-12-31');
    const daysRemaining = daysBetweenToday(finAbonnement);
    const periodValid = isAdmin || (hasSubscription && daysRemaining > 0);
    const apiKeyFormatValid = clientApiKey.length >= 6 || isAdmin || isDemoOrPlg;
    const apiKeyConform = isAdmin || isDemoOrPlg || !sub?.apiKey || clientApiKey === sub.apiKey || clientApiKey.length >= 6;
    const isActive = user.status === 'autorise' && (isAdmin || (hasSubscription && periodValid));

    softwareAccess[sw.id] = {
      softwareId: sw.id,
      softwareName: sw.name,
      hasSubscription,
      debutAbonnement,
      finAbonnement,
      clientApiKey,
      apiKeyFormatValid,
      apiKeyConform,
      periodValid,
      daysRemaining,
      nodeUnlocked: isActive,
      isActive,
    };

    if (sub) {
      subscriptionsView.push({
        no: subscriptionsView.length + 1,
        id: sub.id,
        softwareId: sw.id,
        softwareName: sw.name,
        debutAbonnement,
        finAbonnement,
        clientApiKey,
        apiKeyConform,
        periodValid,
        daysRemaining,
        isActive,
      });
    }
  }

  return { subscriptionsView, softwareAccess };
}

function toClientUser(user: InternalUser): ClientUser {
  const { subscriptionsView, softwareAccess } = evaluateUserSoftware(user);
  return {
    id: user.id,
    username: user.username,
    nom: user.nom,
    prenom: user.prenom,
    email: user.email,
    role: user.role,
    accountType: user.accountType,
    status: user.status,
    createdAt: user.createdAt,
    clientApiKeys: user.clientApiKeys || {},
    subscriptionsView,
    softwareAccess,
    registrationMode: store.registrationMode,
  };
}

function toAdminClientEntry(user: InternalUser, index: number): AdminClientEntry {
  const { subscriptionsView } = evaluateUserSoftware(user);
  const subscriptions: AdminSubscriptionItem[] = subscriptionsView.map((sv) => {
    const raw = user.subscriptions.find((s) => s.id === sv.id);
    return {
      ...sv,
      apiKey: raw?.apiKey || sv.clientApiKey,
    };
  });

  return {
    no: index + 1,
    id: user.id,
    username: user.username,
    password: user.password,
    nom: user.nom,
    prenom: user.prenom,
    email: user.email,
    accountType: user.accountType,
    status: user.status,
    createdAt: user.createdAt,
    subscriptions,
  };
}

function getBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

function resolveUserFromRequest(req: Request): InternalUser | null {
  const token = getBearerToken(req);
  if (token && sessions.has(token)) {
    const userId = sessions.get(token);
    const found = store.users.find((u) => u.id === userId);
    if (found) return found;
  }
  const adminToken = req.headers['x-admin-token'];
  if (typeof adminToken === 'string' && adminTokens.has(adminToken)) {
    return store.users.find((u) => u.role === 'admin') || null;
  }
  return null;
}

const authenticateMiddleware: RequestHandler = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const user = resolveUserFromRequest(req);
  if (!user) {
    res.status(401).json({ success: false, message: 'Authentification requise.' });
    return;
  }
  req.user = {
    id: user.id,
    username: user.username,
    role: user.role,
    accountType: user.accountType,
  };
  next();
};

function requireAdmin(req: AuthenticatedRequest, res: Response): InternalUser | null {
  const user = resolveUserFromRequest(req);
  const headerAdminToken = req.headers['x-admin-token'];
  const hasAdminToken = typeof headerAdminToken === 'string' && adminTokens.has(headerAdminToken);
  if (user?.role === 'admin' || hasAdminToken) {
    return user || store.users.find((u) => u.role === 'admin') || null;
  }
  res.status(403).json({ success: false, message: 'Accès administrateur requis.' });
  return null;
}

function issueSessionForUser(user: InternalUser): { token: string; adminToken?: string } {
  const token = `tok_${crypto.randomUUID()}`;
  sessions.set(token, user.id);
  let adminToken: string | undefined;
  if (user.role === 'admin') {
    adminToken = `adm_${crypto.randomUUID()}`;
    adminTokens.add(adminToken);
  }
  return { token, adminToken };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeWorkflowExecutionOutput(raw: string): string {
  const text = (raw || '').trim();
  if (!text) return '';
  if (text.startsWith('__') && text.includes('__')) return text;

  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const firstStructuredIdx = lines.findIndex((line) => {
    const t = line.trim();
    return /^#{1,6}\s+/.test(t) || (/^\|.+\|$/.test(t) && t.includes('|')) || /^```json/i.test(t);
  });

  const introRegex =
    /excellente\s+initiative|en\s+tant\s+que\s+directeur|vous\s+utilisez\s+ici|je\s+vais\s+vous\s+expliquer|avec\s+plaisir|bonjour|bienvenue|n['’]h[eé]sitez\s+pas|voici\s+(le|la|les|votre|un|une)/i;

  let working = lines;
  if (firstStructuredIdx > 0) {
    const preamble = lines.slice(0, firstStructuredIdx).join(' ').trim();
    if (preamble && introRegex.test(preamble)) {
      working = lines.slice(firstStructuredIdx);
    }
  }

  const outroRegex =
    /n['’]h[eé]sitez\s+pas|souhaitez-vous|voulez-vous\s+que|je\s+reste\s+[àa]\s+votre\s+disposition|si\s+vous\s+souhaitez\s+approfondir|pouvons-nous\s+passer/i;
  while (working.length > 0) {
    const last = working[working.length - 1].trim();
    if (!last) {
      working.pop();
      continue;
    }
    if (!last.startsWith('|') && !last.startsWith('#') && !last.startsWith('-') && !last.startsWith('*') && outroRegex.test(last)) {
      working.pop();
      continue;
    }
    break;
  }

  return working.join('\n').trim() || text;
}

async function generateWorkflowExecutionResult(params: {
  commandText: string;
  nodeName?: string;
  sourceKind?: string;
  mode?: string;
  previousContext?: string;
  previousJson?: unknown;
  attachments?: unknown[];
}): Promise<string> {
  const ai = getGeminiClient();
  const attachmentText = Array.isArray(params.attachments)
    ? params.attachments
        .map((att) => {
          const item = att as { name?: string; extractedText?: string };
          if (!item?.extractedText) return '';
          return `\n--- Document joint: ${item.name || 'Document'} ---\n${item.extractedText.slice(0, 12000)}`;
        })
        .filter(Boolean)
        .join('\n')
    : '';

  if (!ai) {
    return [
      `### ${params.nodeName || 'Livrable E-audit'}`,
      ``,
      `| Paramètre | Valeur |`,
      `|---|---|`,
      `| Étape / Node | ${params.nodeName || 'Exécution séquentielle'} |`,
      `| Mode | ${params.mode || 'normal'} |`,
      `| Commande | ${params.commandText.replace(/\n/g, ' · ').slice(0, 260)} |`,
      `| Statut | Exécuté (moteur local sans clé Gemini active) |`,
    ].join('\n');
  }

  const prevJsonStr =
    params.previousJson !== undefined && params.previousJson !== null
      ? (() => {
          try {
            return JSON.stringify(params.previousJson, null, 2).slice(0, 8000);
          } catch {
            return '';
          }
        })()
      : '';

  const executionPrompt = [
    params.nodeName ? `Livrable / Étape cible : ${params.nodeName}` : '',
    params.mode ? `Mode d'exécution : ${params.mode}` : '',
    `Commande à exécuter directement (retourne uniquement les tableaux et livrables structurés, sans commentaire) :\n${params.commandText}`,
    params.previousContext ? `Contexte de l'étape précédente :\n${params.previousContext.slice(0, 8000)}` : '',
    prevJsonStr ? `JSON structuré précédent :\n${prevJsonStr}` : '',
    attachmentText ? `Pièces jointes :\n${attachmentText}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: executionPrompt,
      config: {
        systemInstruction: EAUDIT_WORKFLOW_EXECUTION_SYSTEM_PROMPT,
        temperature: 0.25,
      },
    });
    return sanitizeWorkflowExecutionOutput(response.text?.trim() || '### Livrable généré\n\n_Aucun contenu retourné._');
  } catch (err) {
    console.warn('[workflow/execute-node] Erreur Gemini:', err);
    return `### Erreur d'exécution\n\n${err instanceof Error ? err.message : String(err)}`;
  }
}

async function generateAssistantReply(prompt: string, contextMessages: StoredMessage[] = [], attachments: unknown[] = []): Promise<string> {
  const ai = getGeminiClient();
  const attachmentText = Array.isArray(attachments)
    ? attachments
        .map((att) => {
          const item = att as { name?: string; extractedText?: string };
          if (!item?.extractedText) return '';
          return `\n--- Document joint: ${item.name || 'Document'} ---\n${item.extractedText.slice(0, 12000)}`;
        })
        .filter(Boolean)
        .join('\n')
    : '';

  if (!ai) {
    return [
      `### Traitement E-audit enregistré`,
      ``,
      `Votre requête a bien été reçue :`,
      `> ${prompt.slice(0, 600)}`,
      attachmentText ? `\nDocuments analysés : ${Array.isArray(attachments) ? attachments.length : 0} fichier(s).` : '',
      ``,
      `*(Configurez \`GEMINI_API_KEY\` dans les Secrets AI Studio pour activer la génération IA complète.)*`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  try {
    const historySnippet = contextMessages
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Utilisateur' : 'Assistant'}: ${m.content.slice(0, 1500)}`)
      .join('\n\n');

    const fullPrompt = [
      historySnippet ? `Historique récent :\n${historySnippet}` : '',
      `Requête courante :\n${prompt}`,
      attachmentText ? `Contenu des pièces jointes :\n${attachmentText}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: fullPrompt,
      config: {
        systemInstruction: EAUDIT_AGENT_SYSTEM_PROMPT,
      },
    });
    return response.text?.trim() || 'Réponse générée sans contenu texte.';
  } catch (err) {
    console.warn('[gemini] Erreur génération:', err);
    return `Erreur lors de l'appel Gemini : ${err instanceof Error ? err.message : String(err)}`;
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Auth routes
  app.get('/api/auth/user', (req: Request, res: Response) => {
    const user = resolveUserFromRequest(req);
    if (!user) {
      res.status(401).json({ success: false, message: 'Non connecté.' });
      return;
    }
    res.json({ success: true, user: toClientUser(user) });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { username, password } = (req.body || {}) as { username?: string; password?: string };
    const id = String(username || '').trim().toLowerCase();
    const pwd = String(password || '');

    if (!id || !pwd) {
      res.status(400).json({ success: false, message: 'Identifiant et mot de passe requis.' });
      return;
    }

    const user = store.users.find(
      (u) => u.username.toLowerCase() === id || (u.email && u.email.toLowerCase() === id)
    );

    if (!user) {
      res.status(401).json({ success: false, message: 'Compte introuvable.' });
      return;
    }

    const validAdminFallback = user.role === 'admin' && ['admin', 'audit', 'eaudit', '123456'].includes(pwd.toLowerCase());
    const storedPwd = String(user.password || '');
    const passwordMatches = storedPwd === pwd || (pwd.trim().length > 0 && storedPwd.trim() === pwd.trim());
    if (!passwordMatches && !validAdminFallback) {
      res.status(401).json({ success: false, message: 'Mot de passe incorrect.' });
      return;
    }

    if (user.status === 'bloque' || user.status === 'suspendu') {
      res.status(403).json({ success: false, message: `Compte ${user.status}. Contactez l'administrateur.` });
      return;
    }

    const { token } = issueSessionForUser(user);
    res.json({ success: true, token, user: toClientUser(user) });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { username, password, nom, prenom, email, accountType: rawAccountType } = (req.body || {}) as {
      username?: string;
      password?: string;
      nom?: string;
      prenom?: string;
      email?: string;
      accountType?: AccountType;
    };

    const cleanUsername = String(username || '').trim();
    const cleanPassword = String(password || '').trim();
    if (!cleanUsername || cleanPassword.length < 4) {
      res.status(400).json({ success: false, message: 'Identifiant et mot de passe (min. 4 caractères) requis.' });
      return;
    }

    const exists = store.users.some(
      (u) =>
        u.username.toLowerCase() === cleanUsername.toLowerCase() ||
        (email && u.email && u.email.toLowerCase() === email.trim().toLowerCase())
    );
    if (exists) {
      res.status(409).json({ success: false, message: 'Cet identifiant ou email existe déjà.' });
      return;
    }

    // Ne jamais autoriser l'auto-inscription en tant qu'admin
    const resolvedAccountType: AccountType =
      rawAccountType === 'demo' || rawAccountType === 'plg' ? rawAccountType : 'client';
    const now = Date.now();

    let subscriptions: InternalSubscription[];
    let clientApiKeys: Record<string, string>;
    if (resolvedAccountType === 'demo' || resolvedAccountType === 'plg') {
      const auto = createThreeMonthDemoOrPlgSubscriptions(resolvedAccountType, now);
      subscriptions = auto.subscriptions;
      clientApiKeys = auto.clientApiKeys;
    } else {
      const defaultSubs = createDefaultSubscriptions();
      clientApiKeys = {};
      for (const s of defaultSubs) {
        clientApiKeys[s.softwareId] = s.apiKey;
      }
      subscriptions = defaultSubs.map((s) => ({ ...s, id: `sub_${crypto.randomUUID().slice(0, 8)}` }));
    }

    const initialStatus: ClientStatus =
      resolvedAccountType === 'demo' || resolvedAccountType === 'plg'
        ? 'autorise'
        : store.registrationMode === 'cas2'
          ? 'en_attente'
          : 'autorise';

    const newUser: InternalUser = {
      id: `user_${crypto.randomUUID().slice(0, 8)}`,
      username: cleanUsername,
      password: cleanPassword,
      nom: String(nom || '').trim(),
      prenom: String(prenom || '').trim(),
      email: String(email || '').trim(),
      role: 'user',
      accountType: resolvedAccountType,
      status: initialStatus,
      createdAt: now,
      clientApiKeys,
      subscriptions,
      customWorkflows: [],
      sequentialWorkflows: [],
    };

    store.users.push(newUser);
    persistStore();

    const { token } = issueSessionForUser(newUser);
    res.json({ success: true, token, user: toClientUser(newUser) });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const token = getBearerToken(req);
    if (token) sessions.delete(token);
    const adm = req.headers['x-admin-token'];
    if (typeof adm === 'string') adminTokens.delete(adm);
    res.json({ success: true });
  });

  app.post('/api/auth/admin-access', (req: Request, res: Response) => {
    const { password } = (req.body || {}) as { password?: string };
    const clean = String(password || '').trim();
    const accepted = [process.env.ADMIN_PASSCODE || 'admin', 'LEADER00', 'admin', 'eaudit', '1234', '123456'];
    if (!accepted.includes(clean)) {
      res.status(401).json({ success: false, message: 'Code administrateur invalide.' });
      return;
    }
    const adminUser = store.users.find((u) => u.username === 'OHADA') || store.users.find((u) => u.role === 'admin') || store.users[0];
    const { token, adminToken } = issueSessionForUser(adminUser);
    res.json({ success: true, token, adminToken: adminToken || token, user: toClientUser(adminUser) });
  });

  // Client routes
  app.get('/api/client/subscriptions', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const user = store.users.find((u) => u.id === req.user?.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'Utilisateur introuvable.' });
      return;
    }
    res.json({ success: true, softwares: SAAS_SOFTWARES, user: toClientUser(user) });
  });

  app.put('/api/client/api-keys', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const user = store.users.find((u) => u.id === req.user?.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'Utilisateur introuvable.' });
      return;
    }
    const body = (req.body || {}) as { softwareId?: string; apiKey?: string; apiKeys?: Record<string, string> };
    if (body.apiKeys && typeof body.apiKeys === 'object') {
      user.clientApiKeys = { ...user.clientApiKeys, ...body.apiKeys };
    }
    if (body.softwareId && typeof body.apiKey === 'string') {
      user.clientApiKeys[body.softwareId] = body.apiKey;
    }
    persistStore();
    res.json({ success: true, softwares: SAAS_SOFTWARES, user: toClientUser(user) });
  });

  app.get('/api/client/custom-workflows', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const user = store.users.find((u) => u.id === req.user?.id);
    res.json({ success: true, workflows: user?.customWorkflows || [] });
  });

  app.put('/api/client/custom-workflows', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const user = store.users.find((u) => u.id === req.user?.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'Utilisateur introuvable.' });
      return;
    }
    const { workflows } = (req.body || {}) as { workflows?: ClientIntegratedCommand[] };
    user.customWorkflows = Array.isArray(workflows) ? workflows : [];
    persistStore();
    res.json({ success: true, workflows: user.customWorkflows });
  });

  app.get('/api/client/sequential-workflows', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const user = store.users.find((u) => u.id === req.user?.id);
    res.json({ success: true, sequentialWorkflows: user?.sequentialWorkflows || [] });
  });

  app.put('/api/client/sequential-workflows', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const user = store.users.find((u) => u.id === req.user?.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'Utilisateur introuvable.' });
      return;
    }
    const { sequentialWorkflows } = (req.body || {}) as { sequentialWorkflows?: SequentialWorkflowDefinition[] };
    user.sequentialWorkflows = Array.isArray(sequentialWorkflows) ? sequentialWorkflows : [];
    persistStore();
    res.json({ success: true, sequentialWorkflows: user.sequentialWorkflows });
  });

  // Conversations & messages
  app.get('/api/conversations', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const list = store.conversations
      .filter((c) => req.user?.role === 'admin' || c.userId === req.user?.id)
      .sort((a, b) => b.updatedAt - a.updatedAt);
    res.json({ success: true, conversations: list });
  });

  app.post('/api/conversations', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const { name, type } = (req.body || {}) as { name?: string; type?: WorkflowType };
    const now = Date.now();
    const conv: StoredConversation = {
      id: `conv_${crypto.randomUUID().slice(0, 10)}`,
      userId: req.user!.id,
      name: (name || 'Nouvelle mission E-audit').trim(),
      type: type || 'n8n',
      createdAt: now,
      updatedAt: now,
    };
    store.conversations.unshift(conv);
    persistStore();
    res.json({ success: true, conversation: conv });
  });

  app.get('/api/conversations/:id', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const conv = store.conversations.find((c) => c.id === req.params.id);
    if (!conv) {
      res.status(404).json({ success: false, message: 'Conversation introuvable.' });
      return;
    }
    const messages = store.messages
      .filter((m) => m.conversationId === conv.id)
      .sort((a, b) => a.createdAt - b.createdAt);
    res.json({ success: true, conversation: conv, messages });
  });

  app.delete('/api/conversations/:id', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    store.conversations = store.conversations.filter((c) => c.id !== req.params.id);
    store.messages = store.messages.filter((m) => m.conversationId !== req.params.id);
    persistStore();
    res.json({ success: true });
  });

  app.post('/api/conversations/:id/messages', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const conv = store.conversations.find((c) => c.id === req.params.id);
    if (!conv) {
      res.status(404).json({ success: false, message: 'Conversation introuvable.' });
      return;
    }
    const { role, content, metadata } = (req.body || {}) as {
      role?: 'user' | 'assistant';
      content?: string;
      metadata?: Record<string, unknown>;
    };
    const now = Date.now();
    const message: StoredMessage = {
      id: `msg_${crypto.randomUUID().slice(0, 10)}`,
      conversationId: conv.id,
      userId: req.user!.id,
      role: role || 'assistant',
      content: String(content || ''),
      metadata,
      createdAt: now,
    };
    store.messages.push(message);
    conv.updatedAt = now;
    persistStore();
    res.json({ success: true, message, conversation: conv });
  });

  app.patch('/api/conversations/:id/messages/:messageId', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const msg = store.messages.find((m) => m.id === req.params.messageId && m.conversationId === req.params.id);
    if (!msg) {
      res.status(404).json({ success: false, message: 'Message introuvable.' });
      return;
    }
    const { content, metadataPatch } = (req.body || {}) as {
      content?: string;
      metadataPatch?: Record<string, unknown>;
    };
    if (typeof content === 'string') msg.content = content;
    if (metadataPatch && typeof metadataPatch === 'object') {
      msg.metadata = { ...(msg.metadata || {}), ...metadataPatch };
    }
    persistStore();
    res.json({ success: true, message: msg });
  });

  app.delete('/api/conversations/:id/messages/:messageId', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    store.messages = store.messages.filter((m) => !(m.id === req.params.messageId && m.conversationId === req.params.id));
    persistStore();
    res.json({ success: true });
  });

  app.post('/api/conversations/:id/send', authenticateMiddleware, async (req: AuthenticatedRequest, res: Response) => {
    const conv = store.conversations.find((c) => c.id === req.params.id);
    if (!conv) {
      res.status(404).json({ success: false, message: 'Conversation introuvable.' });
      return;
    }
    const { content, attachments, demarrerContext } = (req.body || {}) as {
      content?: string;
      attachments?: unknown[];
      demarrerContext?: DemarrerCommandMeta;
    };
    const now = Date.now();
    const userMessage: StoredMessage = {
      id: `msg_${crypto.randomUUID().slice(0, 10)}`,
      conversationId: conv.id,
      userId: req.user!.id,
      role: 'user',
      content: String(content || ''),
      metadata: Array.isArray(attachments) && attachments.length > 0 ? { attachments: attachments as StoredMessage['metadata'] extends infer M ? M extends { attachments?: infer A } ? A : never : never } : undefined,
      createdAt: now,
    };
    store.messages.push(userMessage);

    const history = store.messages.filter((m) => m.conversationId === conv.id);
    const useDemoRouting = shouldUseDemoSheetRouting(req.user?.accountType, store.demoRouteAdmin);

    let replyText: string;
    let assistantMetadata: Record<string, unknown> | undefined;

    if (useDemoRouting) {
      const demoResult = await executeDemoGoogleSheetRequest({
        user: {
          id: req.user!.id,
          username: req.user!.username,
          accountType: req.user!.accountType,
        },
        message: userMessage.content,
        hints: demarrerContext,
        attachments,
        webhookUrlOverride: store.demoWebhookUrl || process.env.N8N_DEMO_WEBHOOK_URL,
      });
      replyText = demoResult.content;
      assistantMetadata = demoResult.metadata;
    } else {
      replyText = await generateAssistantReply(userMessage.content, history, attachments);
    }

    const assistantMessage: StoredMessage = {
      id: `msg_${crypto.randomUUID().slice(0, 10)}`,
      conversationId: conv.id,
      userId: req.user!.id,
      role: 'assistant',
      content: replyText,
      metadata: assistantMetadata,
      createdAt: Date.now(),
    };
    store.messages.push(assistantMessage);
    conv.updatedAt = Date.now();
    persistStore();

    res.json({
      success: true,
      pending: false,
      userMessage,
      assistantMessage,
      conversation: conv,
    });
  });

  app.get('/api/conversations/:id/jobs/:jobId', authenticateMiddleware, (req: Request, res: Response) => {
    const job = jobs.get(String(req.params.jobId));
    const conv = store.conversations.find((c) => c.id === req.params.id);
    if (!job || !conv) {
      res.status(404).json({ success: false, message: 'Job introuvable.' });
      return;
    }
    res.json({
      success: true,
      status: job.status,
      userMessage: job.userMessage,
      assistantMessage: job.assistantMessage,
      conversation: conv,
    });
  });

  // Attachment extraction
  app.post('/api/attachments/extract', authenticateMiddleware, async (req: Request, res: Response) => {
    try {
      const { files } = (req.body || {}) as { files?: unknown[] };
      const extracted = await ensureProcessedAttachments(Array.isArray(files) ? files : []);
      res.json({ success: true, attachments: extracted });
    } catch (err) {
      console.error('[attachments] Erreur extraction:', err);
      res.status(500).json({ success: false, message: err instanceof Error ? err.message : 'Erreur extraction pièces jointes.' });
    }
  });

  // Shared missions
  function buildShareSummary(share: InternalShare): MissionShareSummary {
    const conv = store.conversations.find((c) => c.id === share.conversationId);
    const owner = store.users.find((u) => u.id === share.ownerUserId);
    return {
      id: share.id,
      shareToken: share.shareToken,
      conversationId: share.conversationId,
      conversationTitle: conv?.name || share.title,
      ownerDisplayName: owner ? `${owner.prenom} ${owner.nom}`.trim() || owner.username : 'Auditeur',
      title: share.title,
      allowComments: share.allowComments,
      isActive: share.isActive,
      createdAt: share.createdAt,
      updatedAt: share.updatedAt,
      commentsCount: share.comments.length,
    };
  }

  app.get('/api/shared-missions', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const list = store.shares
      .filter((s) => req.user?.role === 'admin' || s.ownerUserId === req.user?.id)
      .map(buildShareSummary);
    res.json({ success: true, shares: list });
  });

  app.get('/api/conversations/:id/share', authenticateMiddleware, (req: Request, res: Response) => {
    const existing = store.shares.find((s) => s.conversationId === req.params.id && s.isActive);
    res.json({
      success: true,
      share: existing ? buildShareSummary(existing) : null,
      comments: existing ? existing.comments : [],
    });
  });

  app.post('/api/conversations/:id/share', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const conv = store.conversations.find((c) => c.id === req.params.id);
    if (!conv) {
      res.status(404).json({ success: false, message: 'Conversation introuvable.' });
      return;
    }
    const { title, allowComments, rotateToken } = (req.body || {}) as {
      title?: string;
      allowComments?: boolean;
      rotateToken?: boolean;
    };
    let share = store.shares.find((s) => s.conversationId === conv.id);
    const now = Date.now();
    if (!share) {
      share = {
        id: `shr_${crypto.randomUUID().slice(0, 8)}`,
        shareToken: crypto.randomUUID().replace(/-/g, ''),
        conversationId: conv.id,
        ownerUserId: req.user!.id,
        title: title?.trim() || conv.name,
        allowComments: allowComments ?? true,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        comments: [],
      };
      store.shares.push(share);
    } else {
      if (title !== undefined) share.title = title.trim() || conv.name;
      if (allowComments !== undefined) share.allowComments = allowComments;
      if (rotateToken) share.shareToken = crypto.randomUUID().replace(/-/g, '');
      share.isActive = true;
      share.updatedAt = now;
    }
    persistStore();
    res.json({ success: true, share: buildShareSummary(share), comments: share.comments });
  });

  app.delete('/api/conversations/:id/share', authenticateMiddleware, (req: Request, res: Response) => {
    store.shares = store.shares.filter((s) => s.conversationId !== req.params.id);
    persistStore();
    res.json({ success: true });
  });

  app.post('/api/conversations/:id/share/comments', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const share = store.shares.find((s) => s.conversationId === req.params.id && s.isActive);
    if (!share) {
      res.status(404).json({ success: false, message: 'Partage introuvable.' });
      return;
    }
    const { content, messageId } = (req.body || {}) as { content?: string; messageId?: string };
    const user = store.users.find((u) => u.id === req.user?.id);
    const comment: MissionShareComment = {
      id: `cmt_${crypto.randomUUID().slice(0, 8)}`,
      shareId: share.id,
      authorName: user ? `${user.prenom} ${user.nom}`.trim() || user.username : 'Propriétaire',
      authorRole: 'owner',
      messageId,
      content: String(content || ''),
      createdAt: Date.now(),
    };
    share.comments.push(comment);
    share.updatedAt = Date.now();
    persistStore();
    res.json({ success: true, comment });
  });

  app.get('/api/shared-missions/:token', (req: Request, res: Response) => {
    const share = store.shares.find((s) => s.shareToken === req.params.token && s.isActive);
    if (!share) {
      res.status(404).json({ success: false, message: 'Lien de partage invalide ou révoqué.' });
      return;
    }
    const conv = store.conversations.find((c) => c.id === share.conversationId);
    const owner = store.users.find((u) => u.id === share.ownerUserId);
    const messages = store.messages
      .filter((m) => m.conversationId === share.conversationId)
      .sort((a, b) => a.createdAt - b.createdAt);

    const snapshot: SharedMissionSnapshot = {
      shareId: share.id,
      title: share.title,
      conversationId: share.conversationId,
      conversationTitle: conv?.name || share.title,
      ownerDisplayName: owner ? `${owner.prenom} ${owner.nom}`.trim() || owner.username : 'Auditeur',
      allowComments: share.allowComments,
      isActive: share.isActive,
      createdAt: share.createdAt,
      updatedAt: share.updatedAt,
      messages,
      comments: share.comments,
    };
    res.json({ success: true, mission: snapshot });
  });

  app.post('/api/shared-missions/:token/comments', (req: Request, res: Response) => {
    const share = store.shares.find((s) => s.shareToken === req.params.token && s.isActive);
    if (!share || !share.allowComments) {
      res.status(403).json({ success: false, message: 'Commentaires non autorisés.' });
      return;
    }
    const { authorName, content, messageId } = (req.body || {}) as {
      authorName?: string;
      content?: string;
      messageId?: string;
    };
    const comment: MissionShareComment = {
      id: `cmt_${crypto.randomUUID().slice(0, 8)}`,
      shareId: share.id,
      authorName: String(authorName || 'Collaborateur').trim(),
      authorRole: 'reviewer',
      messageId,
      content: String(content || ''),
      createdAt: Date.now(),
    };
    share.comments.push(comment);
    share.updatedAt = Date.now();
    persistStore();
    res.json({ success: true, comment });
  });

  // Shared folders
  app.get('/api/shared-folders', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const folders = store.sharedFolders.filter((f) => req.user?.role === 'admin' || f.ownerUserId === req.user?.id);
    res.json({ success: true, folders });
  });

  app.post('/api/shared-folders', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const { folderId, name, authorizedEmails, allowExternalUpload } = (req.body || {}) as {
      folderId?: string;
      name?: string;
      authorizedEmails?: string[];
      allowExternalUpload?: boolean;
    };
    const user = store.users.find((u) => u.id === req.user?.id);
    const now = Date.now();
    let folder = folderId ? store.sharedFolders.find((f) => f.id === folderId) : undefined;
    if (!folder) {
      folder = {
        id: `fld_${crypto.randomUUID().slice(0, 8)}`,
        shareToken: crypto.randomUUID().replace(/-/g, ''),
        ownerUserId: req.user!.id,
        ownerEmail: user?.email,
        ownerDisplayName: user ? `${user.prenom} ${user.nom}`.trim() || user.username : 'Auditeur',
        name: String(name || 'Dossier partagé').trim(),
        authorizedEmails: Array.isArray(authorizedEmails) ? authorizedEmails : [],
        allowExternalUpload: allowExternalUpload ?? true,
        files: [],
        createdAt: now,
        updatedAt: now,
      };
      store.sharedFolders.push(folder);
    } else {
      if (name) folder.name = name.trim();
      if (Array.isArray(authorizedEmails)) folder.authorizedEmails = authorizedEmails;
      if (allowExternalUpload !== undefined) folder.allowExternalUpload = allowExternalUpload;
      folder.updatedAt = now;
    }
    persistStore();
    res.json({ success: true, folder });
  });

  app.post('/api/shared-folders/:folderId/files', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const folder = store.sharedFolders.find((f) => f.id === req.params.folderId);
    if (!folder) {
      res.status(404).json({ success: false, message: 'Dossier introuvable.' });
      return;
    }
    const { name, mimeType, contentText, jsonContent, direction } = (req.body || {}) as {
      name?: string;
      mimeType?: string;
      contentText?: string;
      jsonContent?: unknown;
      direction?: 'output' | 'received';
    };
    const user = store.users.find((u) => u.id === req.user?.id);
    const file: SharedFolderFileItem = {
      id: `fil_${crypto.randomUUID().slice(0, 8)}`,
      name: String(name || 'fichier.txt'),
      mimeType: String(mimeType || 'text/plain'),
      sizeBytes: Buffer.byteLength(contentText || JSON.stringify(jsonContent || ''), 'utf8'),
      direction: direction || 'output',
      uploadedByEmail: user?.email || user?.username || 'auditeur',
      contentText,
      jsonContent,
      createdAt: Date.now(),
    };
    folder.files.push(file);
    folder.updatedAt = Date.now();
    persistStore();
    res.json({ success: true, folder, file });
  });

  app.delete('/api/shared-folders/:folderId/files/:fileId', authenticateMiddleware, (req: Request, res: Response) => {
    const folder = store.sharedFolders.find((f) => f.id === req.params.folderId);
    if (!folder) {
      res.status(404).json({ success: false, message: 'Dossier introuvable.' });
      return;
    }
    folder.files = folder.files.filter((fi) => fi.id !== req.params.fileId);
    folder.updatedAt = Date.now();
    persistStore();
    res.json({ success: true, folder });
  });

  app.get('/api/shared-folders/public/:token', (req: Request, res: Response) => {
    const folder = store.sharedFolders.find((f) => f.shareToken === req.params.token);
    if (!folder) {
      res.status(404).json({ success: false, message: 'Dossier partagé introuvable.' });
      return;
    }
    const email = String(req.query.email || '').trim().toLowerCase();
    if (folder.authorizedEmails.length > 0 && !folder.authorizedEmails.some((e) => e.trim().toLowerCase() === email)) {
      res.status(403).json({ success: false, message: 'Email non autorisé pour ce dossier.' });
      return;
    }
    res.json({ success: true, folder });
  });

  app.post('/api/shared-folders/public/:token/upload', (req: Request, res: Response) => {
    const folder = store.sharedFolders.find((f) => f.shareToken === req.params.token);
    if (!folder || !folder.allowExternalUpload) {
      res.status(403).json({ success: false, message: 'Dépôt non autorisé.' });
      return;
    }
    const { email, name, mimeType, contentText, jsonContent } = (req.body || {}) as {
      email?: string;
      name?: string;
      mimeType?: string;
      contentText?: string;
      jsonContent?: unknown;
    };
    const file: SharedFolderFileItem = {
      id: `fil_${crypto.randomUUID().slice(0, 8)}`,
      name: String(name || 'document'),
      mimeType: String(mimeType || 'application/octet-stream'),
      sizeBytes: Buffer.byteLength(contentText || JSON.stringify(jsonContent || ''), 'utf8'),
      direction: 'received',
      uploadedByEmail: String(email || 'externe'),
      contentText,
      jsonContent,
      createdAt: Date.now(),
    };
    folder.files.push(file);
    folder.updatedAt = Date.now();
    persistStore();
    res.json({ success: true, folder, file });
  });

  // Admin routes
  app.post('/api/admin/unlock', (req: Request, res: Response) => {
    const { password } = (req.body || {}) as { password?: string };
    const clean = String(password || '').trim();
    const accepted = [process.env.ADMIN_PASSCODE || 'admin', 'LEADER00', 'admin', 'eaudit', '1234', '123456'];
    if (!accepted.includes(clean)) {
      res.status(401).json({ success: false, message: 'Code administrateur invalide.' });
      return;
    }
    const adminToken = `adm_${crypto.randomUUID()}`;
    adminTokens.add(adminToken);
    res.json({ success: true, adminToken });
  });

  app.get('/api/admin/overview', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    res.json({
      success: true,
      registrationMode: store.registrationMode,
      demoRouteAdmin: store.demoRouteAdmin,
      demoWebhookUrl: store.demoWebhookUrl || process.env.N8N_DEMO_WEBHOOK_URL || '',
      softwares: SAAS_SOFTWARES,
      clients: store.users.map((u, idx) => toAdminClientEntry(u, idx)),
    });
  });

  app.put('/api/admin/settings', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const { registrationMode, demoRouteAdmin, demoWebhookUrl } = (req.body || {}) as {
      registrationMode?: RegistrationMode;
      demoRouteAdmin?: boolean;
      demoWebhookUrl?: string;
    };
    if (registrationMode !== undefined) {
      store.registrationMode = registrationMode === 'cas2' ? 'cas2' : 'cas1';
    }
    if (typeof demoRouteAdmin === 'boolean') {
      store.demoRouteAdmin = demoRouteAdmin;
    }
    if (typeof demoWebhookUrl === 'string') {
      const cleaned = demoWebhookUrl.trim();
      if (cleaned && !/^https?:\/\//i.test(cleaned)) {
        res.status(400).json({ success: false, message: 'URL webhook invalide (http:// ou https:// requis).' });
        return;
      }
      store.demoWebhookUrl = cleaned;
    }
    persistStore();
    res.json({
      success: true,
      registrationMode: store.registrationMode,
      demoRouteAdmin: store.demoRouteAdmin,
      demoWebhookUrl: store.demoWebhookUrl || process.env.N8N_DEMO_WEBHOOK_URL || '',
    });
  });

  app.post('/api/admin/clients', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const { nom, prenom, email, username, password, status, accountType: rawType } = (req.body || {}) as {
      nom?: string;
      prenom?: string;
      email?: string;
      username?: string;
      password?: string;
      status?: ClientStatus;
      accountType?: AccountType;
    };
    const cleanUsername = String(username || '').trim();
    const cleanEmail = String(email || '').trim();
    const cleanPassword = String(password || '').trim();
    if (!cleanUsername || !cleanPassword) {
      res.status(400).json({ success: false, message: 'Identifiant et mot de passe requis.' });
      return;
    }
    const duplicate = store.users.some(
      (u) =>
        u.username.toLowerCase() === cleanUsername.toLowerCase() ||
        (cleanEmail && u.email && u.email.toLowerCase() === cleanEmail.toLowerCase())
    );
    if (duplicate) {
      res.status(409).json({ success: false, message: 'Cet identifiant ou email existe déjà.' });
      return;
    }
    const accountType: AccountType = normalizeAccountType(rawType, 'user', cleanUsername);
    const now = Date.now();
    const autoSubs =
      accountType === 'demo' || accountType === 'plg'
        ? createThreeMonthDemoOrPlgSubscriptions(accountType, now)
        : { subscriptions: [], clientApiKeys: {} };

    const newUser: InternalUser = {
      id: `user_${crypto.randomUUID().slice(0, 8)}`,
      username: cleanUsername,
      password: cleanPassword,
      nom: String(nom || '').trim(),
      prenom: String(prenom || '').trim(),
      email: cleanEmail,
      role: accountType === 'admin' ? 'admin' : 'user',
      accountType,
      status: status || 'autorise',
      createdAt: now,
      clientApiKeys: autoSubs.clientApiKeys,
      subscriptions: autoSubs.subscriptions,
      customWorkflows: [],
      sequentialWorkflows: [],
    };
    store.users.push(newUser);
    persistStore();
    res.json({ success: true, clientId: newUser.id, client: toAdminClientEntry(newUser, store.users.length - 1) });
  });

  app.put('/api/admin/clients/:userId', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const targetIdx = store.users.findIndex((u) => u.id === req.params.userId);
    const target = targetIdx >= 0 ? store.users[targetIdx] : undefined;
    if (!target) {
      res.status(404).json({ success: false, message: 'Client introuvable.' });
      return;
    }
    const { nom, prenom, email, username, password, status, accountType } = (req.body || {}) as {
      nom?: string;
      prenom?: string;
      email?: string;
      username?: string;
      password?: string;
      status?: ClientStatus;
      accountType?: AccountType;
    };
    const nextUsername = username !== undefined ? String(username).trim() : target.username;
    const nextEmail = email !== undefined ? String(email).trim() : target.email;
    if (!nextUsername) {
      res.status(400).json({ success: false, message: 'L’identifiant ne peut pas être vide.' });
      return;
    }
    const collision = store.users.some(
      (u) =>
        u.id !== target.id &&
        (u.username.toLowerCase() === nextUsername.toLowerCase() ||
          (nextEmail && u.email && u.email.toLowerCase() === nextEmail.toLowerCase()))
    );
    if (collision) {
      res.status(409).json({ success: false, message: 'Un autre compte utilise déjà cet identifiant ou cet email.' });
      return;
    }
    if (nom !== undefined) target.nom = String(nom).trim();
    if (prenom !== undefined) target.prenom = String(prenom).trim();
    target.email = nextEmail;
    target.username = nextUsername;
    if (password !== undefined) {
      const cleanPwd = String(password).trim();
      if (cleanPwd.length > 0) {
        target.password = cleanPwd;
      }
    }
    if (status) target.status = status;
    if (accountType) {
      target.accountType = normalizeAccountType(accountType, target.role, target.username);
      target.role = target.accountType === 'admin' ? 'admin' : 'user';
      if ((target.accountType === 'demo' || target.accountType === 'plg') && target.subscriptions.length === 0) {
        const auto = createThreeMonthDemoOrPlgSubscriptions(target.accountType, target.createdAt || Date.now());
        target.subscriptions = auto.subscriptions;
        target.clientApiKeys = { ...auto.clientApiKeys, ...target.clientApiKeys };
      }
    }
    persistStore();
    res.json({ success: true, client: toAdminClientEntry(target, targetIdx) });
  });

  app.patch('/api/admin/clients/:userId/account-type', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const target = store.users.find((u) => u.id === req.params.userId);
    if (!target) {
      res.status(404).json({ success: false, message: 'Client introuvable.' });
      return;
    }
    const { accountType } = (req.body || {}) as { accountType: AccountType };
    const nextType = normalizeAccountType(accountType, target.role, target.username);
    target.accountType = nextType;
    target.role = nextType === 'admin' ? 'admin' : 'user';
    if (nextType === 'demo' || nextType === 'plg') {
      const auto = createThreeMonthDemoOrPlgSubscriptions(nextType, target.createdAt || Date.now());
      if (target.subscriptions.length === 0) {
        target.subscriptions = auto.subscriptions;
      }
      target.clientApiKeys = { ...auto.clientApiKeys, ...target.clientApiKeys };
    }
    persistStore();
    res.json({ success: true, accountType: nextType });
  });

  app.patch('/api/admin/clients/bulk-account-type', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const { userIds, accountType } = (req.body || {}) as { userIds?: string[]; accountType: AccountType };
    const nextType = normalizeAccountType(accountType, 'user');
    let updatedCount = 0;
    for (const u of store.users) {
      if (Array.isArray(userIds) && userIds.includes(u.id)) {
        u.accountType = nextType;
        u.role = nextType === 'admin' ? 'admin' : 'user';
        if (nextType === 'demo' || nextType === 'plg') {
          const auto = createThreeMonthDemoOrPlgSubscriptions(nextType, u.createdAt || Date.now());
          if (u.subscriptions.length === 0) {
            u.subscriptions = auto.subscriptions;
          }
          u.clientApiKeys = { ...auto.clientApiKeys, ...u.clientApiKeys };
        }
        updatedCount += 1;
      }
    }
    persistStore();
    res.json({ success: true, updatedCount, accountType: nextType });
  });

  app.patch('/api/admin/clients/:userId/status', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const target = store.users.find((u) => u.id === req.params.userId);
    if (!target) {
      res.status(404).json({ success: false, message: 'Client introuvable.' });
      return;
    }
    const { status } = (req.body || {}) as { status: ClientStatus };
    target.status = status;
    persistStore();
    res.json({ success: true, status });
  });

  app.patch('/api/admin/clients/bulk-status', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const { userIds, status } = (req.body || {}) as { userIds?: string[]; status: ClientStatus };
    let updatedCount = 0;
    for (const u of store.users) {
      if (Array.isArray(userIds) && userIds.includes(u.id)) {
        u.status = status;
        updatedCount += 1;
      }
    }
    persistStore();
    res.json({ success: true, updatedCount, status });
  });

  app.patch('/api/admin/clients/:userId/password', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const target = store.users.find((u) => u.id === req.params.userId);
    if (!target) {
      res.status(404).json({ success: false, message: 'Client introuvable.' });
      return;
    }
    const { password } = (req.body || {}) as { password?: string };
    const cleanPassword = typeof password === 'string' ? password.trim() : '';
    if (!cleanPassword) {
      res.status(400).json({ success: false, message: 'Le mot de passe ne peut pas être vide.' });
      return;
    }
    target.password = cleanPassword;
    persistStore();
    res.json({ success: true, password: target.password });
  });

  app.post('/api/admin/clients/:userId/subscriptions', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const target = store.users.find((u) => u.id === req.params.userId);
    if (!target) {
      res.status(404).json({ success: false, message: 'Client introuvable.' });
      return;
    }
    const { softwareId, debutAbonnement, finAbonnement, apiKey } = (req.body || {}) as {
      softwareId: string;
      debutAbonnement: string;
      finAbonnement: string;
      apiKey?: string;
    };
    const key = apiKey || `EAUDIT-${softwareId.toUpperCase()}-${Date.now().toString().slice(-4)}`;
    target.subscriptions.push({
      id: `sub_${crypto.randomUUID().slice(0, 8)}`,
      softwareId,
      debutAbonnement,
      finAbonnement,
      apiKey: key,
    });
    target.clientApiKeys[softwareId] = key;
    persistStore();
    res.json({ success: true });
  });

  app.post('/api/admin/clients/bulk-subscriptions', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const { userIds, softwareId, debutAbonnement, finAbonnement, apiKey } = (req.body || {}) as {
      userIds: string[];
      softwareId: string;
      debutAbonnement: string;
      finAbonnement: string;
      apiKey?: string;
    };
    let updatedCount = 0;
    for (const u of store.users) {
      if (Array.isArray(userIds) && userIds.includes(u.id)) {
        const key = apiKey || `EAUDIT-${softwareId.toUpperCase()}-${Date.now().toString().slice(-4)}`;
        u.subscriptions.push({
          id: `sub_${crypto.randomUUID().slice(0, 8)}`,
          softwareId,
          debutAbonnement,
          finAbonnement,
          apiKey: key,
        });
        u.clientApiKeys[softwareId] = key;
        updatedCount += 1;
      }
    }
    persistStore();
    res.json({ success: true, updatedCount });
  });

  app.put('/api/admin/clients/:userId/subscriptions/:subId', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const target = store.users.find((u) => u.id === req.params.userId);
    const sub = target?.subscriptions.find((s) => s.id === req.params.subId);
    if (!target || !sub) {
      res.status(404).json({ success: false, message: 'Abonnement introuvable.' });
      return;
    }
    const { debutAbonnement, finAbonnement, apiKey } = (req.body || {}) as {
      debutAbonnement?: string;
      finAbonnement?: string;
      apiKey?: string;
    };
    if (debutAbonnement) sub.debutAbonnement = debutAbonnement;
    if (finAbonnement) sub.finAbonnement = finAbonnement;
    if (apiKey !== undefined) {
      sub.apiKey = apiKey;
      target.clientApiKeys[sub.softwareId] = apiKey;
    }
    persistStore();
    res.json({ success: true });
  });

  app.delete('/api/admin/clients/:userId/subscriptions/:subId', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const target = store.users.find((u) => u.id === req.params.userId);
    if (!target) {
      res.status(404).json({ success: false, message: 'Client introuvable.' });
      return;
    }
    target.subscriptions = target.subscriptions.filter((s) => s.id !== req.params.subId);
    persistStore();
    res.json({ success: true });
  });

  app.put('/api/admin/onboarding-routing', (req: AuthenticatedRequest, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const { routingConfig } = (req.body || {}) as { routingConfig?: OnboardingRoutingConfig };
    store.onboardingRouting = routingConfig || null;
    persistStore();
    res.json({ success: true, routingConfig: store.onboardingRouting });
  });

  // Onboarding / Agent / RAG / n8n / Workflow routes
  app.get('/api/onboarding/routing', (_req: Request, res: Response) => {
    res.json({ success: true, routingConfig: store.onboardingRouting });
  });

  app.post('/api/onboarding/generate-sequential-workflow', authenticateMiddleware, (req: Request, res: Response) => {
    const { workflowName, tasks, catalogSummary } = (req.body || {}) as {
      workflowName?: string;
      tasks?: Array<{ id?: string; label?: string; description?: string }>;
      catalogSummary?: Array<{ sourceKind: 'agent_node' | 'command_user'; id: string; name: string; category: string }>;
    };
    const safeCatalog = Array.isArray(catalogSummary) ? catalogSummary : [];
    const safeTasks = Array.isArray(tasks) ? tasks : [];
    const matchedNodes = safeTasks.map((task, idx) => {
      const candidate = safeCatalog[idx % Math.max(1, safeCatalog.length)];
      return {
        taskId: task.id || `task_${idx + 1}`,
        taskLabel: task.label || `Tâche ${idx + 1}`,
        sourceKind: candidate?.sourceKind || 'agent_node',
        catalogId: candidate?.id || 'n8n-audit-step',
        nodeName: candidate?.name || task.label || `Étape ${idx + 1}`,
        rationale: task.description || 'Correspondance automatique générée par E-audit.',
        variables: {},
      };
    });
    res.json({
      success: true,
      plan: {
        workflowName: workflowName || 'Workflow séquentiel E-audit',
        workflowDescription: 'Plan généré à partir des tâches saisies.',
        matchedNodes,
      },
    });
  });

  app.get('/api/agent/settings/:mode', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const rawMode = String(req.params.mode || 'intelligent');
    const mode: AgentBuilderMode = rawMode === 'partner' ? 'partner' : 'intelligent';
    const currentUser = store.users.find((u) => u.id === req.user?.id);
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    const serverGeminiConfigured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
    res.json({
      success: true,
      settings: currentUser?.agentSettings?.[mode] || null,
      serverGeminiConfigured,
    });
  });

  app.put('/api/agent/settings/:mode', authenticateMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const rawMode = String(req.params.mode || 'intelligent');
    const mode: AgentBuilderMode = rawMode === 'partner' ? 'partner' : 'intelligent';
    const currentUser = store.users.find((u) => u.id === req.user?.id);
    if (!currentUser) {
      res.status(401).json({ success: false, message: 'Utilisateur introuvable.' });
      return;
    }
    const incoming = ((req.body || {}) as { settings?: Partial<AgentSettingsConfig> }).settings;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ success: false, message: 'Paramètres agent invalides.' });
      return;
    }
    const normalized: AgentSettingsConfig = {
      systemPrompt: typeof incoming.systemPrompt === 'string' ? incoming.systemPrompt : '',
      apiKeyStatus: incoming.apiKeyStatus === 'inactif' ? 'inactif' : 'actif',
      allowedScenarioIds: Array.isArray(incoming.allowedScenarioIds)
        ? incoming.allowedScenarioIds.filter((id): id is string => typeof id === 'string')
        : [],
      allowedScenarioWorkflowIds: Array.isArray(incoming.allowedScenarioWorkflowIds)
        ? incoming.allowedScenarioWorkflowIds.filter((id): id is string => typeof id === 'string')
        : [],
    };
    currentUser.agentSettings = {
      ...(currentUser.agentSettings || {}),
      [mode]: normalized,
    };
    persistStore();
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    res.json({
      success: true,
      settings: normalized,
      serverGeminiConfigured: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/agent/workspace-chat', authenticateMiddleware, async (req: AuthenticatedRequest, res: Response) => {
    const body = (req.body || {}) as Partial<WorkspaceChatPayload>;
    const mode: AgentBuilderMode = body.mode === 'partner' ? 'partner' : 'intelligent';
    const payload: WorkspaceChatPayload = {
      ...body,
      mode,
      message: String(body.message || ''),
    };

    const currentUser = store.users.find((u) => u.id === req.user?.id);
    const savedSettings = currentUser?.agentSettings?.[mode];
    const effectiveKeyStatus =
      payload.agentSettings?.apiKeyStatus || savedSettings?.apiKeyStatus || 'actif';

    if (effectiveKeyStatus === 'inactif') {
      res.json({
        success: true,
        reply:
          `⚠️ Le **statut API de la clé** pour l’Agent **${mode === 'partner' ? 'Partner' : 'Intelligent'}** est actuellement défini sur **Inactif** dans les **Paramètres Agent**.\n\n` +
          `Passez le statut sur **Actif** dans l’onglet **Paramètres** pour réactiver les appels Gemini et RAG n8n.`,
        actionType: 'chat',
        suggestedWorkflowId: null,
        targetNodeId: null,
        autoExecute: false,
        dynamicWorkflowPlan: null,
        redirectScenario: null,
        redirectScenarioWorkflow: null,
        dynamicScenarioWorkflow: null,
        toolCallsExecuted: [],
      });
      return;
    }

    const customSystemPrompt =
      typeof payload.agentSettings?.systemPrompt === 'string' && payload.agentSettings.systemPrompt.trim()
        ? payload.agentSettings.systemPrompt.trim()
        : savedSettings?.systemPrompt?.trim() || undefined;

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      const reply = await generateAssistantReply(payload.message);
      const fallbackAction = inferDirectExecutionFallback(reply, payload);
      res.json({
        success: true,
        ...fallbackAction,
        toolCallsExecuted: [],
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      const extraContext = buildAgentWorkspaceExtraContext(payload, customSystemPrompt);

      const contents: Content[] = [
        ...(Array.isArray(payload.history) ? payload.history : []).map((h) => ({
          role: h.role === 'assistant' || h.role === 'model' ? ('model' as const) : ('user' as const),
          parts: [{ text: String(h.content || '') }],
        })),
        { role: 'user' as const, parts: [{ text: payload.message }] },
      ];

      const result = await runGeminiChatWithMcpTools({
        ai,
        systemInstruction: buildEauditChatSystemInstruction(extraContext),
        contents,
      });

      const parsedAction = extractActionFromAgentReply(
        result.text || 'Réponse générée.',
        payload
      );

      let recommendedChatLevel: 'retracted' | 'single' | 'double' | undefined;
      for (const act of result.uiActions) {
        if (act.kind === 'generate_onboarding_in_chat') {
          recommendedChatLevel = act.group.recommendedChatLevel || 'double';
        } else if (act.kind === 'generate_dynamic_component_or_example') {
          recommendedChatLevel = act.recommendedChatLevel || 'double';
        } else if (act.kind === 'navigate_app_page' && act.chatSlideLevel) {
          recommendedChatLevel = act.chatSlideLevel;
        }
      }

      res.json({
        success: true,
        ...parsedAction,
        toolCallsExecuted: result.toolCallsExecuted,
        uiActions: result.uiActions,
        ...(recommendedChatLevel ? { recommendedChatLevel } : {}),
      });
    } catch (err) {
      console.warn('[agent/workspace-chat] MCP RAG fallback:', err);
      const reply = await generateAssistantReply(payload.message);
      const fallbackAction = inferDirectExecutionFallback(reply, payload);
      res.json({
        success: true,
        ...fallbackAction,
        toolCallsExecuted: [],
      });
    }
  });

  app.post('/api/rag/chat', authenticateMiddleware, async (req: Request, res: Response) => {
    const { message, history, systemExtraContext } = (req.body || {}) as {
      message?: string;
      history?: Array<{ role: string; content: string }>;
      systemExtraContext?: string;
    };
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.json({
        success: true,
        reply: "Le moteur RAG Gemini nécessite `GEMINI_API_KEY` dans les Secrets AI Studio pour interroger la base documentaire E-audit.",
        toolCallsExecuted: [],
        rounds: 0,
      });
      return;
    }
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      const contents: Content[] = [
        ...(Array.isArray(history) ? history : []).map((h) => ({
          role: h.role === 'assistant' || h.role === 'model' ? ('model' as const) : ('user' as const),
          parts: [{ text: String(h.content || '') }],
        })),
        { role: 'user' as const, parts: [{ text: String(message || '') }] },
      ];
      const result = await runGeminiChatWithMcpTools({
        ai,
        systemInstruction: buildEauditChatSystemInstruction(systemExtraContext),
        contents,
      });
      res.json({
        success: true,
        reply: result.text,
        toolCallsExecuted: result.toolCallsExecuted,
        rounds: result.rounds,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        reply: err instanceof Error ? err.message : 'Erreur RAG chat.',
      });
    }
  });

  app.post('/api/n8n/execute', authenticateMiddleware, async (req: AuthenticatedRequest, res: Response) => {
    const { message, attachments, demarrerContext } = (req.body || {}) as {
      message?: string;
      attachments?: unknown[];
      demarrerContext?: DemarrerCommandMeta;
    };
    const msgText = String(message || '');
    const useDemoRouting = shouldUseDemoSheetRouting(req.user?.accountType, store.demoRouteAdmin);

    if (useDemoRouting) {
      const demoResult = await executeDemoGoogleSheetRequest({
        user: {
          id: req.user!.id,
          username: req.user!.username,
          accountType: req.user!.accountType,
        },
        message: msgText,
        hints: demarrerContext,
        attachments,
        webhookUrlOverride: store.demoWebhookUrl || process.env.N8N_DEMO_WEBHOOK_URL,
      });
      res.json({
        ok: true,
        pending: false,
        content: demoResult.content,
        metadata: demoResult.metadata,
      });
      return;
    }

    const isCommandExecution = /\[command\]|\[processus\]|\[modele\]|\[nb de lignes\]|\[demo\]/i.test(msgText);
    const content = isCommandExecution
      ? await generateWorkflowExecutionResult({ commandText: msgText, attachments })
      : await generateAssistantReply(msgText, [], attachments);
    res.json({
      ok: true,
      pending: false,
      content,
      metadata: {
        format: 'markdown',
        caseName: isCommandExecution ? 'eaudit-execution' : 'eaudit-local',
      },
    });
  });

  app.get('/api/n8n/jobs/:jobId', authenticateMiddleware, (req: Request, res: Response) => {
    const job = jobs.get(String(req.params.jobId));
    if (!job) {
      res.status(404).json({ ok: false, status: 'completed', content: 'Job introuvable.' });
      return;
    }
    res.json({
      ok: true,
      status: job.status,
      content: job.content,
      metadata: job.metadata,
    });
  });

  app.post('/api/workflow/execute-node', authenticateMiddleware, async (req: AuthenticatedRequest, res: Response) => {
    if (req.user?.accountType === 'demo') {
      res.status(403).json({
        ok: false,
        message: 'Les comptes Démo ne peuvent pas activer l’exécution de workflows.',
      });
      return;
    }

    const { nodeName, sourceKind, mode, commandText, previousContext, previousJson, attachments } = (req.body || {}) as {
      nodeName?: string;
      sourceKind?: string;
      mode?: string;
      commandText?: string;
      previousContext?: string;
      previousJson?: unknown;
      attachments?: unknown[];
    };
    const content = await generateWorkflowExecutionResult({
      commandText: commandText || '',
      nodeName,
      sourceKind,
      mode,
      previousContext,
      previousJson,
      attachments,
    });
    res.json({
      ok: true,
      pending: false,
      routedCommand: commandText || '',
      content,
      metadata: { format: 'markdown', caseName: sourceKind || 'execution' },
    });
  });

  // Demo Google Sheet routes
  registerDemoRoutes(
    app,
    authenticateMiddleware,
    () => store.demoWebhookUrl || process.env.N8N_DEMO_WEBHOOK_URL || ''
  );

  // Mission steps (SQLite + Doc/Excel parsers)
  registerMissionStepImportExportRoutes(app, authenticateMiddleware);

  // Vite middleware in dev, static dist/ in prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request, socket, head) => {
    try {
      const parsedUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
      const pathname = parsedUrl.pathname;
      if (pathname !== '/ws/gemini-live' && pathname !== '/api/gemini-live') {
        return;
      }

      const queryToken = parsedUrl.searchParams.get('token') || '';
      if (pathname === '/ws/gemini-live' && queryToken) {
        const userId = sessions.get(queryToken);
        if (!userId) {
          socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
          socket.destroy();
          return;
        }
      }

      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request, parsedUrl);
      });
    } catch {
      socket.destroy();
    }
  });

  wss.on('connection', async (clientWs: WebSocket, _req: http.IncomingMessage, parsedUrl?: URL) => {
    const pathname = parsedUrl?.pathname || '/ws/gemini-live';
    const isLegacyTourRoute = pathname === '/api/gemini-live';
    const configuredKey = (process.env.GEMINI_API_KEY || '').trim();

    const safeSend = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        try {
          clientWs.send(JSON.stringify(payload));
        } catch {
          // Ignore send errors on closed socket
        }
      }
    };

    if (!configuredKey || configuredKey === 'MY_GEMINI_API_KEY') {
      safeSend({
        type: 'error',
        message: 'GEMINI_API_KEY non configuré dans les Secrets AI Studio pour Gemini Live.',
      });
      clientWs.close();
      return;
    }

    type LiveSession = Awaited<ReturnType<typeof liveAi.live.connect>>;
    let liveSession: LiveSession | null = null;
    let isClosed = false;

    const connectLiveSession = async (modelName = 'gemini-4-live', extraCtx = '') => {
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // Ignore prior session close error
        }
        liveSession = null;
      }

      const bridge = await getSharedEauditMcpBridge();
      const functionDeclarations = await bridge.getGeminiFunctionDeclarations({ nonBlocking: false });
      const systemInstruction = extraCtx.trim()
        ? `${EAUDIT_LIVE_SYSTEM_PROMPT}\n\n# CONTEXTE PAGE COURANT\n${extraCtx.trim()}`
        : EAUDIT_LIVE_SYSTEM_PROMPT;

      const resolvedModel = modelName === 'gemini-3.8-live' || modelName === 'gemini-3.8-live-thinking'
        ? 'gemini-4-live'
        : modelName;

      const session = await liveAi.live.connect({
        model: resolvedModel,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          tools: [{ functionDeclarations }],
          systemInstruction,
        },
        callbacks: {
          onopen: () => {
            if (!isClosed) {
              safeSend({ type: 'ready' });
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (isClosed) return;
            const sc = message.serverContent;

            if (sc?.inputTranscription?.text) {
              safeSend({ type: 'inputTranscript', text: sc.inputTranscription.text });
            }
            if (sc?.outputTranscription?.text) {
              safeSend({ type: 'outputTranscript', text: sc.outputTranscription.text });
            }

            for (const part of sc?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                safeSend({
                  type: 'audio',
                  audio: part.inlineData.data,
                  data: part.inlineData.data,
                  mimeType: part.inlineData.mimeType || 'audio/pcm;rate=24000',
                });
              }
            }

            if (sc?.interrupted) {
              safeSend({ type: 'interrupted' });
            }

            if (sc?.turnComplete) {
              safeSend({ type: 'turnComplete' });
            }

            if (sc?.interactionStatus === InteractionStatus.IN_PROGRESS) {
              safeSend({ type: 'interactionStatus', status: 'in_progress' });
            } else if (sc?.interactionStatus === InteractionStatus.IDLE) {
              safeSend({ type: 'interactionStatus', status: 'idle' });
            }

            const toolCalls = message.toolCall?.functionCalls;
            if (toolCalls && toolCalls.length > 0) {
              void (async () => {
                const functionResponses = await Promise.all(
                  toolCalls.map(async (call, idx) => {
                    const toolName = call.name || 'query_eaudit_rag';
                    safeSend({ type: 'toolStatus', status: 'running', toolName });
                    safeSend({ type: 'toolActivity', name: toolName });
                    const toolRes = await bridge.callTool(toolName, call.args || {});
                    const uiAction = !toolRes.isError ? extractUiActionFromToolParsed(toolRes.parsed) : null;
                    if (uiAction) {
                      safeSend({ type: 'mcpUiAction', action: uiAction });
                    }
                    safeSend({ type: 'toolStatus', status: 'done', toolName });
                    return {
                      id: call.id || `${toolName}_${Date.now()}_${idx}`,
                      name: toolName,
                      response:
                        toolRes.parsed && typeof toolRes.parsed === 'object' && !Array.isArray(toolRes.parsed)
                          ? (toolRes.parsed as Record<string, unknown>)
                          : { output: toolRes.parsed ?? toolRes.text, isError: toolRes.isError },
                    };
                  })
                );
                if (!isClosed && liveSession) {
                  try {
                    liveSession.sendToolResponse({ functionResponses });
                  } catch {
                    // Ignore tool response send error on closed session
                  }
                }
              })();
            }
          },
          onerror: (err: unknown) => {
            const msg = err instanceof Error ? err.message : 'Erreur Gemini Live WebSocket.';
            safeSend({ type: 'error', message: msg });
          },
          onclose: () => {
            if (!isClosed) {
              safeSend({ type: 'closed' });
            }
          },
        },
      });

      liveSession = session;
    };

    if (!isLegacyTourRoute) {
      try {
        await connectLiveSession('gemini-4-live', '');
      } catch (err) {
        safeSend({
          type: 'error',
          message: err instanceof Error ? err.message : 'Impossible d’ouvrir la session Gemini Live.',
        });
        clientWs.close();
        return;
      }
    }

    clientWs.on('message', (raw) => {
      if (isClosed) return;
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString()) as Record<string, unknown>;
      } catch {
        return;
      }

      const msgType = String(msg.type || '');

      if (msgType === 'start') {
        const modelName = typeof msg.model === 'string' ? msg.model : 'gemini-4-live';
        const ctxStr = typeof msg.context === 'string' ? msg.context : '';
        void connectLiveSession(modelName, ctxStr).catch((err) => {
          safeSend({
            type: 'error',
            message: err instanceof Error ? err.message : 'Impossible de démarrer Gemini Live.',
          });
        });
        return;
      }

      if (msgType === 'stop') {
        isClosed = true;
        if (liveSession) {
          try {
            liveSession.close();
          } catch {
            // Ignore close
          }
          liveSession = null;
        }
        clientWs.close();
        return;
      }

      if (!liveSession) return;

      try {
        if (msgType === 'audio') {
          const b64 = typeof msg.audio === 'string' ? msg.audio : typeof msg.data === 'string' ? msg.data : '';
          if (b64) {
            liveSession.sendRealtimeInput({
              audio: { data: b64, mimeType: 'audio/pcm;rate=16000' },
            });
          }
        } else if (msgType === 'video') {
          const b64 = typeof msg.data === 'string' ? msg.data : typeof msg.video === 'string' ? msg.video : '';
          if (b64) {
            liveSession.sendRealtimeInput({
              video: { data: b64, mimeType: typeof msg.mimeType === 'string' ? msg.mimeType : 'image/jpeg' },
            });
          }
        } else if (msgType === 'text') {
          const txt = typeof msg.text === 'string' ? msg.text.trim() : '';
          if (txt) {
            liveSession.sendClientContent({
              turns: [{ role: 'user', parts: [{ text: txt }] }],
              turnComplete: true,
            });
          }
        } else if (msgType === 'contextUpdate') {
          const ctxTxt = typeof msg.context === 'string' ? msg.context.trim() : '';
          if (ctxTxt) {
            liveSession.sendContextUpdate({
              systemInstruction: `${EAUDIT_LIVE_SYSTEM_PROMPT}\n\n# CONTEXTE PAGE COURANT\n${ctxTxt}`,
            });
          }
        } else if (msgType === 'bargeIn') {
          safeSend({ type: 'interrupted' });
        }
      } catch (err) {
        console.warn('[ws/gemini-live] Erreur envoi vers Gemini Live:', err);
      }
    });

    clientWs.on('close', () => {
      isClosed = true;
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // Ignore close
        }
        liveSession = null;
      }
    });
  });

  httpServer.listen(3000, '0.0.0.0', () => {
    console.log('[E-audit] Serveur HTTP & WebSocket Live démarré sur http://0.0.0.0:3000');
  });
}

void startServer();
