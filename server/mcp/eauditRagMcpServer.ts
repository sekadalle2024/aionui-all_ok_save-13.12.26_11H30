import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';

export const EAUDIT_RAG_DATABASES = ['Manuel de formation E-audit', 'Logiciel E-audit', 'FAQ'] as const;
export type EauditRagDatabase = (typeof EAUDIT_RAG_DATABASES)[number];

export const DEFAULT_RAG_TIMEOUT_MS = 45_000;
export const MIN_RAG_TIMEOUT_MS = 45_000;
export const MAX_RAG_TIMEOUT_MS = 180_000;

export const QUERY_EAUDIT_RAG_TOOL_SPEC = {
  name: 'query_eaudit_rag',
  description: "Interroge l'Agent RAG Pinecone de la suite E-Audit via n8n. Permet d'envoyer 1 à N requêtes ciblées vers les 3 bases ('Manuel de formation E-audit', 'Logiciel E-audit', 'FAQ') en précisant un schéma JSON de réponse attendu (valeurs vides) et retourne les résultats structurés + l'avis personnel de l'Agent RAG.",
  inputSchema: {
    type: 'object' as const,
    required: ['requetes'],
    properties: {
      contexte_utilisateur: {
        type: 'string',
        description: "La question brute ou le contexte global de l'utilisateur pour aider l'Agent RAG à formuler son avis personnel.",
      },
      requetes: {
        type: 'array',
        minItems: 1,
        items: {
          type: 'object',
          required: ['id', 'Database', 'Question', 'Format de reponse attendu'],
          properties: {
            id: {
              type: 'string',
              description: "Identifiant séquentiel de la requête : 'Requete 1', 'Requete 2', etc.",
            },
            Database: {
              type: 'string',
              enum: ['Manuel de formation E-audit', 'Logiciel E-audit', 'FAQ'],
              description: 'Base vectorielle à interroger en priorité.',
            },
            Question: {
              type: 'string',
              description: 'Question précise posée à la base vectorielle.',
            },
            'Terme de recherche': {
              type: 'object',
              additionalProperties: { type: 'string' },
              description: 'Paires clé-valeur guidant la recherche sémantique (ex: Logiciel, Etape de mission, Mode, Rubriques).',
            },
            'Nombre de resultat de recherche': {
              type: 'integer',
              minimum: 1,
              maximum: 15,
              default: 5,
              description: 'Nombre de passages (topK) à récupérer dans Pinecone.',
            },
            'Format de reponse attendu': {
              type: 'object',
              description: 'Squelette JSON ou nested JSON avec valeurs vides ("", [], null) que l\'Agent RAG devra remplir.',
            },
          },
        },
      },
    },
  },
};

export interface NormalizedRagQueryItem {
  id: string;
  Database: EauditRagDatabase;
  Question: string;
  'Terme de recherche': Record<string, string>;
  'Nombre de resultat de recherche': number;
  'Format de reponse attendu': Record<string, unknown>;
}

export interface NormalizedRagInputPayload {
  contexte_utilisateur?: string;
  requetes: NormalizedRagQueryItem[];
}

export interface EauditRagExecutionOptions {
  webhookUrlOverride?: string;
  timeoutMsOverride?: number;
  fetchImpl?: typeof fetch;
  env?: Record<string, string | undefined>;
}

export interface EauditRagMcpToolResult {
  [key: string]: unknown;
  isError?: boolean;
  content: Array<{ type: 'text'; text: string }>;
  structured?: unknown;
}

const DatabaseSchema = z.enum(EAUDIT_RAG_DATABASES);

const NormalizedRequestItemSchema = z.object({
  id: z.string().min(1),
  Database: DatabaseSchema,
  Question: z.string().min(1),
  'Terme de recherche': z.record(z.string(), z.string()),
  'Nombre de resultat de recherche': z.number().int().min(1).max(15),
  'Format de reponse attendu': z.record(z.string(), z.unknown()),
});

const NormalizedInputSchema = z.object({
  contexte_utilisateur: z.string().optional(),
  requetes: z.array(NormalizedRequestItemSchema).min(1),
});

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

