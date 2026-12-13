import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Columns2,
  Copy,
  ExternalLink,
  GitBranch,
  HelpCircle,
  Layers,
  Maximize2,
  Play,
  RotateCcw,
  Sparkles,
  Table2,
  Terminal,
  XCircle,
} from 'lucide-react';
import OnboardingManualWorkspace from '../onboarding/OnboardingManualWorkspace';
import type {
  AgentChatOnboardingAccordionGroup,
  AgentChatOnboardingAccordionItem,
  AgentDynamicComponentBlock,
  AgentOnboardingTargetId,
  AgentWorkspaceMessage,
  OnboardingManualSectionId,
} from '../types/clientWorkflow';
import { executeAgentMcpUiAction } from '../utils/agentMcpDispatcher';

export type DoubleLeafInspectionEntry =
  | {
      kind: 'onboarding';
      id: string;
      groupTitle: string;
      item: AgentChatOnboardingAccordionItem;
    }
  | {
      kind: 'dynamic';
      id: string;
      groupTitle: string;
      block: AgentDynamicComponentBlock;
    };

export function collectDoubleLeafEntries(messages: AgentWorkspaceMessage[]): DoubleLeafInspectionEntry[] {
  const entries: DoubleLeafInspectionEntry[] = [];
  for (const msg of messages) {
    if (msg.role !== 'assistant') continue;
    if (Array.isArray(msg.onboardingAccordions)) {
      for (const grp of msg.onboardingAccordions) {
        for (const item of grp.items) {
          entries.push({
            kind: 'onboarding',
            id: item.id,
            groupTitle: grp.accordionTitle,
            item,
          });
        }
      }
    }
    if (Array.isArray(msg.dynamicComponentAccordions)) {
      for (const blk of msg.dynamicComponentAccordions) {
        entries.push({
          kind: 'dynamic',
          id: blk.id,
          groupTitle: blk.accordionTitle || 'Composant dynamique',
          block: blk,
        });
      }
    }
  }
  return entries;
}

function mapTargetIdToManualSection(targetId: AgentOnboardingTargetId): OnboardingManualSectionId | null {
  switch (targetId) {
    case 'qcm_practice':
      return 'qcm_evaluation';
    case 'faq_explorer':
      return 'manuel_faq';
    case 'case_study_runner':
      return 'etudes_de_cas';
    case 'demarrer_preview':
    case 'command_syntax_guide':
      return null;
    default:
      return targetId;
  }
}

