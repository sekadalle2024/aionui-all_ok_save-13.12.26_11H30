import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  Columns,
  Columns2,
  GitBranch,
  KeyRound,
  Layers,
  Loader2,
  MessageSquare,
  PanelLeftClose,
  Play,
  Radio,
  RotateCcw,
  Send,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react';
import type { ClientSessionConfig } from '../types/workflow';
import type {
  AgentApiKeyStatus,
  AgentChatExpansionLevel,
  AgentToScenarioNavigationRequest,
  AgentWorkspaceMessage,
  OnboardingScenarioBranchConfig,
  SequentialWorkflowDefinition,
} from '../types/clientWorkflow';
import {
  AgentDoubleLeafStage,
  collectDoubleLeafEntries,
  DynamicComponentAccordionRenderer,
  OnboardingAccordionRenderer,
} from './AgentChatAccordionBlocks';
import ExecutionMarkdownMessage from './ExecutionMarkdownMessage';
import LogoShootingStar from './LogoShootingStar';

export interface AgentChatSlideProps {
  open: boolean;
  onToggleOpen: (open: boolean) => void;
  expansionLevel?: AgentChatExpansionLevel;
  onChangeExpansionLevel?: (level: AgentChatExpansionLevel) => void;
  activeDoubleLeafEntryId?: string | null;
  onSelectDoubleLeafEntry?: (entryId: string | null) => void;
  title: string;
  subtitle: string;
  isDark: boolean;
  userSession?: ClientSessionConfig;
  messages: AgentWorkspaceMessage[];
  allWorkflows: SequentialWorkflowDefinition[];
  authorizedWorkflows: SequentialWorkflowDefinition[];
  scenarioBranches?: OnboardingScenarioBranchConfig[];
  apiKeyStatus?: AgentApiKeyStatus;
  isDemoAccount?: boolean;
  isSending: boolean;
  executingWorkflowId: string | null;
  onSendMessage: (text: string) => Promise<void>;
  onExecuteWorkflow: (workflow: SequentialWorkflowDefinition) => Promise<void>;
  onOpenInPipeline: (workflowId: string) => void;
  onExecuteRequestedNode?: (msg: AgentWorkspaceMessage) => Promise<void>;
  onNavigateToScenario?: (req: AgentToScenarioNavigationRequest) => void;
  onOpenSettings?: () => void;
  onClearChat: () => void;
  showVoiceToggle?: boolean;
  voiceOpen?: boolean;
  onToggleVoice?: () => void;
  onCloseDrawer?: () => void;
  drawerSlotVoice?: React.ReactNode;
  containerClassName?: string;
}

const PROMPT_STARTERS = [
  'Affiche dans le chat en accordéon l’onboarding du menu Démarrer et un exemple interactif',
  'Modélise un concept d’audit avec tableau concret et quiz interactif en 2 battants',
  'Combine un node E-audit pro, une revue manager et un export Office en workflow dynamique',
];