export function parseJsonLikeObject(value: unknown, fallback: Record<string, unknown> = {}): Record<string, unknown> {
  if (value === null || value === undefined) {
    return fallback;
  }
  if (typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  if (typeof value === 'string') {
    const cleaned = stripCodeFences(value);
    if (!cleaned) return fallback;
    try {
      const parsed = JSON.parse(cleaned) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function normalizeSearchTerms(value: unknown): Record<string, string> {
  const obj = parseJsonLikeObject(value, {});
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const cleanKey = String(k || '').trim();
    if (!cleanKey) continue;
    if (v === null || v === undefined) continue;
    if (typeof v === 'string') {
      if (v.trim()) out[cleanKey] = v.trim();
    } else if (typeof v === 'number' || typeof v === 'boolean') {
      out[cleanKey] = String(v);
    } else {
      out[cleanKey] = JSON.stringify(v);
    }
  }
  return out;
}

function normalizeDatabaseName(raw: unknown): EauditRagDatabase {
  const str = String(raw || '').trim();
  if ((EAUDIT_RAG_DATABASES as readonly string[]).includes(str)) {
    return str as EauditRagDatabase;
  }
  const lower = str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (lower.includes('manuel') || lower === 'manuel_formation') {
    return 'Manuel de formation E-audit';
  }
  if (lower.includes('logiciel') || lower === 'logiciel_eaudit') {
    return 'Logiciel E-audit';
  }
  if (lower.includes('faq')) {
    return 'FAQ';
  }
  throw new Error(`Database invalide "${str}". Valeurs attendues : ${EAUDIT_RAG_DATABASES.join(', ')}.`);
}

function clampTopK(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) return 5;
  return Math.max(1, Math.min(15, Math.round(parsed)));
}

export function normalizeQueryEauditRagInput(rawArgs: unknown): NormalizedRagInputPayload {
  let rootObj: Record<string, unknown>;
  if (typeof rawArgs === 'string') {
    rootObj = parseJsonLikeObject(rawArgs, {});
  } else if (rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)) {
    rootObj = rawArgs as Record<string, unknown>;
  } else {
    throw new Error('Arguments query_eaudit_rag invalides : un objet JSON contenant "requetes" est requis.');
  }

  let rawRequetes: unknown = rootObj.requetes;
  if (typeof rawRequetes === 'string') {
    const cleaned = stripCodeFences(rawRequetes);
    try {
      rawRequetes = JSON.parse(cleaned);
    } catch {
      rawRequetes = [];
    }
  }

  if (!Array.isArray(rawRequetes) || rawRequetes.length === 0) {
    throw new Error('Le champ "requetes" doit contenir au moins 1 requête structurée.');
  }

  const normalizedItems: NormalizedRagQueryItem[] = rawRequetes.map((entry, idx) => {
    const item = typeof entry === 'string' ? parseJsonLikeObject(entry, {}) : entry && typeof entry === 'object' && !Array.isArray(entry) ? (entry as Record<string, unknown>) : {};
    const id = String(item.id || `Requete ${idx + 1}`).trim() || `Requete ${idx + 1}`;
    const Database = normalizeDatabaseName(item.Database);
    const Question = String(item.Question || '').trim();
    if (!Question) {
      throw new Error(`La requête "${id}" doit inclure une "Question" non vide.`);
    }
    const terms = normalizeSearchTerms(item['Terme de recherche']);
    const topK = clampTopK(item['Nombre de resultat de recherche']);
    const expectedFormat = parseJsonLikeObject(item['Format de reponse attendu'], {
      synthese: '',
      details: [],
    });

    return {
      id,
      Database,
      Question,
      'Terme de recherche': terms,
      'Nombre de resultat de recherche': topK,
      'Format de reponse attendu': expectedFormat,
    };
  });

  const contexteUtilisateur = typeof rootObj.contexte_utilisateur === 'string' && rootObj.contexte_utilisateur.trim() ? rootObj.contexte_utilisateur.trim() : undefined;

  return NormalizedInputSchema.parse({
    ...(contexteUtilisateur ? { contexte_utilisateur: contexteUtilisateur } : {}),
    requetes: normalizedItems,
  });
}

export function loadLocalEnvSafely(envDir?: string): void {
  try {
    const candidatePath = path.join(envDir || process.cwd(), '.env');
    if (!fs.existsSync(candidatePath)) return;
    const raw = fs.readFileSync(candidatePath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      if (!key || (process.env[key] !== undefined && process.env[key] !== '')) continue;
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      process.env[key] = val;
    }
  } catch {
    // Ignore local .env read errors
  }
}

export function resolveRagTimeoutMs(env: Record<string, string | undefined> = process.env, overrideMs?: number): number {
  const candidate = overrideMs ?? Number(env.N8N_RAG_TIMEOUT_MS);
  if (Number.isFinite(candidate) && candidate > 0) {
    return Math.max(MIN_RAG_TIMEOUT_MS, Math.min(MAX_RAG_TIMEOUT_MS, Math.round(candidate)));
  }
  return DEFAULT_RAG_TIMEOUT_MS;
}

export function validateRagWebhookUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('N8N_RAG_WEBHOOK_URL non configuré. Renseignez cette variable dans .env (ex: https://votre-n8n.com/webhook/eaudit-rag-agent).');
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`N8N_RAG_WEBHOOK_URL invalide : "${trimmed}".`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`Protocole non autorisé pour N8N_RAG_WEBHOOK_URL : "${parsed.protocol}".`);
  }
  const host = parsed.hostname.toLowerCase();
  if (host === '169.254.169.254' || host === 'metadata.google.internal') {
    throw new Error('Hôte metadata bloqué pour N8N_RAG_WEBHOOK_URL.');
  }
  return parsed.toString();
}