const DemarrerPreviewCard: React.FC<{ highlightTopic?: string; onSendPrompt?: (prompt: string) => void }> = ({
  highlightTopic,
  onSendPrompt,
}) => {
  const softwares = [
    {
      name: 'E-audit pro',
      path: 'E-audit pro → Phase Réalisation → Programme de travail → Avancé',
      sample: '[Command] = Programme de travail | [Processus] = Achats & Fournisseurs | [Modele] = Contrôle, Risque, Procédure | [Nb de lignes] = 10',
    },
    {
      name: 'E-revision',
      path: 'E-revision → Cycles Trésorerie & Banques → Rapprochement bancaire → Mode Document',
      sample: '[Command] = Feuille de test Trésorerie | [Mode] = Mode Document | [Echantillon] = 25 opérations',
    },
    {
      name: 'E-cartographie',
      path: 'E-cartographie → Matrice des risques → Identification & Cotation → Normal',
      sample: '[Command] = Cartographie des risques | [Processus] = Ventes & Recouvrement | [Directive] = Inclure cotation brute et résiduelle',
    },
  ];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = softwares[selectedIdx];

  return (
    <div className='rounded-xl border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] p-3 space-y-2.5 text-xs'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div>
          <div className='font-semibold text-[var(--cp-text-primary)]'>
            Aperçu interactif · Menu Démarrer E-Audit
          </div>
          {highlightTopic && (
            <div className='text-[11px] text-[var(--cp-text-muted)]'>Focus : {highlightTopic}</div>
          )}
        </div>
        <button
          type='button'
          onClick={() =>
            executeAgentMcpUiAction({
              kind: 'click_page_button',
              buttonId: 'btn_demarrer',
              reason: 'Ouvrir le menu Démarrer réel dans le chat principal',
            })
          }
          className='inline-flex items-center gap-1 rounded-lg cp-accent-btn px-2.5 py-1 text-[11px] font-semibold cursor-pointer'
        >
          <Play className='w-3 h-3' />
          <span>Ouvrir le vrai bouton Démarrer</span>
        </button>
      </div>

      <div className='flex flex-wrap gap-1.5'>
        {softwares.map((sw, idx) => (
          <button
            key={sw.name}
            type='button'
            onClick={() => setSelectedIdx(idx)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium border cursor-pointer transition-colors ${
              idx === selectedIdx
                ? 'border-[var(--cp-accent-bg)] bg-[var(--cp-accent-soft-bg)] text-[var(--cp-text-primary)] font-semibold'
                : 'border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)]'
            }`}
          >
            {sw.name}
          </button>
        ))}
      </div>

      <div className='rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] p-2.5 space-y-1.5'>
        <div className='text-[11px] font-medium text-[var(--cp-text-secondary)]'>
          Chemin type : <span className='text-[var(--cp-text-primary)] font-semibold'>{current.path}</span>
        </div>
        <pre className='overflow-x-auto rounded-md bg-[var(--cp-canvas-bg)] p-2 text-[11px] font-mono text-[var(--cp-text-primary)] whitespace-pre-wrap'>
          {current.sample}
        </pre>
        {onSendPrompt && (
          <div className='flex justify-end'>
            <button
              type='button'
              onClick={() =>
                onSendPrompt(`Explique chaque variable de cette commande ${current.name} : ${current.sample}`)
              }
              className='inline-flex items-center gap-1 rounded-md border border-[var(--cp-border-subtle)] hover:border-[var(--cp-accent-bg)] px-2 py-1 text-[10.5px] font-medium text-[var(--cp-text-primary)] cursor-pointer'
            >
              <Sparkles className='w-3 h-3 text-[var(--cp-accent-bg)]' />
              <span>Expliquer cette commande</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const CommandSyntaxGuideCard: React.FC<{ highlightTopic?: string; onSendPrompt?: (prompt: string) => void }> = ({
  highlightTopic,
  onSendPrompt,
}) => {
  const vars = [
    { key: '[Command]', desc: "Nom exact de l'étape de mission ou du test ciblé." },
    { key: '[Processus]', desc: 'Cycle ou domaine audité (ex : Achats, Trésorerie, Ventes, Paie).' },
    { key: '[Mode]', desc: 'Niveau de sortie (Normal, Avancé, Mode Document, Demo, Guide des commandes).' },
    { key: '[Modele]', desc: 'Liste exacte des colonnes souhaitées dans le tableau généré.' },
    { key: '[Directive]', desc: 'Consigne métier complémentaire (normes CRIPP, SYSCOHADA, seuils).' },
    { key: '[Nb de lignes]', desc: 'Volume de contrôles, risques ou constats attendus (ex : 10 ou 15).' },
  ];

  return (
    <div className='rounded-xl border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] p-3 space-y-2 text-xs'>
      <div className='font-semibold text-[var(--cp-text-primary)]'>
        Anatomie d&apos;une [Commande] E-Audit {highlightTopic ? `· ${highlightTopic}` : ''}
      </div>
      <div className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
        {vars.map((v) => (
          <div
            key={v.key}
            className='rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] p-2 space-y-0.5'
          >
            <div className='font-mono text-[11px] font-semibold text-[var(--cp-accent-bg)]'>{v.key}</div>
            <div className='text-[11px] text-[var(--cp-text-secondary)] leading-snug'>{v.desc}</div>
          </div>
        ))}
      </div>
      {onSendPrompt && (
        <button
          type='button'
          onClick={() =>
            onSendPrompt('Modélise un exemple complet de commande [Modele] et [Directive] pour auditer une caisse en UEMOA.')
          }
          className='inline-flex items-center gap-1 rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] hover:border-[var(--cp-accent-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--cp-text-primary)] cursor-pointer'
        >
          <Sparkles className='w-3 h-3 text-[var(--cp-accent-bg)]' />
          <span>Générer un exemple guidé sur la caisse</span>
        </button>
      )}
    </div>
  );
};

export const OnboardingItemBody: React.FC<{
  item: AgentChatOnboardingAccordionItem;
  isDark: boolean;
  isTall?: boolean;
  onSendPrompt?: (prompt: string) => void;
}> = ({ item, isDark, isTall = false, onSendPrompt }) => {
  const mappedSection = mapTargetIdToManualSection(item.targetId);

  if (item.targetId === 'demarrer_preview') {
    return <DemarrerPreviewCard highlightTopic={item.highlightTopic} onSendPrompt={onSendPrompt} />;
  }

  if (item.targetId === 'command_syntax_guide') {
    return <CommandSyntaxGuideCard highlightTopic={item.highlightTopic} onSendPrompt={onSendPrompt} />;
  }

  if (mappedSection) {
    return (
      <div className='space-y-2'>
        <div className='flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--cp-text-muted)]'>
          <span>
            Section onboarding embarquée :{' '}
            <strong className='text-[var(--cp-text-primary)]'>{item.title}</strong>
          </span>
          <button
            type='button'
            onClick={() =>
              executeAgentMcpUiAction({
                kind: 'navigate_app_page',
                pageId: 'onboarding_section',
                onboardingSectionId: mappedSection,
                chatSlideLevel: 'single',
                reason: `Ouverture pleine page de "${item.title}"`,
              })
            }
            className='inline-flex items-center gap-1 rounded-md border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] hover:border-[var(--cp-accent-bg)] px-2 py-1 text-[10.5px] font-medium text-[var(--cp-text-primary)] cursor-pointer'
          >
            <ExternalLink className='w-3 h-3 text-[var(--cp-accent-bg)]' />
            <span>Ouvrir en pleine page</span>
          </button>
        </div>
        <div className={isTall ? 'min-h-[460px]' : 'max-h-[500px] overflow-hidden rounded-xl'}>
          <OnboardingManualWorkspace
            sectionId={mappedSection}
            onBackToScenarios={() =>
              executeAgentMcpUiAction({
                kind: 'navigate_app_page',
                pageId: 'workflow_builder',
                builderTab: 'besoins',
                chatSlideLevel: 'single',
              })
            }
            initialPolarity={isDark ? 'dark' : 'light'}
            compactEmbedded={true}
            compactHeaderLabel='Scénarios'
          />
        </div>
      </div>
    );
  }

  return null;
};

const DynamicQuizRenderer: React.FC<{ payload: Record<string, unknown> }> = ({ payload }) => {
  const question = String(payload.question || 'Question pratique');
  const options = Array.isArray(payload.options)
    ? payload.options.map((o) => String(o))
    : ['Option A', 'Option B'];
  const correctIndex =
    typeof payload.correctIndex === 'number' && Number.isFinite(payload.correctIndex)
      ? payload.correctIndex
      : 0;
  const explanation = String(
    payload.explanation || 'Vérifiez toujours les preuves tangibles et la séparation des tâches.'
  );
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className='space-y-2.5 text-xs'>
      <div className='flex items-start gap-2 font-semibold text-[var(--cp-text-primary)]'>
        <HelpCircle className='w-4 h-4 text-[var(--cp-accent-bg)] shrink-0 mt-0.5' />
        <span>{question}</span>
      </div>
      <div className='space-y-1.5'>
        {options.map((opt, idx) => {
          const isPicked = selected === idx;
          const isCorrect = idx === correctIndex;
          let style =
            'border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] text-[var(--cp-text-primary)] hover:border-[var(--cp-accent-bg)]';
          if (selected !== null) {
            if (isCorrect) {
              style = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold';
            } else if (isPicked) {
              style = 'border-rose-500/60 bg-rose-500/10 text-rose-700 dark:text-rose-300';
            }
          }
          return (
            <button
              key={`${opt}-${idx}`}
              type='button'
              onClick={() => setSelected(idx)}
              className={`w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-[11.5px] transition-colors cursor-pointer ${style}`}
            >
              <span>
                <span className='font-mono font-semibold mr-2'>{String.fromCharCode(65 + idx)}.</span>
                {opt}
              </span>
              {selected !== null && isCorrect && <CheckCircle2 className='w-3.5 h-3.5 text-emerald-500 shrink-0' />}
              {selected !== null && isPicked && !isCorrect && <XCircle className='w-3.5 h-3.5 text-rose-500 shrink-0' />}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <div className='rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] p-2.5 flex items-start justify-between gap-2'>
          <div className='text-[11px] text-[var(--cp-text-secondary)] leading-relaxed'>
            <strong className='text-[var(--cp-text-primary)]'>
              {selected === correctIndex ? 'Bonne réponse : ' : 'À retenir : '}
            </strong>
            {explanation}
          </div>
          <button
            type='button'
            onClick={() => setSelected(null)}
            title='Réessayer'
            className='p-1 rounded border border-[var(--cp-border-subtle)] text-[var(--cp-text-muted)] hover:text-[var(--cp-text-primary)] cursor-pointer shrink-0'
          >
            <RotateCcw className='w-3 h-3' />
          </button>
        </div>
      )}
    </div>
  );
};

const CommandPlaygroundRenderer: React.FC<{
  payload: Record<string, unknown>;
  onSendPrompt?: (prompt: string) => void;
}> = ({ payload, onSendPrompt }) => {
  const baseCommand = String(payload.command || '[Command] = Programme de travail | [Processus] = Achats');
  const rawVars = Array.isArray(payload.variables) ? payload.variables : [];
  const parsedVars = rawVars.map((v, idx) => {
    const rec = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
    return {
      name: String(rec.name || `[Var${idx + 1}]`),
      value: String(rec.value || ''),
      hint: String(rec.hint || ''),
    };
  });

  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const v of parsedVars) init[v.name] = v.value;
    return init;
  });
  const [copied, setCopied] = useState(false);

  const assembled = useMemo(() => {
    if (parsedVars.length === 0) return baseCommand;
    const varSegments = parsedVars
      .filter((v) => (values[v.name] ?? '').trim().length > 0)
      .map((v) => `${v.name} = ${values[v.name]}`);
    return varSegments.length > 0 ? `${baseCommand}\n${varSegments.join(' | ')}` : baseCommand;
  }, [baseCommand, parsedVars, values]);

  return (
    <div className='space-y-2.5 text-xs'>
      {parsedVars.length > 0 && (
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
          {parsedVars.map((v) => (
            <label key={v.name} className='block space-y-1'>
              <span className='block font-mono text-[10.5px] font-semibold text-[var(--cp-accent-bg)]'>
                {v.name}
              </span>
              <input
                type='text'
                value={values[v.name] ?? ''}
                onChange={(e) => setValues((prev) => ({ ...prev, [v.name]: e.target.value }))}
                placeholder={v.hint || v.name}
                className='w-full rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] px-2.5 py-1.5 text-[11px] text-[var(--cp-text-primary)] focus:border-[var(--cp-accent-bg)] focus:outline-none'
              />
            </label>
          ))}
        </div>
      )}

      <div className='rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] p-2.5 space-y-2'>
        <pre className='overflow-x-auto font-mono text-[11px] text-[var(--cp-text-primary)] whitespace-pre-wrap'>
          {assembled}
        </pre>
        <div className='flex flex-wrap items-center justify-end gap-1.5'>
          <button
            type='button'
            onClick={() => {
              void navigator.clipboard?.writeText(assembled);
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            }}
            className='inline-flex items-center gap-1 rounded-md border border-[var(--cp-border-subtle)] px-2 py-1 text-[10.5px] font-medium text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)] cursor-pointer'
          >
            {copied ? <Check className='w-3 h-3 text-emerald-500' /> : <Copy className='w-3 h-3' />}
            <span>{copied ? 'Copié' : 'Copier'}</span>
          </button>
          {onSendPrompt && (
            <button
              type='button'
              onClick={() => onSendPrompt(`Analyse et commente cette commande personnalisée :\n${assembled}`)}
              className='inline-flex items-center gap-1 rounded-md cp-accent-btn px-2.5 py-1 text-[10.5px] font-semibold cursor-pointer'
            >
              <Play className='w-3 h-3' />
              <span>Tester avec l&apos;agent</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const DynamicBlockBody: React.FC<{
  block: AgentDynamicComponentBlock;
  onSendPrompt?: (prompt: string) => void;
}> = ({ block, onSendPrompt }) => {
  const payload = block.payload || {};
  const [copiedTable, setCopiedTable] = useState(false);

  if (block.componentType === 'interactive_quiz') {
    return <DynamicQuizRenderer payload={payload} />;
  }

  if (block.componentType === 'command_playground') {
    return <CommandPlaygroundRenderer payload={payload} onSendPrompt={onSendPrompt} />;
  }

  if (block.componentType === 'audit_table_example' || block.componentType === 'comparison_matrix') {
    const rawCols = Array.isArray(payload.columns)
      ? payload.columns
      : Array.isArray(payload.headers)
        ? payload.headers
        : ['Élément', 'Description', 'Exemple'];
    const cols = rawCols.map((c) => String(c));
    const rawRows = Array.isArray(payload.rows) ? payload.rows : [];
    const rows = rawRows.map((r) => (Array.isArray(r) ? r.map((cell) => String(cell ?? '')) : [String(r ?? '')]));
    const caption = typeof payload.caption === 'string' ? payload.caption : '';

    const toMarkdown = () => {
      const header = `| ${cols.join(' | ')} |`;
      const sep = `| ${cols.map(() => '---').join(' | ')} |`;
      const body = rows.map((r) => `| ${cols.map((_, idx) => r[idx] || '').join(' | ')} |`).join('\n');
      return `${header}\n${sep}\n${body}`;
    };

    return (
      <div className='space-y-2 text-xs'>
        <div className='flex items-center justify-between gap-2'>
          {caption ? (
            <span className='text-[11px] font-medium text-[var(--cp-text-secondary)]'>{caption}</span>
          ) : (
            <span className='text-[11px] text-[var(--cp-text-muted)]'>Tableau modélisé ({rows.length} ligne(s))</span>
          )}
          <button
            type='button'
            onClick={() => {
              void navigator.clipboard?.writeText(toMarkdown());
              setCopiedTable(true);
              setTimeout(() => setCopiedTable(false), 1600);
            }}
            className='inline-flex items-center gap-1 rounded-md border border-[var(--cp-border-subtle)] px-2 py-0.5 text-[10.5px] text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)] cursor-pointer'
          >
            {copiedTable ? <Check className='w-3 h-3 text-emerald-500' /> : <Copy className='w-3 h-3' />}
            <span>{copiedTable ? 'Copié MD' : 'Copier tableau'}</span>
          </button>
        </div>
        <div className='overflow-x-auto rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)]'>
          <table className='min-w-full border-collapse text-left text-[11px]'>
            <thead>
              <tr className='border-b border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)]'>
                {cols.map((col, idx) => (
                  <th key={`${col}-${idx}`} className='px-2.5 py-2 font-semibold text-[var(--cp-text-primary)] whitespace-nowrap'>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className='border-b last:border-b-0 border-[var(--cp-border-subtle)]/70'>
                  {cols.map((_, cIdx) => (
                    <td key={cIdx} className='px-2.5 py-1.5 text-[var(--cp-text-secondary)] align-top'>
                      {row[cIdx] || '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (block.componentType === 'step_pipeline') {
    const rawSteps = Array.isArray(payload.steps) ? payload.steps : [];
    const steps = rawSteps.map((s, idx) => {
      const rec = s && typeof s === 'object' ? (s as Record<string, unknown>) : {};
      return {
        step: String(rec.step || String(idx + 1).padStart(2, '0')),
        title: String(rec.title || `Étape ${idx + 1}`),
        actor: rec.actor ? String(rec.actor) : undefined,
        control: rec.control ? String(rec.control) : undefined,
        output: rec.output ? String(rec.output) : undefined,
      };
    });

    return (
      <div className='space-y-2 text-xs'>
        {steps.map((st, idx) => (
          <div key={`${st.step}-${idx}`} className='flex items-stretch gap-2'>
            <div className='flex flex-col items-center'>
              <div className='w-6 h-6 rounded-full bg-[var(--cp-accent-bg)] text-white text-[10.5px] font-mono font-bold flex items-center justify-center shrink-0'>
                {st.step}
              </div>
              {idx < steps.length - 1 && <div className='w-px flex-1 bg-[var(--cp-border-subtle)] my-1' />}
            </div>
            <div className='flex-1 rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] p-2.5 space-y-1 mb-1'>
              <div className='font-semibold text-[var(--cp-text-primary)]'>{st.title}</div>
              {st.actor && (
                <div className='text-[11px] text-[var(--cp-text-muted)]'>
                  Acteur : <span className='text-[var(--cp-text-secondary)]'>{st.actor}</span>
                </div>
              )}
              {st.control && (
                <div className='text-[11px] text-[var(--cp-text-secondary)]'>
                  Point de contrôle : {st.control}
                </div>
              )}
              {st.output && (
                <div className='text-[11px] text-[var(--cp-accent-bg)] font-medium flex items-center gap-1'>
                  <ArrowRight className='w-3 h-3 shrink-0' />
                  <span>{st.output}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Default: concept_cards
  const rawCards = Array.isArray(payload.cards) ? payload.cards : [];
  const cards = rawCards.map((c, idx) => {
    const rec = c && typeof c === 'object' ? (c as Record<string, unknown>) : {};
    return {
      title: String(rec.title || `Concept ${idx + 1}`),
      badge: rec.badge ? String(rec.badge) : undefined,
      description: String(rec.description || ''),
      example: rec.example ? String(rec.example) : undefined,
    };
  });

  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs'>
      {cards.map((card, idx) => (
        <div
          key={`${card.title}-${idx}`}
          className='rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] p-2.5 space-y-1'
        >
          <div className='flex items-center justify-between gap-2'>
            <span className='font-semibold text-[var(--cp-text-primary)]'>{card.title}</span>
            {card.badge && (
              <span className='font-mono text-[10px] font-semibold text-[var(--cp-accent-bg)] shrink-0'>
                {card.badge}
              </span>
            )}
          </div>
          {card.description && (
            <p className='text-[11px] text-[var(--cp-text-secondary)] leading-snug'>{card.description}</p>
          )}
          {card.example && (
            <div className='rounded-md bg-[var(--cp-canvas-bg)] px-2 py-1.5 text-[10.5px] text-[var(--cp-text-primary)]'>
              <span className='font-semibold'>Exemple concret : </span>
              {card.example}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export const OnboardingAccordionRenderer: React.FC<{
  groups: AgentChatOnboardingAccordionGroup[];
  isDark: boolean;
  onInspectInSecondLeaf?: (entryId: string) => void;
  onSendPrompt?: (prompt: string) => void;
}> = ({ groups, isDark, onInspectInSecondLeaf, onSendPrompt }) => {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const grp of groups) {
      for (const it of grp.items) {
        if (it.defaultOpen) init[it.id] = true;
      }
    }
    return init;
  });

  return (
    <div className='mt-2.5 space-y-2'>
      {groups.map((grp) => (
        <div
          key={grp.id}
          className='rounded-xl border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)]/60 overflow-hidden'
        >
          <div className='px-3 py-2 border-b border-[var(--cp-border-subtle)] flex items-center justify-between gap-2 bg-[var(--cp-surface-bg)]'>
            <div className='flex items-center gap-1.5 min-w-0'>
              <BookOpen className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />
              <span className='text-[11px] font-semibold text-[var(--cp-text-primary)] truncate'>
                {grp.accordionTitle}
              </span>
            </div>
            <span className='text-[10px] font-mono text-[var(--cp-text-muted)] shrink-0'>
              {grp.items.length} module(s)
            </span>
          </div>
          <div className='divide-y divide-[var(--cp-border-subtle)]'>
            {grp.items.map((item) => {
              const isOpen = Boolean(openIds[item.id]);
              return (
                <div key={item.id}>
                  <div className='flex items-center justify-between gap-2 px-3 py-2 hover:bg-[var(--cp-sidebar-hover)]/45 transition-colors'>
                    <button
                      type='button'
                      onClick={() => setOpenIds((prev) => ({ ...prev, [item.id]: !isOpen }))}
                      className='flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer'
                    >
                      {isOpen ? (
                        <ChevronDown className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />
                      ) : (
                        <ChevronRight className='w-3.5 h-3.5 text-[var(--cp-text-muted)] shrink-0' />
                      )}
                      <div className='min-w-0'>
                        <div className='text-[11.5px] font-semibold text-[var(--cp-text-primary)] truncate'>
                          {item.title}
                        </div>
                        {item.summary && (
                          <div className='text-[10.5px] text-[var(--cp-text-muted)] truncate'>
                            {item.summary}
                          </div>
                        )}
                      </div>
                    </button>
                    {onInspectInSecondLeaf && (
                      <button
                        type='button'
                        onClick={() => onInspectInSecondLeaf(item.id)}
                        title='Afficher dans le 2e battant élargi'
                        className='inline-flex items-center gap-1 rounded-md border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] hover:border-[var(--cp-accent-bg)] px-2 py-1 text-[10px] font-medium text-[var(--cp-text-primary)] cursor-pointer shrink-0'
                      >
                        <Columns2 className='w-3 h-3 text-[var(--cp-accent-bg)]' />
                        <span>2 battants</span>
                      </button>
                    )}
                  </div>
                  {isOpen && (
                    <div className='px-3 pb-3 pt-1'>
                      <OnboardingItemBody item={item} isDark={isDark} onSendPrompt={onSendPrompt} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export const DynamicComponentAccordionRenderer: React.FC<{
  blocks: AgentDynamicComponentBlock[];
  onInspectInSecondLeaf?: (entryId: string) => void;
  onSendPrompt?: (prompt: string) => void;
}> = ({ blocks, onInspectInSecondLeaf, onSendPrompt }) => {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const blk of blocks) {
      if (blk.defaultOpen) init[blk.id] = true;
    }
    return init;
  });

  const title = blocks[0]?.accordionTitle || 'Composants & Exemples interactifs';

  const typeIcon = (t: AgentDynamicComponentBlock['componentType']) => {
    switch (t) {
      case 'audit_table_example':
      case 'comparison_matrix':
        return <Table2 className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />;
      case 'step_pipeline':
        return <GitBranch className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />;
      case 'interactive_quiz':
        return <HelpCircle className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />;
      case 'command_playground':
        return <Terminal className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />;
      default:
        return <Layers className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />;
    }
  };

  return (
    <div className='mt-2.5 rounded-xl border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)]/60 overflow-hidden'>
      <div className='px-3 py-2 border-b border-[var(--cp-border-subtle)] flex items-center justify-between gap-2 bg-[var(--cp-surface-bg)]'>
        <div className='flex items-center gap-1.5 min-w-0'>
          <Sparkles className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />
          <span className='text-[11px] font-semibold text-[var(--cp-text-primary)] truncate'>{title}</span>
        </div>
        <span className='text-[10px] font-mono text-[var(--cp-text-muted)] shrink-0'>
          {blocks.length} bloc(s)
        </span>
      </div>
      <div className='divide-y divide-[var(--cp-border-subtle)]'>
        {blocks.map((blk) => {
          const isOpen = Boolean(openIds[blk.id]);
          return (
            <div key={blk.id}>
              <div className='flex items-center justify-between gap-2 px-3 py-2 hover:bg-[var(--cp-sidebar-hover)]/45 transition-colors'>
                <button
                  type='button'
                  onClick={() => setOpenIds((prev) => ({ ...prev, [blk.id]: !isOpen }))}
                  className='flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer'
                >
                  {isOpen ? (
                    <ChevronDown className='w-3.5 h-3.5 text-[var(--cp-accent-bg)] shrink-0' />
                  ) : (
                    <ChevronRight className='w-3.5 h-3.5 text-[var(--cp-text-muted)] shrink-0' />
                  )}
                  {typeIcon(blk.componentType)}
                  <div className='min-w-0'>
                    <div className='text-[11.5px] font-semibold text-[var(--cp-text-primary)] truncate'>
                      {blk.title}
                    </div>
                    {blk.subtitle && (
                      <div className='text-[10.5px] text-[var(--cp-text-muted)] truncate'>
                        {blk.subtitle}
                      </div>
                    )}
                  </div>
                </button>
                {onInspectInSecondLeaf && (
                  <button
                    type='button'
                    onClick={() => onInspectInSecondLeaf(blk.id)}
                    title='Ouvrir dans le 2e battant'
                    className='inline-flex items-center gap-1 rounded-md border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] hover:border-[var(--cp-accent-bg)] px-2 py-1 text-[10px] font-medium text-[var(--cp-text-primary)] cursor-pointer shrink-0'
                  >
                    <Maximize2 className='w-3 h-3 text-[var(--cp-accent-bg)]' />
                    <span>2 battants</span>
                  </button>
                )}
              </div>
              {isOpen && (
                <div className='px-3 pb-3 pt-1 space-y-2'>
                  {blk.explanation && (
                    <p className='text-[11px] text-[var(--cp-text-secondary)] leading-relaxed'>
                      {blk.explanation}
                    </p>
                  )}
                  <DynamicBlockBody block={blk} onSendPrompt={onSendPrompt} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AgentDoubleLeafStage: React.FC<{
  entries: DoubleLeafInspectionEntry[];
  activeEntryId: string | null;
  onSelectEntry: (entryId: string) => void;
  isDark: boolean;
  isSending: boolean;
  onSendPrompt: (prompt: string) => Promise<void>;
}> = ({ entries, activeEntryId, onSelectEntry, isDark, isSending, onSendPrompt }) => {
  const [adjustPrompt, setAdjustPrompt] = useState('');
  const activeEntry =
    entries.find((e) => e.id === activeEntryId) || entries[entries.length - 1] || null;

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = adjustPrompt.trim();
    if (!clean || isSending || !activeEntry) return;
    const itemTitle = activeEntry.kind === 'onboarding' ? activeEntry.item.title : activeEntry.block.title;
    setAdjustPrompt('');
    await onSendPrompt(`Ajuste « ${itemTitle} » selon ce besoin : ${clean}`);
  };

  if (entries.length === 0) {
    return (
      <div className='flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3 bg-[var(--cp-canvas-bg)]/35'>
        <Columns2 className='w-8 h-8 text-[var(--cp-accent-bg)] opacity-80' />
        <div className='space-y-1 max-w-sm'>
          <div className='text-xs font-semibold text-[var(--cp-text-primary)]'>
            Battant 2 · Atelier Onboarding &amp; Exemples
          </div>
          <p className='text-[11px] text-[var(--cp-text-muted)] leading-relaxed'>
            Demandez à l&apos;agent d&apos;afficher une section d&apos;onboarding (manuel, menu Démarrer, QCM, FAQ) ou de modéliser un exemple concret : le composant interactif apparaîtra ici en grand format pour échanger confortablement.
          </p>
        </div>
        <div className='flex flex-wrap justify-center gap-1.5'>
          <button
            type='button'
            disabled={isSending}
            onClick={() =>
              void onSendPrompt(
                'Affiche dans le chat en accordéon la section onboarding sur le menu Démarrer et génère un exemple interactif.'
              )
            }
            className='rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] hover:border-[var(--cp-accent-bg)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--cp-text-primary)] cursor-pointer'
          >
            Afficher Onboarding Démarrer
          </button>
          <button
            type='button'
            disabled={isSending}
            onClick={() =>
              void onSendPrompt(
                'Modélise un exemple concret avec tableau d’audit et quiz interactif pour expliquer la piste d’audit.'
              )
            }
            className='rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] hover:border-[var(--cp-accent-bg)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--cp-text-primary)] cursor-pointer'
          >
            Modéliser un concept + Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='flex-1 flex flex-col min-h-0 bg-[var(--cp-canvas-bg)]/30'>
      {/* Top Accordion Switcher Bar */}
      <div className='shrink-0 px-3 py-2 border-b border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] space-y-1.5'>
        <div className='flex items-center justify-between gap-2'>
          <span className='text-[11px] font-semibold text-[var(--cp-text-primary)] truncate'>
            Battant 2 · Scène interactive ({entries.length})
          </span>
          <span className='text-[10px] text-[var(--cp-text-muted)] truncate'>
            {activeEntry?.groupTitle}
          </span>
        </div>
        <div className='flex items-center gap-1.5 overflow-x-auto pb-0.5'>
          {entries.map((entry) => {
            const selected = activeEntry?.id === entry.id;
            const label = entry.kind === 'onboarding' ? entry.item.title : entry.block.title;
            return (
              <button
                key={entry.id}
                type='button'
                onClick={() => onSelectEntry(entry.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  selected
                    ? 'border-[var(--cp-accent-bg)] cp-accent-btn font-semibold'
                    : 'border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)]'
                }`}
              >
                {entry.kind === 'onboarding' ? (
                  <BookOpen className='w-3 h-3 shrink-0' />
                ) : (
                  <Sparkles className='w-3 h-3 shrink-0' />
                )}
                <span className='max-w-[180px] truncate'>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Preview Stage */}
      <div className='flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3'>
        {activeEntry && activeEntry.kind === 'onboarding' && (
          <OnboardingItemBody
            item={activeEntry.item}
            isDark={isDark}
            isTall={true}
            onSendPrompt={(p) => void onSendPrompt(p)}
          />
        )}
        {activeEntry && activeEntry.kind === 'dynamic' && (
          <div className='space-y-2.5'>
            <div>
              <div className='text-xs font-semibold text-[var(--cp-text-primary)]'>
                {activeEntry.block.title}
              </div>
              {activeEntry.block.explanation && (
                <p className='text-[11.5px] text-[var(--cp-text-secondary)] mt-1 leading-relaxed'>
                  {activeEntry.block.explanation}
                </p>
              )}
            </div>
            <DynamicBlockBody
              block={activeEntry.block}
              onSendPrompt={(p) => void onSendPrompt(p)}
            />
          </div>
        )}
      </div>

      {/* Adjustment Bar */}
      {activeEntry && (
        <form
          onSubmit={(e) => void handleAdjustSubmit(e)}
          className='shrink-0 px-3 py-2 border-t border-[var(--cp-border-subtle)] bg-[var(--cp-surface-bg)] flex items-center gap-2'
        >
          <input
            type='text'
            value={adjustPrompt}
            onChange={(e) => setAdjustPrompt(e.target.value)}
            placeholder='Ajuster ce composant ou demander un exemple ciblé (ex: adapte au secteur bancaire)…'
            className='flex-1 min-w-0 rounded-lg border border-[var(--cp-border-subtle)] bg-[var(--cp-canvas-bg)] px-2.5 py-1.5 text-[11px] text-[var(--cp-text-primary)] placeholder:text-[var(--cp-text-muted)] focus:border-[var(--cp-accent-bg)] focus:outline-none'
          />
          <button
            type='submit'
            disabled={!adjustPrompt.trim() || isSending}
            className='inline-flex items-center gap-1 rounded-lg cp-accent-btn px-2.5 py-1.5 text-[11px] font-semibold disabled:opacity-40 cursor-pointer shrink-0'
          >
            <Sparkles className='w-3 h-3' />
            <span>Ajuster</span>
          </button>
        </form>
      )}
    </div>
  );
};