export const AgentChatSlide: React.FC<AgentChatSlideProps> = ({
  open,
  onToggleOpen,
  expansionLevel,
  onChangeExpansionLevel,
  activeDoubleLeafEntryId,
  onSelectDoubleLeafEntry,
  title,
  subtitle,
  isDark,
  userSession,
  messages,
  allWorkflows,
  authorizedWorkflows,
  scenarioBranches = [],
  apiKeyStatus = 'actif',
  isDemoAccount = false,
  isSending,
  executingWorkflowId,
  onSendMessage,
  onExecuteWorkflow,
  onOpenInPipeline,
  onExecuteRequestedNode,
  onNavigateToScenario,
  onOpenSettings,
  onClearChat,
  showVoiceToggle = false,
  voiceOpen = false,
  onToggleVoice,
  onCloseDrawer,
  drawerSlotVoice,
  containerClassName,
}) => {
  const [draft, setDraft] = useState('');
  const [internalDoubleEntryId, setInternalDoubleEntryId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const effectiveLevel: AgentChatExpansionLevel = expansionLevel ?? (open ? 'single' : 'retracted');
  const setLevel = (next: AgentChatExpansionLevel) => {
    if (onChangeExpansionLevel) {
      onChangeExpansionLevel(next);
    } else {
      onToggleOpen(next !== 'retracted');
    }
  };

  const doubleLeafEntries = useMemo(() => collectDoubleLeafEntries(messages), [messages]);
  const selectedEntryId =
    activeDoubleLeafEntryId !== undefined ? activeDoubleLeafEntryId : internalDoubleEntryId;
  const setSelectedEntryId = (id: string) => {
    setInternalDoubleEntryId(id);
    onSelectDoubleLeafEntry?.(id);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, isSending, effectiveLevel]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || isSending) return;
    setDraft('');
    await onSendMessage(clean);
  };

  const handleInspectInDoubleLeaf = (entryId: string) => {
    setSelectedEntryId(entryId);
    setLevel('double');
  };

  if (effectiveLevel === 'retracted') {
    return (
      <aside className='w-11 h-full shrink-0 rounded-2xl border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] flex flex-col items-center justify-between py-2.5 select-none'>
        <div className='flex flex-col items-center gap-2.5'>
          <button
            type='button'
            onClick={() => setLevel('single')}
            title='Déplier avec 1 battant'
            className='w-7 h-7 rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] hover:bg-[var(--cp-sidebar-hover)] flex items-center justify-center text-[var(--cp-text-primary)] cursor-pointer'
          >
            <ChevronLeft className='w-3.5 h-3.5' />
          </button>
          <button
            type='button'
            onClick={() => setLevel('double')}
            title='Déplier avec 2 battants (Chat + Atelier Onboarding)'
            className='w-7 h-7 rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] hover:border-[var(--cp-accent-bg)] flex items-center justify-center text-[var(--cp-accent-bg)] cursor-pointer'
          >
            <Columns2 className='w-3.5 h-3.5' />
          </button>
          <MessageSquare className='w-4 h-4 text-[var(--cp-accent-bg)] mt-1' />
          <span
            className='text-[11px] font-semibold text-[var(--cp-text-secondary)] tracking-wide whitespace-nowrap'
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            Chat Agent
          </span>
          <span className='w-6 h-6 rounded-full bg-[var(--cp-accent-soft-bg)] text-[var(--cp-accent-soft-text)] text-[11px] font-mono font-bold tabular-nums flex items-center justify-center'>
            {messages.length}
          </span>
        </div>
        {onCloseDrawer && (
          <button
            type='button'
            onClick={onCloseDrawer}
            title='Fermer le volet Chat'
            className='w-7 h-7 rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] hover:text-rose-500 flex items-center justify-center text-[var(--cp-text-muted)] cursor-pointer'
          >
            <X className='w-3.5 h-3.5' />
          </button>
        )}
      </aside>
    );
  }

  const isDouble = effectiveLevel === 'double';
  const defaultContainer = isDouble
    ? 'flex-[2_1_740px] min-w-[340px] lg:min-w-[680px]'
    : 'flex-1 min-w-[320px]';

  return (
    <section
      className={`${containerClassName || defaultContainer} rounded-2xl border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] flex flex-col min-h-0 overflow-hidden`}
    >
      {/* Header with 3-level expansion switcher */}
      <div className='shrink-0 px-3.5 py-2.5 border-b border-[var(--cp-border-subtle)] flex items-center justify-between gap-2'>
        <div className='flex items-center gap-2.5 min-w-0'>
          <LogoShootingStar size='sm' />
          <div className='min-w-0'>
            <div className='flex items-center gap-1.5'>
              <span className='text-xs font-semibold text-[var(--cp-text-primary)] truncate'>{title}</span>
              <span
                className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold shrink-0 ${
                  apiKeyStatus === 'actif'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${apiKeyStatus === 'actif' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {apiKeyStatus === 'actif' ? 'API Actif' : 'API Inactif'}
              </span>
            </div>
            <div className='text-[11px] text-[var(--cp-text-muted)] truncate'>{subtitle}</div>
          </div>
        </div>

        <div className='flex items-center gap-1 shrink-0'>
          {/* 3-level segmented control: Rétracter / 1 battant / 2 battants */}
          <div className='inline-flex items-center rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] p-0.5'>
            <button
              type='button'
              onClick={() => setLevel('retracted')}
              title='Niveau 1 : Rétracter le chat'
              className='px-1.5 py-1 rounded-md text-[10px] font-medium text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)] cursor-pointer flex items-center gap-1'
            >
              <PanelLeftClose className='w-3 h-3' />
              <span className='hidden xl:inline'>Rétracter</span>
            </button>
            <button
              type='button'
              onClick={() => setLevel('single')}
              title='Niveau 2 : Déplier avec 1 battant'
              className={`px-1.5 py-1 rounded-md text-[10px] font-medium cursor-pointer flex items-center gap-1 ${
                effectiveLevel === 'single'
                  ? 'cp-accent-btn font-semibold'
                  : 'text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)]'
              }`}
            >
              <Columns className='w-3 h-3' />
              <span className='hidden sm:inline'>1 battant</span>
            </button>
            <button
              type='button'
              onClick={() => setLevel('double')}
              title='Niveau 3 : Déplier avec 2 battants (Conversation + Onboarding & Exemples)'
              className={`px-1.5 py-1 rounded-md text-[10px] font-medium cursor-pointer flex items-center gap-1 ${
                effectiveLevel === 'double'
                  ? 'cp-accent-btn font-semibold'
                  : 'text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)]'
              }`}
            >
              <Columns2 className='w-3 h-3' />
              <span className='hidden sm:inline'>2 battants</span>
              {doubleLeafEntries.length > 0 && (
                <span className='font-mono text-[9.5px] opacity-90'>({doubleLeafEntries.length})</span>
              )}
            </button>
          </div>

          {showVoiceToggle && onToggleVoice && (
            <button
              type='button'
              onClick={onToggleVoice}
              title='Discussion vocale Gemini Live'
              className={`px-2 py-1 rounded-lg border text-[10.5px] font-medium flex items-center gap-1 cursor-pointer ${
                voiceOpen
                  ? 'border-[var(--cp-accent-bg)] cp-accent-btn font-semibold'
                  : 'border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)]'
              }`}
            >
              <Radio className='w-3 h-3' />
              <span className='hidden sm:inline'>Voix</span>
            </button>
          )}

          <button
            type='button'
            onClick={onClearChat}
            title='Réinitialiser la conversation'
            className='p-1.5 rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] hover:bg-[var(--cp-sidebar-hover)] text-[var(--cp-text-secondary)] cursor-pointer'
          >
            <RotateCcw className='w-3.5 h-3.5' />
          </button>

          {onCloseDrawer && (
            <button
              type='button'
              onClick={onCloseDrawer}
              title='Fermer le tiroir'
              className='p-1.5 rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] hover:text-rose-500 text-[var(--cp-text-secondary)] cursor-pointer'
            >
              <X className='w-3.5 h-3.5' />
            </button>
          )}
        </div>
      </div>

      {/* API Inactive Warning Banner */}
      {apiKeyStatus === 'inactif' && (
        <div className='shrink-0 px-3.5 py-2 border-b border-amber-500/30 bg-amber-500/10 flex items-center justify-between gap-2 text-[11px] text-amber-800 dark:text-amber-200'>
          <div className='flex items-center gap-1.5 min-w-0'>
            <KeyRound className='w-3.5 h-3.5 shrink-0' />
            <span className='truncate'>Statut API de cet agent réglé sur Inactif.</span>
          </div>
          {onOpenSettings && (
            <button
              type='button'
              onClick={onOpenSettings}
              className='underline font-semibold cursor-pointer shrink-0'
            >
              Activer dans Paramètres
            </button>
          )}
        </div>
      )}

      {/* Main Content Area: 1 battant OR 2 battants split */}
      <div className={`flex-1 min-h-0 flex ${isDouble ? 'flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-[var(--cp-border-subtle)]' : 'flex-col'}`}>
        {/* BATTANT 1 : Conversation & Voix */}
        <div className={`flex flex-col min-h-0 min-w-0 ${isDouble ? 'lg:w-[46%] xl:w-[44%]' : 'flex-1'}`}>
          {drawerSlotVoice}

          {/* Quick Workflow Launch Bar */}
          {authorizedWorkflows.length > 0 && (
            <div className='shrink-0 px-3.5 py-2 border-b border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)]/45 flex items-center gap-1.5 overflow-x-auto'>
              <span className='text-[10.5px] font-medium text-[var(--cp-text-muted)] whitespace-nowrap shrink-0'>
                Lancement rapide :
              </span>
              {authorizedWorkflows.slice(0, 4).map((wf) => {
                const running = executingWorkflowId === wf.id;
                return (
                  <button
                    key={wf.id}
                    type='button'
                    disabled={isDemoAccount || Boolean(executingWorkflowId)}
                    title={isDemoAccount ? 'Les comptes Démo ne peuvent pas activer cette action' : `Exécuter ${wf.nom}`}
                    onClick={() => void onExecuteWorkflow(wf)}
                    className='inline-flex items-center gap-1 rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] hover:border-[var(--cp-accent-bg)] hover:bg-[var(--cp-sidebar-hover)] px-2.5 py-1 text-[11px] font-medium text-[var(--cp-text-primary)] whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                  >
                    {running ? (
                      <Loader2 className='w-3 h-3 animate-spin text-[var(--cp-accent-bg)]' />
                    ) : (
                      <Play className='w-3 h-3 text-[var(--cp-accent-bg)]' />
                    )}
                    <span className='max-w-[140px] truncate'>{wf.nom}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Message Stream */}
          <div ref={scrollRef} className='flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3 bg-[var(--cp-canvas-bg)]/30'>
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const linkedWf = msg.linkedWorkflowId
                ? allWorkflows.find((w) => w.id === msg.linkedWorkflowId) ||
                  authorizedWorkflows.find((w) => w.id === msg.linkedWorkflowId)
                : undefined;

              const checkedDynamicItems = msg.dynamicScenarioWorkflow
                ? [...msg.dynamicScenarioWorkflow.items]
                    .filter((it) => it.checked)
                    .sort((a, b) => a.order - b.order)
                : [];

              return (
                <div key={msg.id} className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser && <LogoShootingStar size='sm' className='mt-0.5 shrink-0' />}
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      isUser
                        ? 'rounded-tr-sm cp-accent-btn'
                        : 'rounded-tl-sm border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] text-[var(--cp-text-primary)]'
                    }`}
                  >
                    {msg.source === 'voice' && (
                      <div className={`text-[10px] mb-1 font-medium ${isUser ? 'opacity-80' : 'text-[var(--cp-text-muted)]'}`}>
                        Transcription vocale
                      </div>
                    )}

                    {isUser ? (
                      <div className='whitespace-pre-wrap'>{msg.content}</div>
                    ) : (
                      <ExecutionMarkdownMessage content={msg.content} isDark={isDark} messageId={msg.id} userSession={userSession} />
                    )}

                    {/* Onboarding Accordion Blocks in Chat */}
                    {!isUser && msg.onboardingAccordions && msg.onboardingAccordions.length > 0 && (
                      <OnboardingAccordionRenderer
                        groups={msg.onboardingAccordions}
                        isDark={isDark}
                        onInspectInSecondLeaf={handleInspectInDoubleLeaf}
                        onSendPrompt={(p) => void onSendMessage(p)}
                      />
                    )}

                    {/* Dynamic Pedagogical Components / Examples in Accordion */}
                    {!isUser && msg.dynamicComponentAccordions && msg.dynamicComponentAccordions.length > 0 && (
                      <DynamicComponentAccordionRenderer
                        blocks={msg.dynamicComponentAccordions}
                        onInspectInSecondLeaf={handleInspectInDoubleLeaf}
                        onSendPrompt={(p) => void onSendMessage(p)}
                      />
                    )}

                    {linkedWf && !isUser && (
                      <div className='mt-2.5 pt-2 border-t border-[var(--cp-border-subtle)] flex flex-wrap items-center justify-between gap-2'>
                        <div className='flex items-center gap-1.5 min-w-0'>
                          {msg.isDynamicWorkflow ? (
                            <Sparkles className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />
                          ) : (
                            <Workflow className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />
                          )}
                          <span className='text-[10.5px] font-medium text-[var(--cp-text-secondary)] truncate'>
                            {msg.isDynamicWorkflow
                              ? `Workflow dynamique (${msg.dynamicStepsCount || linkedWf.nodes.length} nodes)`
                              : linkedWf.nom}
                          </span>
                        </div>

                        <div className='flex items-center gap-1.5 shrink-0'>
                          <button
                            type='button'
                            onClick={() => onOpenInPipeline(linkedWf.id)}
                            className='inline-flex items-center gap-1 rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] hover:bg-[var(--cp-sidebar-hover)] px-2 py-1 text-[10.5px] font-medium text-[var(--cp-text-primary)] cursor-pointer'
                          >
                            <span>Pipeline</span>
                          </button>

                          <button
                            type='button'
                            disabled={isDemoAccount || Boolean(executingWorkflowId)}
                            title={isDemoAccount ? 'Les comptes Démo ne peuvent pas activer cette action' : 'Exécuter Workflow'}
                            onClick={() => void onExecuteWorkflow(linkedWf)}
                            className='inline-flex items-center gap-1 rounded-lg cp-accent-btn px-2.5 py-1 text-[10.5px] font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed'
                          >
                            <Play className='w-3 h-3' />
                            <span>Exécuter</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {!linkedWf && msg.requestedNodeId && msg.requestedNodeLabel && !isUser && onExecuteRequestedNode && (
                      <div className='mt-2.5 pt-2 border-t border-[var(--cp-border-subtle)] flex items-center justify-between gap-2'>
                        <span className='text-[10.5px] text-[var(--cp-text-secondary)] truncate'>
                          {msg.requestedNodeLabel}
                          {msg.requestedLogiciel ? ` · ${msg.requestedLogiciel}` : ''}
                        </span>
                        <button
                          type='button'
                          disabled={isDemoAccount || Boolean(executingWorkflowId)}
                          title={isDemoAccount ? 'Les comptes Démo ne peuvent pas activer cette action' : 'Exécuter'}
                          onClick={() => void onExecuteRequestedNode(msg)}
                          className='inline-flex items-center gap-1 rounded-lg cp-accent-btn px-2.5 py-1 text-[10.5px] font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0'
                        >
                          <Play className='w-3 h-3' />
                          <span>Exécuter</span>
                        </button>
                      </div>
                    )}

                    {!isUser && msg.redirectScenario && onNavigateToScenario && (
                      <div className='mt-2.5 pt-2 border-t border-[var(--cp-border-subtle)] flex flex-wrap items-center justify-between gap-2'>
                        <div className='flex items-center gap-1.5 min-w-0 flex-1'>
                          <GitBranch className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />
                          <div className='min-w-0'>
                            <div className='text-[11px] font-semibold text-[var(--cp-text-primary)] truncate'>
                              {msg.redirectScenario.label}
                            </div>
                            {msg.redirectScenario.reason && (
                              <div className='text-[10px] text-[var(--cp-text-muted)] truncate'>
                                {msg.redirectScenario.reason}
                              </div>
                            )}
                          </div>
                        </div>
                        <button
                          type='button'
                          onClick={() =>
                            onNavigateToScenario({
                              scenarioId: msg.redirectScenario!.scenarioId,
                              subScenarioId: msg.redirectScenario!.subScenarioId ?? null,
                            })
                          }
                          className='inline-flex items-center gap-1 rounded-lg cp-accent-btn px-2.5 py-1 text-[10.5px] font-semibold cursor-pointer shrink-0'
                        >
                          <span>Ouvrir le Scénario</span>
                          <ArrowUpRight className='w-3 h-3' />
                        </button>
                      </div>
                    )}

                    {!isUser && msg.redirectScenarioWorkflow && onNavigateToScenario && (
                      <div className='mt-2.5 pt-2 border-t border-[var(--cp-border-subtle)] flex flex-wrap items-center justify-between gap-2'>
                        <div className='flex items-center gap-1.5 min-w-0 flex-1'>
                          <Layers className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />
                          <div className='min-w-0'>
                            <div className='text-[11px] font-semibold text-[var(--cp-text-primary)] truncate'>
                              {msg.redirectScenarioWorkflow.title}
                            </div>
                            {msg.redirectScenarioWorkflow.reason && (
                              <div className='text-[10px] text-[var(--cp-text-muted)] truncate'>
                                {msg.redirectScenarioWorkflow.reason}
                              </div>
                            )}
                          </div>
                        </div>
                        <button
                          type='button'
                          onClick={() =>
                            onNavigateToScenario({
                              scenarioWorkflowId: msg.redirectScenarioWorkflow!.scenarioWorkflowId,
                            })
                          }
                          className='inline-flex items-center gap-1 rounded-lg cp-accent-btn px-2.5 py-1 text-[10.5px] font-semibold cursor-pointer shrink-0'
                        >
                          <span>Ouvrir le Workflow scénario</span>
                          <ArrowUpRight className='w-3 h-3' />
                        </button>
                      </div>
                    )}

                    {!isUser && msg.dynamicScenarioWorkflow && onNavigateToScenario && (
                      <div className='mt-2.5 rounded-xl border border-[var(--cp-accent-bg)]/45 bg-[var(--cp-accent-soft-bg)]/25 p-2.5 space-y-2'>
                        <div className='flex items-start justify-between gap-2'>
                          <div className='min-w-0'>
                            <div className='flex items-center gap-1.5'>
                              <Sparkles className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />
                              <span className='text-[11px] font-semibold text-[var(--cp-text-primary)] truncate'>
                                {msg.dynamicScenarioWorkflow.title}
                              </span>
                            </div>
                            <div className='text-[10px] text-[var(--cp-text-muted)] mt-0.5'>
                              Workflow scénario dynamique · {checkedDynamicItems.length} étape(s) cochée(s)
                            </div>
                          </div>
                          <button
                            type='button'
                            onClick={() =>
                              onNavigateToScenario({
                                dynamicScenarioWorkflow: msg.dynamicScenarioWorkflow!,
                              })
                            }
                            className='inline-flex items-center gap-1 rounded-lg cp-accent-btn px-2.5 py-1 text-[10.5px] font-semibold cursor-pointer shrink-0'
                          >
                            <span>Lancer ce Workflow dynamique</span>
                            <ArrowUpRight className='w-3 h-3' />
                          </button>
                        </div>

                        {checkedDynamicItems.length > 0 && (
                          <div className='flex flex-wrap gap-1'>
                            {checkedDynamicItems.map((it, idx) => {
                              const br = scenarioBranches.find((b) => b.id === it.scenarioId);
                              return (
                                <span
                                  key={`${it.scenarioId}-${idx}`}
                                  className='inline-flex items-center gap-1 rounded-md border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] px-2 py-0.5 text-[10px] text-[var(--cp-text-primary)]'
                                >
                                  <span className='font-mono font-semibold text-[var(--cp-accent-bg)]'>
                                    {idx + 1}.
                                  </span>
                                  <span>{br?.optionLabel || br?.code || it.scenarioId}</span>
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className='flex items-center gap-2.5'>
                <LogoShootingStar size='sm' />
                <div className='rounded-2xl rounded-tl-sm border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] px-3.5 py-2.5 text-xs text-[var(--cp-text-muted)] inline-flex items-center gap-2'>
                  <Loader2 className='w-3.5 h-3.5 animate-spin text-[var(--cp-accent-bg)]' />
                  <span>L’agent prépare la réponse et les outils MCP…</span>
                </div>
              </div>
            )}
          </div>

          {/* Suggestion Prompts + Composer */}
          <div className='shrink-0 border-t border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] p-3 space-y-2'>
            {messages.length <= 2 && (
              <div className='flex flex-wrap gap-1.5'>
                {PROMPT_STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type='button'
                    disabled={isSending}
                    onClick={() => void onSendMessage(starter)}
                    className='text-left rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] hover:border-[var(--cp-accent-bg)] px-2.5 py-1 text-[10.5px] text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)] cursor-pointer truncate max-w-full'
                  >
                    <Sparkles className='w-3 h-3 inline mr-1 text-[var(--cp-accent-bg)]' />
                    {starter}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)}>
              <div className='flex items-center gap-2 rounded-xl border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] px-3 py-1.5 focus-within:border-[var(--cp-accent-bg)]'>
                <input
                  type='text'
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder='Naviguer, cliquer un bouton, afficher un onboarding ou modéliser un exemple…'
                  className='flex-1 min-w-0 bg-transparent text-xs text-[var(--cp-text-primary)] placeholder:text-[var(--cp-text-muted)] focus:outline-none py-1'
                />
                <button
                  type='submit'
                  disabled={!draft.trim() || isSending}
                  className='inline-flex items-center gap-1 rounded-lg cp-accent-btn px-3 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer shrink-0'
                >
                  <Send className='w-3.5 h-3.5' />
                  <span>Envoyer</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* BATTANT 2 : Scène Onboarding & Exemples Interactifs (visible uniquement en niveau 'double') */}
        {isDouble && (
          <div className='flex-1 flex flex-col min-h-0 min-w-0'>
            <AgentDoubleLeafStage
              entries={doubleLeafEntries}
              activeEntryId={selectedEntryId}
              onSelectEntry={setSelectedEntryId}
              isDark={isDark}
              isSending={isSending}
              onSendPrompt={onSendMessage}
            />
          </div>
        )}
      </div>
    </section>
  );
};

export default AgentChatSlide;