export async function executeQueryEauditRag(rawArgs: unknown, options: EauditRagExecutionOptions = {}): Promise<EauditRagMcpToolResult> {
  const env = options.env || process.env;
  let normalizedInput: NormalizedRagInputPayload;
  try {
    normalizedInput = normalizeQueryEauditRagInput(rawArgs);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: JSON.stringify({ error: true, stage: 'validation', message }, null, 2),
        },
      ],
    };
  }

  let webhookUrl: string;
  try {
    webhookUrl = validateRagWebhookUrl(options.webhookUrlOverride ?? env.N8N_RAG_WEBHOOK_URL ?? '');
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: JSON.stringify({ error: true, stage: 'configuration', message }, null, 2),
        },
      ],
    };
  }

  const timeoutMs = resolveRagTimeoutMs(env, options.timeoutMsOverride);
  const fetchFn = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  const authToken = (env.N8N_WEBHOOK_AUTH_TOKEN || '').trim();
  const authHeader = (env.N8N_WEBHOOK_AUTH_HEADER || '').trim() || 'Authorization';
  if (authToken) {
    headers[authHeader] = authToken;
  }

  try {
    const response = await fetchFn(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(normalizedInput),
      signal: controller.signal,
    });
    const rawBody = await response.text();

    if (!response.ok) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                error: true,
                stage: 'n8n_http',
                status: response.status,
                message: `Erreur HTTP ${response.status} retournée par le webhook n8n RAG.`,
                details: rawBody.slice(0, 1200),
              },
              null,
              2
            ),
          },
        ],
      };
    }

    let parsedOutput: unknown = rawBody;
    try {
      parsedOutput = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      parsedOutput = { rawText: rawBody };
    }

    const formattedText = typeof parsedOutput === 'string' ? parsedOutput : JSON.stringify(parsedOutput, null, 2);
    return {
      isError: false,
      content: [{ type: 'text', text: formattedText }],
      structured: parsedOutput,
    };
  } catch (err) {
    const errorObj = err instanceof Error ? err : new Error(String(err));
    const isAbort = errorObj.name === 'AbortError';
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              error: true,
              stage: isAbort ? 'timeout' : 'network',
              timeoutMs,
              message: isAbort ? `Timeout RAG n8n dépassé après ${timeoutMs} ms.` : `Impossible de joindre le webhook n8n RAG : ${errorObj.message}`,
            },
            null,
            2
          ),
        },
      ],
    };
  } finally {
    clearTimeout(timer);
  }
}

export const ONBOARDING_SECTION_IDS = [
  'navigation_shell_outils',
  'page_hero_ateliers',
  'interface_logicielle',
  'sommaire_logiciels_videos',
  'chapitres_formation',
  'atelier_pratique_n8n',
  'examen_cia_cours_qcm',
  'examen_blanc_cia',
  'dashboard_cia_toolbox',
  'etudes_de_cas',
  'manuel_faq',
  'qcm_evaluation',
  'product_demo_gemini_recorder',
] as const;

