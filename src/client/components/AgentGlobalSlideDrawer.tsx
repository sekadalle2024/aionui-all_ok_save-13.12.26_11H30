import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { ClientUser } from '../types';
import type {
  AgentBuilderMode,
  AgentChatExpansionLevel,
  AgentMcpUiAction,
  AgentToScenarioNavigationRequest,
  AgentWorkspaceMessage,
} from '../types/clientWorkflow';
import type { ClientSessionConfig } from '../types/workflow';
import {
  AGENT_DRAWER_STATE_EVENT,
  AGENT_MESSAGES_SYNC_EVENT,
  appendMessageAndSync,
  executeAgentMcpUiAction,
  extractAccordionsFromUiActions,
  sendSharedAgentWorkspaceChat,
  syncAgentMessagesAcrossViews,
  type AgentDrawerStatePayload,
  type AgentMessagesSyncPayload,
} from '../utils/agentMcpDispatcher';
import {
  createInitialAgentMessages,
  loadAgentChatMessages,
  loadAgentSettings,
  loadAuthorizedWorkflowIds,
  stripMarkdownForSpeech,
} from '../utils/agentWorkspaceEngine';
import { loadSequentialWorkflowsLocal } from '../utils/sequentialWorkflowEngine';
import { DEFAULT_ONBOARDING_ROUTING_CONFIG } from '../data/onboardingRouting';
import AgentChatSlide from './AgentChatSlide';
import AgentVoiceSlide from './AgentVoiceSlide';

export interface AgentGlobalSlideDrawerProps {
  user: ClientUser;
  isDark: boolean;
  userSession?: ClientSessionConfig;
  isInsideAgentWorkspace: boolean;
  onNavigateToAgentWorkspace: (mode: AgentBuilderMode) => void;
  onNavigateToScenario: (req: AgentToScenarioNavigationRequest) => void;
}

