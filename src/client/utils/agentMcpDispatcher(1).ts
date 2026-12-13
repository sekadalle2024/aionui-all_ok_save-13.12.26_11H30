import { agentApi } from '../api';
import { DEFAULT_ONBOARDING_ROUTING_CONFIG } from '../data/onboardingRouting';
import type {
  AgentBuilderMode,
  AgentChatExpansionLevel,
  AgentChatOnboardingAccordionGroup,
  AgentDynamicComponentBlock,
  AgentMcpUiAction,
  AgentToScenarioNavigationRequest,
  AgentWorkspaceChatResponse,
  AgentWorkspaceMessage,
  OnboardingManualSectionId,
} from '../types/clientWorkflow';
import { getPreintegratedCommandUsers } from '../components/DemarrerMenu';
import { loadClientWorkflowsLocal } from './clientWorkflowEngine';
import { loadSequentialWorkflowsLocal } from './sequentialWorkflowEngine';
import {
  loadAgentChatMessages,
  loadAgentSettings,
  loadAuthorizedWorkflowIds,
  saveAgentChatMessages,
} from './agentWorkspaceEngine';
import { WORKFLOW_DATA_CATALOG } from './workflowDataNodes';

export const AGENT_MCP_UI_ACTION_EVENT = 'eaudit:agent-mcp-ui-action';
export const AGENT_DRAWER_STATE_EVENT = 'eaudit:agent-drawer-state';
export const AGENT_MESSAGES_SYNC_EVENT = 'eaudit:agent-messages-sync';
export const DEMARRER_CONTROL_EVENT = 'eaudit:demarrer-control';
export const BUILDER_OPEN_MANUAL_SECTION_EVENT = 'eaudit:builder-open-manual-section';
export const BUILDER_NAVIGATE_SCENARIO_EVENT = 'eaudit:builder-navigate-scenario';

export interface AgentDrawerStatePayload {
  open: boolean;
  mode: AgentBuilderMode;
  level: AgentChatExpansionLevel;
  reason?: string;
  activeTabLabel?: string;
  autoFocusVoice?: boolean;
}

export interface DemarrerControlPayload {
  action: 'open' | 'close' | 'toggle' | 'select_command';
  logiciel?: string;
  etape?: string;
  mode?: string;
}

export interface AgentMessagesSyncPayload {
  userId: string;
  mode: AgentBuilderMode;
  messages: AgentWorkspaceMessage[];
}

export function dispatchAgentDrawerState(payload: Partial<AgentDrawerStatePayload>): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(AGENT_DRAWER_STATE_EVENT, { detail: payload }));
}

export function dispatchDemarrerControl(payload: DemarrerControlPayload): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(DEMARRER_CONTROL_EVENT, { detail: payload }));
}

export function dispatchBuilderOpenManualSection(sectionId: OnboardingManualSectionId): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(BUILDER_OPEN_MANUAL_SECTION_EVENT, { detail: { sectionId } })
  );
}

export function dispatchBuilderNavigateScenario(req: AgentToScenarioNavigationRequest): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(BUILDER_NAVIGATE_SCENARIO_EVENT, { detail: req }));
}

export function syncAgentMessagesAcrossViews(
  userId: string,
  mode: AgentBuilderMode,
  messages: AgentWorkspaceMessage[]
): void {
  saveAgentChatMessages(userId, mode, messages);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<AgentMessagesSyncPayload>(AGENT_MESSAGES_SYNC_EVENT, {
        detail: { userId, mode, messages },
      })
    );
  }
}

export function appendMessageAndSync(
  userId: string,
  mode: AgentBuilderMode,
  message: AgentWorkspaceMessage
): AgentWorkspaceMessage[] {
  const current = loadAgentChatMessages(userId, mode);
  const next = [...current.filter((m) => m.id !== message.id), message];
  syncAgentMessagesAcrossViews(userId, mode, next);
  return next;
}

export function extractAccordionsFromUiActions(uiActions: AgentMcpUiAction[] | undefined): {
  onboardingAccordions: AgentChatOnboardingAccordionGroup[];
  dynamicComponentAccordions: AgentDynamicComponentBlock[];
  recommendedLevel?: AgentChatExpansionLevel;
  hasInChatContent: boolean;
} {
  const onboardingAccordions: AgentChatOnboardingAccordionGroup[] = [];
  const dynamicComponentAccordions: AgentDynamicComponentBlock[] = [];
  let recommendedLevel: AgentChatExpansionLevel | undefined;

  if (!Array.isArray(uiActions)) {
    return {
      onboardingAccordions,
      dynamicComponentAccordions,
      hasInChatContent: false,
    };
  }

  for (const act of uiActions) {
    if (act.kind === 'generate_onboarding_in_chat') {
      onboardingAccordions.push(act.group);
      recommendedLevel = act.group.recommendedChatLevel || 'double';
    } else if (act.kind === 'generate_dynamic_component_or_example') {
      dynamicComponentAccordions.push(...act.blocks);
      recommendedLevel = act.recommendedChatLevel || 'double';
    } else if (act.kind === 'navigate_app_page' && act.chatSlideLevel) {
      recommendedLevel = act.chatSlideLevel;
    }
  }

  return {
    onboardingAccordions,
    dynamicComponentAccordions,
    recommendedLevel,
    hasInChatContent: onboardingAccordions.length > 0 || dynamicComponentAccordions.length > 0,
  };
}