export const ONBOARDING_TARGET_IDS = [
  ...ONBOARDING_SECTION_IDS,
  'demarrer_preview',
  'command_syntax_guide',
  'qcm_practice',
  'faq_explorer',
  'case_study_runner',
] as const;

export const APP_PAGE_IDS = [
  'chat',
  'accueil',
  'profil',
  'abonnement',
  'elearning',
  'admin',
  'command_update',
  'rapport_dashboard',
  'rapport_audit_doc',
  'rapport_audit_slides',
  'workflow_builder',
  'onboarding_section',
  'product_demo',
] as const;

export const PAGE_BUTTON_IDS = [
  'btn_demarrer',
  'btn_demarrer_select',
  'btn_abonnement',
  'btn_nouvelle_mission',
  'btn_profil',
  'btn_partager',
  'btn_volet',
  'btn_fullscreen',
  'btn_apprendre',
  'btn_revenir_chat',
  'btn_admin',
  'btn_product_demo',
  'btn_execute_workflow',
  'btn_custom_dom',
] as const;

export const DYNAMIC_COMPONENT_TYPES = [
  'concept_cards',
  'audit_table_example',
  'step_pipeline',
  'interactive_quiz',
  'command_playground',
  'comparison_matrix',
] as const;

export const NAVIGATE_APP_PAGE_TOOL_SPEC = {
  name: 'navigate_app_page',
  description:
    "Navigue vers une page ou un module précis de l'application E-Audit Suite et déplace automatiquement le chat de l'agent en slide latérale sur la page cible (avec niveau de déploiement configurable : retracted, single, double).",
  inputSchema: {
    type: 'object' as const,
    required: ['pageId'],
    properties: {
      pageId: {
        type: 'string',
        enum: [...APP_PAGE_IDS],
        description:
          "Identifiant de la page cible : 'chat', 'accueil', 'profil', 'abonnement', 'elearning', 'admin', 'command_update', 'rapport_dashboard', 'rapport_audit_doc', 'rapport_audit_slides', 'workflow_builder', 'onboarding_section', 'product_demo'.",
      },
      builderTab: {
        type: 'string',
        description:
          "Onglet cible si pageId='workflow_builder' (ex: 'command_builder', 'workflow_sequentiel', 'intelligent', 'partner', 'besoins', 'scenario_workflows', 'validation', 'automation_studio').",
      },
      onboardingSectionId: {
        type: 'string',
        enum: [...ONBOARDING_SECTION_IDS],
        description: "Section du manuel onboarding cible si pageId='onboarding_section'.",
      },
      chatSlideLevel: {
        type: 'string',
        enum: ['retracted', 'single', 'double'],
        description:
          "Niveau d'ouverture du tiroir Chat Agent sur la page destination ('single' par défaut, 'double' si un composant onboarding est affiché).",
      },
      reason: {
        type: 'string',
        description: 'Brève explication affichée à l’utilisateur sur le but de la navigation.',
      },
    },
  },
};

export const CLICK_PAGE_BUTTON_TOOL_SPEC = {
  name: 'click_page_button',
  description:
    "Clique ou active un bouton d'action de l'interface E-Audit Suite (ex: ouvrir le menu Démarrer, sélectionner une commande Logiciel/Étape/Mode dans Démarrer, ouvrir Abonnement, Nouvelle mission, Apprendre, Plein écran, Partager, Product Demo, etc.). Respecte les restrictions des comptes Démo.",
  inputSchema: {
    type: 'object' as const,
    required: ['buttonId'],
    properties: {
      buttonId: {
        type: 'string',
        enum: [...PAGE_BUTTON_IDS],
        description: "Identifiant du bouton à activer dans l'interface.",
      },
      logiciel: {
        type: 'string',
        description: "Pour buttonId='btn_demarrer_select': nom du logiciel (ex: 'E-audit pro', 'E-revision', 'E-cartographie', 'E-audit manager', 'E-controle').",
      },
      etape: {
        type: 'string',
        description: "Pour buttonId='btn_demarrer_select': nom ou mot-clé de l'étape / cycle (ex: 'Programme de travail', 'FRAP', 'Prise de connaissance').",
      },
      mode: {
        type: 'string',
        description: "Pour buttonId='btn_demarrer_select': mode de la commande (ex: 'Normal', 'Avancé', 'Mode Document', 'Demo', 'Guide des commandes').",
      },
      selector: {
        type: 'string',
        description: "Pour buttonId='btn_custom_dom': sélecteur CSS ou attribut data-demo-id / aria-label du bouton ciblé.",
      },
      buttonText: {
        type: 'string',
        description: "Pour buttonId='btn_custom_dom': texte visible approximatif du bouton à cliquer sur la page active.",
      },
      reason: {
        type: 'string',
        description: 'Courte justification utilisateur.',
      },
    },
  },
};