export const AgentGlobalSlideDrawer: React.FC<AgentGlobalSlideDrawerProps> = ({
  user,
  isDark,
  userSession,
  isInsideAgentWorkspace,
  onNavigateToAgentWorkspace,
  onNavigateToScenario,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mode, setMode] = useState<AgentBuilderMode>('intelligent');
  const [level, setLevel] = useState<AgentChatExpansionLevel>('single');
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [activeDoubleLeafEntryId, setActiveDoubleLeafEntryId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AgentWorkspaceMessage[]>(() =>
    loadAgentChatMessages(user.id, 'intelligent')
  );
  const [isSending, setIsSending] = useState(false);

  const sequentialWorkflows = useMemo(() => loadSequentialWorkflowsLocal(user.id), [user.id]);
  const authorizedIds = useMemo(
    () => new Set(loadAuthorizedWorkflowIds(user.id, mode, sequentialWorkflows)),
    [mode, sequentialWorkflows, user.id]
  );
  const authorizedWorkflows = useMemo(
    () => sequentialWorkflows.filter((w) => authorizedIds.has(w.id)),
    [authorizedIds, sequentialWorkflows]
  );
  const agentSettings = useMemo(
    () => loadAgentSettings(user.id, mode, DEFAULT_ONBOARDING_ROUTING_CONFIG),
    [mode, user.id]
  );

  // Sync messages when switching user/mode
  useEffect(() => {
    setMessages(loadAgentChatMessages(user.id, mode));
  }, [mode, user.id]);

  // Listen to cross-view message sync events
  useEffect(() => {
    const onMessagesSync = (ev: Event) => {
      const detail = (ev as CustomEvent<AgentMessagesSyncPayload>).detail;
      if (!detail) return;
      if (detail.userId === user.id && detail.mode === mode) {
        setMessages(detail.messages);
      }
    };
    window.addEventListener(AGENT_MESSAGES_SYNC_EVENT, onMessagesSync);
    return () => window.removeEventListener(AGENT_MESSAGES_SYNC_EVENT, onMessagesSync);
  }, [mode, user.id]);

  // Listen to global drawer state updates (triggered when MCP navigates to any page)
  useEffect(() => {
    const onDrawerEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<Partial<AgentDrawerStatePayload>>).detail;
      if (!detail) return;
      if (detail.mode) setMode(detail.mode);
      if (detail.level) setLevel(detail.level);
      if (typeof detail.open === 'boolean') setDrawerOpen(detail.open);
      if (detail.autoFocusVoice) setVoiceOpen(true);
    };
    window.addEventListener(AGENT_DRAWER_STATE_EVENT, onDrawerEvent);
    return () => window.removeEventListener(AGENT_DRAWER_STATE_EVENT, onDrawerEvent);
  }, []);

  const applyDrawerUiActions = useCallback(
    (uiActions: AgentMcpUiAction[] | undefined, sourceText?: string) => {
      if (!Array.isArray(uiActions) || uiActions.length === 0) return;

      const {
        onboardingAccordions,
        dynamicComponentAccordions,
        recommendedLevel,
        hasInChatContent,
      } = extractAccordionsFromUiActions(uiActions);

      if (hasInChatContent) {
        const firstEntryId =
          onboardingAccordions[0]?.items[0]?.id || dynamicComponentAccordions[0]?.id || null;
        if (firstEntryId) setActiveDoubleLeafEntryId(firstEntryId);
        setLevel(recommendedLevel || 'double');
      }

      for (const act of uiActions) {
        if (act.kind === 'navigate_app_page') {
          if (act.chatSlideLevel) setLevel(act.chatSlideLevel);
          executeAgentMcpUiAction(act, { mode, openGlobalDrawerOnNav: true });
        } else if (act.kind === 'click_page_button') {
          executeAgentMcpUiAction(act, { mode, openGlobalDrawerOnNav: true });
        }
      }

      if (sourceText && hasInChatContent) {
        const msg: AgentWorkspaceMessage = {
          id: `msg_a_voice_${Date.now()}`,
          role: 'assistant',
          content: sourceText,
          createdAt: Date.now(),
          source: 'voice',
          ragUsed: true,
          onboardingAccordions: onboardingAccordions.length > 0 ? onboardingAccordions : undefined,
          dynamicComponentAccordions:
            dynamicComponentAccordions.length > 0 ? dynamicComponentAccordions : undefined,
          uiActionsApplied: uiActions,
        };
        const next = appendMessageAndSync(user.id, mode, msg);
        setMessages(next);
      }
    },
    [mode, user.id]
  );

  const handleSendMessage = useCallback(
    async (text: string, source: 'chat' | 'voice' = 'chat'): Promise<string> => {
      const clean = text.trim();
      if (!clean) return '';

      const userMsg: AgentWorkspaceMessage = {
        id: `msg_u_drawer_${Date.now()}`,
        role: 'user',
        content: clean,
        createdAt: Date.now(),
        source,
      };
      const withUser = appendMessageAndSync(user.id, mode, userMsg);
      setMessages(withUser);
      setIsSending(true);

      try {
        const res = await sendSharedAgentWorkspaceChat({
          userId: user.id,
          mode,
          message: clean,
          history: withUser,
        });

        const {
          onboardingAccordions,
          dynamicComponentAccordions,
          recommendedLevel,
          hasInChatContent,
        } = extractAccordionsFromUiActions(res.uiActions);

        const assistantMsg: AgentWorkspaceMessage = {
          id: `msg_a_drawer_${Date.now()}`,
          role: 'assistant',
          content: res.reply || 'Réponse générée.',
          createdAt: Date.now(),
          source,
          ragUsed: Array.isArray(res.toolCallsExecuted) && res.toolCallsExecuted.length > 0,
          redirectScenario: res.redirectScenario || undefined,
          redirectScenarioWorkflow: res.redirectScenarioWorkflow || undefined,
          dynamicScenarioWorkflow: res.dynamicScenarioWorkflow || undefined,
          onboardingAccordions: onboardingAccordions.length > 0 ? onboardingAccordions : undefined,
          dynamicComponentAccordions:
            dynamicComponentAccordions.length > 0 ? dynamicComponentAccordions : undefined,
          uiActionsApplied: res.uiActions,
        };

        const next = appendMessageAndSync(user.id, mode, assistantMsg);
        setMessages(next);

        if (hasInChatContent) {
          const firstEntryId =
            onboardingAccordions[0]?.items[0]?.id || dynamicComponentAccordions[0]?.id || null;
          if (firstEntryId) setActiveDoubleLeafEntryId(firstEntryId);
          setLevel(recommendedLevel || 'double');
        }

        if (Array.isArray(res.uiActions)) {
          for (const act of res.uiActions) {
            if (act.kind === 'navigate_app_page' || act.kind === 'click_page_button') {
              if (act.kind === 'navigate_app_page' && act.chatSlideLevel) {
                setLevel(act.chatSlideLevel);
              }
              executeAgentMcpUiAction(act, { mode, openGlobalDrawerOnNav: true });
            }
          }
        }

        return stripMarkdownForSpeech(res.reply || '');
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : 'Erreur de communication avec l’agent.';
        const next = appendMessageAndSync(user.id, mode, {
          id: `msg_err_drawer_${Date.now()}`,
          role: 'assistant',
          content: `⚠️ ${errMsg}`,
          createdAt: Date.now(),
          source,
        });
        setMessages(next);
        return errMsg;
      } finally {
        setIsSending(false);
      }
    },
    [mode, user.id]
  );

  // Never overlap inside the dedicated Agent Workspace itself (which already hosts AgentChatSlide)
  if (!drawerOpen || isInsideAgentWorkspace) {
    return null;
  }

  const lastAssistantPlainReply = (() => {
    const last = [...messages].reverse().find((m) => m.role === 'assistant');
    return last ? stripMarkdownForSpeech(last.content) : '';
  })();

  const widthClass =
    level === 'retracted'
      ? 'w-11'
      : level === 'double'
        ? 'w-[920px] max-w-[96vw]'
        : 'w-[430px] max-w-[94vw]';

  return (
    <div
      className={`fixed top-3 right-3 bottom-3 z-[75] flex flex-col transition-all duration-200 pointer-events-auto shadow-2xl rounded-2xl ${widthClass}`}
    >
      <AgentChatSlide
        open={level !== 'retracted'}
        onToggleOpen={(openVal) => setLevel(openVal ? 'single' : 'retracted')}
        expansionLevel={level}
        onChangeExpansionLevel={setLevel}
        activeDoubleLeafEntryId={activeDoubleLeafEntryId}
        onSelectDoubleLeafEntry={setActiveDoubleLeafEntryId}
        title={mode === 'partner' ? 'Agent Partner · Slide' : 'Agent Intelligent · Slide'}
        subtitle='Synchronisé sur cette page · MCP actif'
        isDark={isDark}
        userSession={userSession}
        messages={messages}
        allWorkflows={sequentialWorkflows}
        authorizedWorkflows={authorizedWorkflows}
        scenarioBranches={DEFAULT_ONBOARDING_ROUTING_CONFIG.branches}
        apiKeyStatus={agentSettings.apiKeyStatus}
        isDemoAccount={user.accountType === 'demo'}
        isSending={isSending}
        executingWorkflowId={null}
        onSendMessage={async (text) => {
          await handleSendMessage(text, 'chat');
        }}
        onExecuteWorkflow={async () => {
          onNavigateToAgentWorkspace(mode);
        }}
        onOpenInPipeline={() => onNavigateToAgentWorkspace(mode)}
        onNavigateToScenario={(req) => {
          onNavigateToScenario(req);
        }}
        onClearChat={() => {
          const reset = createInitialAgentMessages(mode);
          setMessages(reset);
          syncAgentMessagesAcrossViews(user.id, mode, reset);
        }}
        showVoiceToggle={true}
        voiceOpen={voiceOpen}
        onToggleVoice={() => setVoiceOpen((v) => !v)}
        onCloseDrawer={() => setDrawerOpen(false)}
        containerClassName='w-full h-full'
        drawerSlotVoice={
          voiceOpen ? (
            <div className='shrink-0 p-2 border-b border-[var(--cp-border-subtle)] max-h-[340px] overflow-y-auto bg-[var(--cp-canvas-bg)]/50'>
              <AgentVoiceSlide
                open={true}
                onToggleOpen={setVoiceOpen}
                compact={true}
                agentTitle={mode === 'partner' ? 'Voix Partner' : 'Voix Intelligente'}
                isBusy={isSending}
                lastAgentReply={lastAssistantPlainReply}
                onSubmitVoicePrompt={(promptText) => handleSendMessage(promptText, 'voice')}
                onMcpUiAction={(act) =>
                  applyDrawerUiActions([act], 'Composant généré via discussion vocale Gemini Live.')
                }
              />
            </div>
          ) : undefined
        }
      />
    </div>
  );
};

export default AgentGlobalSlideDrawer;