export function attemptCustomDomButtonClick(selector?: string, buttonText?: string): boolean {
  if (typeof document === 'undefined') return false;

  if (selector && selector.trim()) {
    const cleanSel = selector.trim();
    const candidates = [cleanSel, `[data-demo-id="${cleanSel}"]`, `[aria-label*="${cleanSel}"]`];
    for (const s of candidates) {
      try {
        const el = document.querySelector<HTMLElement>(s);
        if (el) {
          el.click();
          el.focus?.();
          return true;
        }
      } catch {
        // Invalid CSS selector candidate; continue
      }
    }
  }

  if (buttonText && buttonText.trim()) {
    const targetNorm = buttonText
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const clickables = Array.from(
      document.querySelectorAll<HTMLElement>('button, [role="button"], a[role="menuitem"]')
    );
    const match = clickables.find((btn) => {
      if (btn.hasAttribute('disabled')) return false;
      const text = (btn.innerText || btn.textContent || btn.getAttribute('aria-label') || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
      return Boolean(text && text.includes(targetNorm));
    });
    if (match) {
      match.click();
      return true;
    }
  }

  return false;
}

export function executeAgentMcpUiAction(
  action: AgentMcpUiAction,
  meta?: { mode?: AgentBuilderMode; openGlobalDrawerOnNav?: boolean }
): void {
  if (typeof window === 'undefined') return;

  if (action.kind === 'click_page_button' && action.buttonId === 'btn_custom_dom') {
    attemptCustomDomButtonClick(action.selector, action.buttonText);
  }

  window.dispatchEvent(
    new CustomEvent(AGENT_MCP_UI_ACTION_EVENT, {
      detail: {
        action,
        mode: meta?.mode || 'intelligent',
        openGlobalDrawerOnNav: meta?.openGlobalDrawerOnNav ?? true,
      },
    })
  );
}

export async function sendSharedAgentWorkspaceChat(params: {
  userId: string;
  mode: AgentBuilderMode;
  message: string;
  history: AgentWorkspaceMessage[];
}): Promise<AgentWorkspaceChatResponse> {
  const { userId, mode, message, history } = params;
  const settings = loadAgentSettings(userId, mode, DEFAULT_ONBOARDING_ROUTING_CONFIG);
  const sequentialWorkflows = loadSequentialWorkflowsLocal(userId);
  const integratedCommands = loadClientWorkflowsLocal(userId);
  const commandUsers = getPreintegratedCommandUsers();
  const authorizedIds = new Set(loadAuthorizedWorkflowIds(userId, mode, sequentialWorkflows));
  const authorizedWorkflows = sequentialWorkflows.filter((w) => authorizedIds.has(w.id));
  const allowedScenarioSet = new Set(settings.allowedScenarioIds);
  const allowedWfSet = new Set(settings.allowedScenarioWorkflowIds);

  return agentApi.chat({
    mode,
    message,
    history: history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
    agentSettings: {
      systemPrompt: settings.systemPrompt,
      apiKeyStatus: settings.apiKeyStatus,
    },
    authorizedWorkflows: authorizedWorkflows.map((w) => ({
      id: w.id,
      nom: w.nom,
      referenceCode: w.referenceCode,
      nodesCount: w.nodes.filter((n) => n.enabled).length,
      stepsPreview: w.nodes
        .filter((n) => n.enabled)
        .slice(0, 5)
        .map((n) => n.name)
        .join(' -> '),
    })),
    commandBuilders: integratedCommands.slice(0, 60).map((c) => ({
      id: c.id,
      name: c.etapeName || c.nom || 'Command builder',
      category: c.categoryName || 'Command builder',
      referenceCode: c.referenceCode,
    })),
    commandUsers: commandUsers.slice(0, 120).map((p) => ({
      id: p.id,
      label: p.label,
      logicielId: p.logicielId,
      logicielLabel: p.logicielLabel,
      phaseLabel: p.phaseLabel,
      referenceCode: p.referenceCode,
    })),
    agentNodes: WORKFLOW_DATA_CATALOG.filter((i) => i.availableInPipelineA).map((a) => ({
      catalogId: a.catalogId,
      shortLabel: a.shortLabel,
      name: a.name,
      categoryId: a.categoryId,
      description: a.description,
    })),
    scenarios: DEFAULT_ONBOARDING_ROUTING_CONFIG.branches
      .filter((b) => b.enabled && allowedScenarioSet.has(b.id))
      .map((b) => ({
        id: b.id,
        code: b.code,
        title: b.title,
        optionLabel: b.optionLabel,
        description: b.description,
        subScenarios: (b.subScenarios || [])
          .filter((s) => s.enabled)
          .map((s) => ({ id: s.id, code: s.code, title: s.title })),
      })),
    scenarioWorkflows: (DEFAULT_ONBOARDING_ROUTING_CONFIG.scenarioWorkflows || [])
      .filter((w) => w.enabled && allowedWfSet.has(w.id))
      .map((w) => ({
        id: w.id,
        code: w.code,
        title: w.title,
        description: w.description,
        items: w.items,
      })),
  });
}