export const GENERATE_ONBOARDING_IN_CHAT_TOOL_SPEC = {
  name: 'generate_onboarding_in_chat',
  description:
    "Affiche dans le chat de l'agent un ou plusieurs composants ou pages d'onboarding E-Audit existants sous forme de menu accordéon interactif (manuel onboarding, aperçu Démarrer, QCM, FAQ, études de cas, ateliers). Rétracte automatiquement les autres slides pour donner la priorité à l'agent.",
  inputSchema: {
    type: 'object' as const,
    required: ['accordionTitle', 'items'],
    properties: {
      accordionTitle: {
        type: 'string',
        description: "Titre principal du bloc accordéon d'onboarding généré dans le chat.",
      },
      recommendedChatLevel: {
        type: 'string',
        enum: ['single', 'double'],
        description: "Niveau recommandé pour le chat ('double' pour afficher l'aperçu large dans le 2e battant).",
      },
      items: {
        type: 'array',
        minItems: 1,
        items: {
          type: 'object',
          required: ['title', 'targetId'],
          properties: {
            title: { type: 'string', description: "Titre de l'entrée dans le menu accordéon." },
            summary: { type: 'string', description: 'Résumé court affiché sous le titre.' },
            targetId: {
              type: 'string',
              enum: [...ONBOARDING_TARGET_IDS],
              description: 'Composant ou section onboarding E-Audit à embarquer.',
            },
            highlightTopic: { type: 'string', description: 'Sous-thème ou mot-clé mis en avant.' },
            defaultOpen: { type: 'boolean', description: 'Si true, cette entrée est ouverte par défaut.' },
          },
        },
      },
    },
  },
};

export const GENERATE_DYNAMIC_COMPONENT_TOOL_SPEC = {
  name: 'generate_dynamic_component_or_example',
  description:
    "Génère dynamiquement dans le chat (en menu accordéon et dans le 2e battant si déplié) un ou plusieurs composants pédagogiques ou exemples modélisés pour expliquer un concept d'audit, une norme CRIPP/SYSCOHADA, un tableau E-Audit, une syntaxe de commande ou un mini-quiz interactif. Rétracte les autres slides.",
  inputSchema: {
    type: 'object' as const,
    required: ['accordionTitle', 'blocks'],
    properties: {
      accordionTitle: {
        type: 'string',
        description: 'Titre du groupe accordéon contenant les composants/exemples générés.',
      },
      recommendedChatLevel: {
        type: 'string',
        enum: ['single', 'double'],
        description: "'double' conseillé pour exploiter les 2 battants côte à côte.",
      },
      blocks: {
        type: 'array',
        minItems: 1,
        items: {
          type: 'object',
          required: ['title', 'componentType', 'payloadJson'],
          properties: {
            title: { type: 'string', description: "Titre de l'élément accordéon." },
            componentType: {
              type: 'string',
              enum: [...DYNAMIC_COMPONENT_TYPES],
              description:
                "'concept_cards' (cartes clés/exemples), 'audit_table_example' (tableau de mission réaliste), 'step_pipeline' (enchaînement visuel d'étapes), 'interactive_quiz' (QCM interactif avec explication), 'command_playground' (commande E-Audit éditable/testable), 'comparison_matrix' (matrice comparative).",
            },
            subtitle: { type: 'string', description: 'Sous-titre contextuel.' },
            explanation: { type: 'string', description: 'Explication pédagogique courte accompagnant le composant.' },
            defaultOpen: { type: 'boolean', description: 'Ouvrir par défaut dans l’accordéon.' },
            payloadJson: {
              type: 'string',
              description:
                'Chaîne JSON valide adaptée au componentType. Ex: concept_cards={"cards":[{"title":"...","badge":"...","description":"...","example":"..."}]} | audit_table_example={"columns":["..."],"rows":[["..."]],"caption":"..."} | step_pipeline={"steps":[{"step":"01","title":"...","actor":"...","control":"...","output":"..."}]} | interactive_quiz={"question":"...","options":["..."],"correctIndex":0,"explanation":"..."} | command_playground={"command":"[Command] = ...","variables":[{"name":"[Modele]","value":"...","hint":"..."}]} | comparison_matrix={"headers":["Critère","A","B"],"rows":[["...","...","..."]]}',
            },
          },
        },
      },
    },
  },
};

function makeToolOk(payload: Record<string, unknown>): EauditRagMcpToolResult {
  const formattedText = JSON.stringify(payload, null, 2);
  return {
    isError: false,
    content: [{ type: 'text', text: formattedText }],
    structured: payload,
  };
}

function makeToolErr(stage: string, message: string): EauditRagMcpToolResult {
  return {
    isError: true,
    content: [{ type: 'text', text: JSON.stringify({ error: true, stage, message }, null, 2) }],
  };
}

export function executeNavigateAppPage(rawArgs: unknown): EauditRagMcpToolResult {
  const obj = parseJsonLikeObject(rawArgs, {});
  const pageIdRaw = String(obj.pageId || '').trim();
  if (!(APP_PAGE_IDS as readonly string[]).includes(pageIdRaw)) {
    return makeToolErr('validation', `pageId invalide "${pageIdRaw}". Valeurs acceptées : ${APP_PAGE_IDS.join(', ')}.`);
  }
  const onboardingSectionRaw = obj.onboardingSectionId ? String(obj.onboardingSectionId).trim() : undefined;
  const onboardingSectionId =
    onboardingSectionRaw && (ONBOARDING_SECTION_IDS as readonly string[]).includes(onboardingSectionRaw)
      ? onboardingSectionRaw
      : undefined;
  const chatSlideRaw = obj.chatSlideLevel ? String(obj.chatSlideLevel).trim() : undefined;
  const chatSlideLevel =
    chatSlideRaw === 'retracted' || chatSlideRaw === 'single' || chatSlideRaw === 'double'
      ? chatSlideRaw
      : 'single';

  const uiAction = {
    kind: 'navigate_app_page' as const,
    pageId: pageIdRaw,
    ...(typeof obj.builderTab === 'string' && obj.builderTab.trim() ? { builderTab: obj.builderTab.trim() } : {}),
    ...(onboardingSectionId ? { onboardingSectionId } : {}),
    chatSlideLevel,
    ...(typeof obj.reason === 'string' && obj.reason.trim() ? { reason: obj.reason.trim() } : {}),
  };

  return makeToolOk({
    ok: true,
    executed: 'navigate_app_page',
    __eauditUiAction: uiAction,
    message: `Navigation programmée vers "${pageIdRaw}" avec le chat en slide (${chatSlideLevel}).`,
  });
}

export function executeClickPageButton(rawArgs: unknown): EauditRagMcpToolResult {
  const obj = parseJsonLikeObject(rawArgs, {});
  const buttonIdRaw = String(obj.buttonId || '').trim();
  if (!(PAGE_BUTTON_IDS as readonly string[]).includes(buttonIdRaw)) {
    return makeToolErr('validation', `buttonId invalide "${buttonIdRaw}". Valeurs acceptées : ${PAGE_BUTTON_IDS.join(', ')}.`);
  }

  const uiAction = {
    kind: 'click_page_button' as const,
    buttonId: buttonIdRaw,
    ...(typeof obj.logiciel === 'string' && obj.logiciel.trim() ? { logiciel: obj.logiciel.trim() } : {}),
    ...(typeof obj.etape === 'string' && obj.etape.trim() ? { etape: obj.etape.trim() } : {}),
    ...(typeof obj.mode === 'string' && obj.mode.trim() ? { mode: obj.mode.trim() } : {}),
    ...(typeof obj.selector === 'string' && obj.selector.trim() ? { selector: obj.selector.trim() } : {}),
    ...(typeof obj.buttonText === 'string' && obj.buttonText.trim() ? { buttonText: obj.buttonText.trim() } : {}),
    ...(typeof obj.reason === 'string' && obj.reason.trim() ? { reason: obj.reason.trim() } : {}),
  };

  return makeToolOk({
    ok: true,
    executed: 'click_page_button',
    __eauditUiAction: uiAction,
    message: `Action bouton "${buttonIdRaw}" transmise à l'interface.`,
  });
}

export function executeGenerateOnboardingInChat(rawArgs: unknown): EauditRagMcpToolResult {
  const obj = parseJsonLikeObject(rawArgs, {});
  const accordionTitle = String(obj.accordionTitle || "Modules d'onboarding E-Audit").trim();
  const levelRaw = obj.recommendedChatLevel ? String(obj.recommendedChatLevel).trim() : 'double';
  const recommendedChatLevel = levelRaw === 'single' ? 'single' : 'double';
  let rawItems: unknown = obj.items;
  if (typeof rawItems === 'string') {
    try {
      rawItems = JSON.parse(stripCodeFences(rawItems));
    } catch {
      rawItems = [];
    }
  }
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return makeToolErr('validation', 'generate_onboarding_in_chat requiert au moins 1 item dans "items".');
  }

  const items = rawItems.map((entry, idx) => {
    const rec = entry && typeof entry === 'object' ? (entry as Record<string, unknown>) : {};
    const targetRaw = String(rec.targetId || 'navigation_shell_outils').trim();
    const targetId = (ONBOARDING_TARGET_IDS as readonly string[]).includes(targetRaw)
      ? targetRaw
      : 'navigation_shell_outils';
    return {
      id: `onb_item_${Date.now().toString(36)}_${idx}`,
      title: String(rec.title || `Module ${idx + 1}`).trim(),
      ...(typeof rec.summary === 'string' && rec.summary.trim() ? { summary: rec.summary.trim() } : {}),
      targetId,
      ...(typeof rec.highlightTopic === 'string' && rec.highlightTopic.trim()
        ? { highlightTopic: rec.highlightTopic.trim() }
        : {}),
      defaultOpen: rec.defaultOpen !== undefined ? Boolean(rec.defaultOpen) : idx === 0,
    };
  });

  const group = {
    id: `onb_grp_${Date.now().toString(36)}`,
    accordionTitle,
    recommendedChatLevel,
    items,
  };

  return makeToolOk({
    ok: true,
    executed: 'generate_onboarding_in_chat',
    __eauditUiAction: {
      kind: 'generate_onboarding_in_chat' as const,
      group,
    },
    message: `Accordéon onboarding "${accordionTitle}" (${items.length} entrée(s)) injecté dans le chat.`,
  });
}

export function executeGenerateDynamicComponent(rawArgs: unknown): EauditRagMcpToolResult {
  const obj = parseJsonLikeObject(rawArgs, {});
  const accordionTitle = String(obj.accordionTitle || 'Exemples & Composants interactifs').trim();
  const levelRaw = obj.recommendedChatLevel ? String(obj.recommendedChatLevel).trim() : 'double';
  const recommendedChatLevel = levelRaw === 'single' ? 'single' : 'double';
  let rawBlocks: unknown = obj.blocks;
  if (typeof rawBlocks === 'string') {
    try {
      rawBlocks = JSON.parse(stripCodeFences(rawBlocks));
    } catch {
      rawBlocks = [];
    }
  }
  if (!Array.isArray(rawBlocks) || rawBlocks.length === 0) {
    return makeToolErr('validation', 'generate_dynamic_component_or_example requiert au moins 1 élément dans "blocks".');
  }

  const blocks = rawBlocks.map((entry, idx) => {
    const rec = entry && typeof entry === 'object' ? (entry as Record<string, unknown>) : {};
    const typeRaw = String(rec.componentType || 'concept_cards').trim();
    const componentType = (DYNAMIC_COMPONENT_TYPES as readonly string[]).includes(typeRaw)
      ? typeRaw
      : 'concept_cards';
    const parsedPayload = parseJsonLikeObject(rec.payloadJson ?? rec.payload, {});
    return {
      id: `dyn_blk_${Date.now().toString(36)}_${idx}`,
      accordionTitle,
      title: String(rec.title || `Exemple ${idx + 1}`).trim(),
      componentType,
      ...(typeof rec.subtitle === 'string' && rec.subtitle.trim() ? { subtitle: rec.subtitle.trim() } : {}),
      ...(typeof rec.explanation === 'string' && rec.explanation.trim() ? { explanation: rec.explanation.trim() } : {}),
      defaultOpen: rec.defaultOpen !== undefined ? Boolean(rec.defaultOpen) : idx === 0,
      payload: parsedPayload,
    };
  });

  return makeToolOk({
    ok: true,
    executed: 'generate_dynamic_component_or_example',
    __eauditUiAction: {
      kind: 'generate_dynamic_component_or_example' as const,
      accordionTitle,
      recommendedChatLevel,
      blocks,
    },
    message: `Composant dynamique "${accordionTitle}" (${blocks.length} bloc(s)) injecté dans le chat.`,
  });
}

export function createEauditRagMcpServer(options: EauditRagExecutionOptions = {}): Server {
  const server = new Server(
    {
      name: 'eaudit-rag-mcp-server',
      version: '1.1.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: QUERY_EAUDIT_RAG_TOOL_SPEC.name,
          description: QUERY_EAUDIT_RAG_TOOL_SPEC.description,
          inputSchema: QUERY_EAUDIT_RAG_TOOL_SPEC.inputSchema,
        },
        {
          name: NAVIGATE_APP_PAGE_TOOL_SPEC.name,
          description: NAVIGATE_APP_PAGE_TOOL_SPEC.description,
          inputSchema: NAVIGATE_APP_PAGE_TOOL_SPEC.inputSchema,
        },
        {
          name: CLICK_PAGE_BUTTON_TOOL_SPEC.name,
          description: CLICK_PAGE_BUTTON_TOOL_SPEC.description,
          inputSchema: CLICK_PAGE_BUTTON_TOOL_SPEC.inputSchema,
        },
        {
          name: GENERATE_ONBOARDING_IN_CHAT_TOOL_SPEC.name,
          description: GENERATE_ONBOARDING_IN_CHAT_TOOL_SPEC.description,
          inputSchema: GENERATE_ONBOARDING_IN_CHAT_TOOL_SPEC.inputSchema,
        },
        {
          name: GENERATE_DYNAMIC_COMPONENT_TOOL_SPEC.name,
          description: GENERATE_DYNAMIC_COMPONENT_TOOL_SPEC.description,
          inputSchema: GENERATE_DYNAMIC_COMPONENT_TOOL_SPEC.inputSchema,
        },
      ],
    };
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const toolName = request.params.name;
    let result: EauditRagMcpToolResult;

    switch (toolName) {
      case QUERY_EAUDIT_RAG_TOOL_SPEC.name:
        result = await executeQueryEauditRag(request.params.arguments, options);
        break;
      case NAVIGATE_APP_PAGE_TOOL_SPEC.name:
        result = executeNavigateAppPage(request.params.arguments);
        break;
      case CLICK_PAGE_BUTTON_TOOL_SPEC.name:
        result = executeClickPageButton(request.params.arguments);
        break;
      case GENERATE_ONBOARDING_IN_CHAT_TOOL_SPEC.name:
        result = executeGenerateOnboardingInChat(request.params.arguments);
        break;
      case GENERATE_DYNAMIC_COMPONENT_TOOL_SPEC.name:
        result = executeGenerateDynamicComponent(request.params.arguments);
        break;
      default:
        result = {
          isError: true,
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: true, message: `Outil MCP inconnu : ${toolName}` }),
            },
          ],
        };
        break;
    }

    return {
      isError: Boolean(result.isError),
      content: result.content,
    };
  });

  return server;
}

async function runStdioMain(): Promise<void> {
  loadLocalEnvSafely(process.cwd());
  const server = createEauditRagMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

const isDirectEntry = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectEntry || process.argv.includes('--stdio')) {
  void runStdioMain().catch((err) => {
    console.error('[eaudit-rag-mcp-server] Fatal stdio startup error:', err);
    process.exit(1);
  });
}
