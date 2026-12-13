import { useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Check,
  Copy,
  Eye,
  Lightbulb,
  Search,
  Tag,
} from 'lucide-react';
import {
  AUDIT_RUBRIQUES_GROUPS,
  COMMAND_VARIABLES,
  CommandVariableDoc,
  NATURES_DE_TEST,
} from '../data/commandsData';
import {
  GUIDE_VARS_BASE,
  GUIDE_VARS_COUVERTURE,
  GUIDE_VARS_FRAP,
  GUIDE_VARS_PERSO,
  GUIDE_VARS_SPECIAUX,
  PART3_ESSENTIAL_VARIABLES,
} from '../data/manualContentData';
import { ChapterId } from '../data/suiteData';
import { CourseOverviewCard } from './CourseOverviewCard';
import { CourseSlideItem, CourseSlideWindow } from './CourseSlideWindow';

interface CommandesViewProps {
  onSelectChapter: (id: ChapterId) => void;
  onMarkCompleted: (id: ChapterId) => void;
  onToggleComplete: (id: ChapterId) => void;
  isCompleted: boolean;
  slideOpen: boolean;
  activeSlideIndex: number;
  onOpenSlide: (index: number) => void;
  onCloseSlide: () => void;
  onChangeSlide: (index: number) => void;
}

const CATEGORIES: Array<'Toutes' | CommandVariableDoc['category']> = [
  'Toutes',
  'Pilotage',
  'Personnalisation',
  'Feuilles de test',
  'Modes & Sources',
];

const MODEL_TEMPLATES = [
  '[Modele] : Processus, Tache clé, objectif de contrôle, risques, contrôles clé',
  '[Modele] : operationnel, risque, évaluation risque, probabilité, impact, controle audit',
  '[Modele] : Point de controle, Risque, assertion, anomalie courantes, document',
];

const PART3_MISTAKES = [
  {
    title: '1. Un modèle vide ou trop long',
    detail: 'Un modèle vide laisse le logiciel choisir ; un modèle de 15 colonnes devient illisible. Visez 4 à 7 colonnes.',
  },
  {
    title: '2. Un mauvais nom d’étape',
    detail: 'Si vous écrivez « Rapport » au lieu de « Rapport provisoire », le logiciel ne saura pas quelle étape produire. Copiez le nom exact du menu.',
  },
  {
    title: '3. L’oubli de [Etape précédente]',
    detail: 'Indiquer [Etape précédente] garantit la cohérence avec ce que vous avez déjà généré juste avant.',
  },
  {
    title: '4. Un nombre de lignes irréaliste',
    detail: 'Demander 200 lignes pour un petit processus crée du remplissage. Un bon repère : 20 à 40 lignes.',
  },
  {
    title: '5. Un processus trop vague',
    detail: '« Trésorerie » est trop large ; « sécurité de la trésorerie caisse » ou « inventaire de caisse » donne des contrôles immédiatement utilisables.',
  },
];

const EX3_SOLUTION =
  '[Command] = Programme de travail\n[Processus] = encaissement des recettes en espèces dans les agences\n[Modele] : Point de controle, Risque, assertion, anomalie courantes, document\n[Extension] = objectif de controle\n[Nb de lignes] = 20';

function GuideVarTable({
  title,
  rows,
}: {
  title: string;
  rows: Array<{ variable: string; role: string; exemple?: string }>;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-5 py-3.5">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="bg-[#8B0000] text-white">
              <th className="px-4 py-2.5 font-semibold">Variable</th>
              <th className="px-4 py-2.5 font-semibold">Rôle exact</th>
              <th className="px-4 py-2.5 font-semibold">Exemples</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map((row) => (
              <tr key={row.variable} className="hover:bg-slate-50">
                <td className="px-4 py-2.5 font-mono font-semibold text-[#8B0000] whitespace-nowrap">
                  {row.variable}
                </td>
                <td className="px-4 py-2.5 text-slate-700">{row.role}</td>
                <td className="px-4 py-2.5 font-mono text-[11px] text-slate-600">
                  {row.exemple ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CommandesView({
  onSelectChapter,
  onMarkCompleted,
  onToggleComplete,
  isCompleted,
  slideOpen,
  activeSlideIndex,
  onOpenSlide,
  onCloseSlide,
  onChangeSlide,
}: CommandesViewProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<'Toutes' | CommandVariableDoc['category']>('Toutes');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVarKey, setSelectedVarKey] = useState<string>(COMMAND_VARIABLES[0].key);
  const [selectedNatureId, setSelectedNatureId] = useState<string>(NATURES_DE_TEST[1].id);
  const [showSolution, setShowSolution] = useState(false);
  const [copiedModelIdx, setCopiedModelIdx] = useState<number | null>(null);

  const filteredVars = COMMAND_VARIABLES.filter((v) => {
    const matchCat = selectedCategory === 'Toutes' || v.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      v.key.toLowerCase().includes(q) ||
      v.roleSimple.toLowerCase().includes(q) ||
      v.explanation.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const activeVar =
    COMMAND_VARIABLES.find((v) => v.key === selectedVarKey) ??
    filteredVars[0] ??
    COMMAND_VARIABLES[0];

  const activeNature =
    NATURES_DE_TEST.find((n) => n.id === selectedNatureId) ?? NATURES_DE_TEST[0];

  const copyText = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedModelIdx(idx);
      setTimeout(() => setCopiedModelIdx(null), 1600);
    } catch {
      // Ignore
    }
  };

  const slides: CourseSlideItem[] = [
    // Slide 0 (3.1)
    {
      id: 'cmd-anatomie',
      title: '3.1 Anatomie d’une commande, exemple commenté & règle [Modele] vs [Extension]',
      subtitle: 'Partie 3.1 · Comment est structurée toute commande E-audit',
      content: (
        <div className="space-y-5">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Règle simple : une variable par ligne
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              Une commande rassemble trois familles de lignes :{' '}
              <strong>1) Variables obligatoires</strong> (<code className="font-mono">[Command]</code>{' '}
              et <code className="font-mono">[Processus]</code>),{' '}
              <strong>2) Variables de contexte</strong> (<code className="font-mono">[Etape précédente]</code>{' '}
              et <code className="font-mono">[Etape de mission]</code>) et{' '}
              <strong>3) Variables d’options</strong> (<code className="font-mono">[Modele]</code>,{' '}
              <code className="font-mono">[Nb de lignes]</code>,{' '}
              <code className="font-mono">[Extension]</code>,{' '}
              <code className="font-mono">[Directive]</code>…).
            </p>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">
              Exemple complet commenté ligne par ligne — Référentiel de contrôle interne
            </h3>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
              {'[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Referentiel de controle interne\n[Modele] : Processus, Tache clé, objectif de contrôle, risques, contrôles clé\n[Nb de lignes] = 30'}
            </pre>
            <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
              <li><strong>Ligne 1 ([Command]) :</strong> vous demandez l’exécution d’une étape de mission.</li>
              <li><strong>Ligne 2 ([Processus]) :</strong> sujet ciblé avec précision (« rapprochements bancaires »).</li>
              <li><strong>Ligne 3 ([Etape précédente]) :</strong> rattache le résultat à la cartographie des risques.</li>
              <li><strong>Ligne 4 ([Etape de mission]) :</strong> nom exact du menu pour le Référentiel CI.</li>
              <li><strong>Ligne 5 ([Modele]) :</strong> impose strictement les 5 colonnes attendues.</li>
              <li><strong>Ligne 6 ([Nb de lignes]) :</strong> fixe la longueur à 30 lignes.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 text-xs text-amber-950">
            <div className="flex items-center gap-1.5 font-bold">
              <Lightbulb className="h-4 w-4 text-amber-700" />
              <span>Astuce clé : [Modele] vs [Extension]</span>
            </div>
            <p className="mt-1.5 leading-relaxed">
              Dès que <code className="font-mono font-semibold">[Modele]</code> est rempli, le
              logiciel n’utilise strictement que ces colonnes (visez 4 à 7 colonnes). Laissez{' '}
              <code className="font-mono font-semibold">[Modele]</code> vide pour garder les colonnes
              par défaut et utilisez <code className="font-mono font-semibold">[Extension]</code> pour
              ajouter une ou deux colonnes supplémentaires sans tout réécrire.
            </p>
          </div>
        </div>
      ),
    },

    // Slide 1 (3.2a)
    {
      id: 'cmd-guide-base-perso',
      title: '3.2a Variables de base (Guide 4.1) & Personnalisation du tableau (Guide 4.2)',
      subtitle: 'Les 9 variables essentielles et les paramètres de pilotage et de mise en forme',
      content: (
        <div className="space-y-5">
          <GuideVarTable
            title="Guide Sec. 4.1 — Les variables de base (présentes dans presque toutes les commandes)"
            rows={GUIDE_VARS_BASE}
          />

          <GuideVarTable
            title="Guide Sec. 4.2 — Les variables qui personnalisent le tableau"
            rows={GUIDE_VARS_PERSO}
          />

          <GuideVarTable
            title="Résumé Partie 3.2 — Les 9 variables essentielles avec exemples concrets"
            rows={PART3_ESSENTIAL_VARIABLES}
          />
        </div>
      ),
    },

    // Slide 2 (3.2b)
    {
      id: 'cmd-guide-couverture-frap',
      title: '3.2b Variables Feuilles de couverture (4.3), FRAP (4.4) & Modes spéciaux (4.5)',
      subtitle: 'Paramètres spécifiques de la réalisation, des FRAP et des sources externes',
      content: (
        <div className="space-y-5">
          <GuideVarTable
            title="Guide Sec. 4.3 — Variables des feuilles de couverture & tests"
            rows={GUIDE_VARS_COUVERTURE}
          />

          <GuideVarTable
            title="Guide Sec. 4.4 — Variables des FRAP (Anomalie vs Constat)"
            rows={GUIDE_VARS_FRAP}
          />

          <GuideVarTable
            title="Guide Sec. 4.5 — Variables des modes spéciaux & sources externes"
            rows={GUIDE_VARS_SPECIAUX}
          />
        </div>
      ),
    },

    // Slide 3 (3.2c)
    {
      id: 'cmd-explorateur-natures',
      title: '3.2c Explorateur des 16 variables, Règles Document / Database & 5 Natures de test',
      subtitle: 'Recherche interactive par paramètre et formules automatiques d’écart',
      content: (
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 lg:flex-row lg:items-center">
            <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher (ex : Integration)..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#8B0000] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="max-h-52 divide-y divide-slate-200 overflow-y-auto rounded-xl border border-slate-200 bg-white">
              {filteredVars.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500">
                  Aucun paramètre ne correspond à « {searchQuery} ».
                </div>
              ) : (
                filteredVars.map((item) => {
                  const isSelected = activeVar.key === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setSelectedVarKey(item.key)}
                      className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors ${
                        isSelected ? 'bg-rose-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          className={`font-mono text-xs font-semibold ${
                            isSelected ? 'text-[#8B0000]' : 'text-slate-900'
                          }`}
                        >
                          {item.key}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">{item.roleSimple}</p>
                      </div>
                      <span className="shrink-0 text-[11px] font-medium text-slate-400">
                        {item.category}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-mono text-lg font-bold text-[#8B0000]">{activeVar.key}</h3>
              <p className="text-xs font-semibold text-slate-900">{activeVar.roleSimple}</p>
              <p className="text-xs leading-relaxed text-slate-700">{activeVar.explanation}</p>
              <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                {activeVar.syntax}
              </pre>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold text-slate-900">Exemple &amp; Impact</p>
                <pre className="mt-1.5 whitespace-pre-wrap font-mono text-[11px] text-[#8B0000]">
                  {activeVar.example}
                </pre>
                <p className="mt-2 text-xs text-slate-700">{activeVar.impactVisuel}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="space-y-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <Calculator className="h-5 w-5 text-[#8B0000]" />
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Les 5 Natures de Test et leurs formules automatiques
                  </h3>
                  <p className="text-xs text-slate-600">
                    Choisissez d’abord la nature de test : les colonnes à prévoir viennent naturellement.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
                {NATURES_DE_TEST.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setSelectedNatureId(n.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selectedNatureId === n.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {n.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-medium text-slate-500">Colonnes concernées</p>
                <p className="mt-1 text-xs font-semibold text-slate-900">
                  {activeNature.columnsCount}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-medium text-slate-500">Formule appliquée</p>
                <p className="mt-1 font-mono text-xs font-bold text-[#8B0000]">
                  {activeNature.formula} · {activeNature.ecartFormula}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-medium text-slate-500">Cas d’usage concret</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {activeNature.concreteExample}
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },

    // Slide 4 (3.3)
    {
      id: 'cmd-rubriques',
      title: '3.3 Répertoire des rubriques d’audit & 3 modèles prêts à copier',
      subtitle: 'Colonnes prêtes pour [Modele] et [Extension] classées par famille métier',
      content: (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-4">
            <Tag className="h-5 w-5 text-[#8B0000]" />
            <p className="text-xs text-slate-700">
              Une rubrique d’audit est un titre de colonne métier (visez 4 à 7 colonnes par
              tableau). Copiez l’un des 3 modèles ci-dessous ou composez le vôtre.
            </p>
          </div>

          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">3 modèles prêts à copier</h3>
            {MODEL_TEMPLATES.map((tpl, idx) => (
              <div
                key={tpl}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-900 px-3.5 py-2.5"
              >
                <code className="overflow-x-auto font-mono text-[11px] text-slate-100">{tpl}</code>
                <button
                  type="button"
                  onClick={() => copyText(tpl, idx)}
                  className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  {copiedModelIdx === idx ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span>Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            {AUDIT_RUBRIQUES_GROUPS.map((grp) => (
              <div key={grp.group} className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-bold text-slate-900">{grp.group}</h3>
                <p className="mt-1 text-xs text-slate-600">{grp.description}</p>
                <p className="mt-3 font-mono text-xs leading-relaxed text-[#8B0000]">
                  {grp.rubriques.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      ),
    },

    // Slide 5 (3.4)
    {
      id: 'cmd-erreurs-exercice',
      title: '3.4 Les 5 erreurs fréquentes & Exercice pratique Encaissement',
      subtitle: 'Corriger vos commandes et vous entraîner sur l’encaissement des recettes',
      content: (
        <div className="space-y-5">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#8B0000]" />
              <h3 className="text-base font-bold text-slate-900">
                Les 5 erreurs fréquentes quand on écrit une commande (Partie 3.4)
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {PART3_MISTAKES.map((item) => (
                <div key={item.title} className="py-3 first:pt-1 last:pb-0">
                  <p className="text-xs font-bold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <p className="text-xs font-semibold text-[#8B0000]">Exercice pratique · Partie 3</p>
              <h3 className="mt-1 text-base font-bold text-slate-900">
                Audit de l’encaissement des recettes en espèces dans les agences
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                Vous devez préparer le programme de travail pour l’audit de l’encaissement des
                recettes en espèces dans les agences. Écrivez la commande avec : le bon{' '}
                <code className="font-mono">[Command]</code>, un{' '}
                <code className="font-mono">[Processus]</code> précis, un modèle de 5 colonnes, une{' '}
                <code className="font-mono">[Extension]</code> et 20 lignes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowSolution((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white hover:bg-[#700000] whitespace-nowrap"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{showSolution ? 'Masquer la correction' : 'Afficher la correction modèle'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onCloseSlide();
                  onSelectChapter('atelier');
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                Tester dans l’Atelier →
              </button>
            </div>

            {showSolution && (
              <div className="space-y-2 rounded-lg border border-emerald-200 bg-slate-900 p-4">
                <p className="text-[11px] font-semibold text-emerald-400">
                  Proposition de correction conforme (Partie 3 &amp; 4.7)
                </p>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
                  {EX3_SOLUTION}
                </pre>
              </div>
            )}
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      <CourseOverviewCard
        chapterId="commandes"
        previewImage="/assets/ressources/capture-page-20261203-140248.png"
        previewAlt="Exemple de commande structurée dans le Chat E-audit"
        isCompleted={isCompleted}
        onToggleComplete={() => onToggleComplete('commandes')}
        onOpenCourse={(idx = 0) => onOpenSlide(idx)}
      />

      <CourseSlideWindow
        isOpen={slideOpen}
        chapterNumber="03"
        chapterTitle="Partie 3 & Guide — Écrire une commande : Variables, Rubriques & Erreurs"
        slides={slides}
        activeSlideIndex={activeSlideIndex}
        onChangeSlide={onChangeSlide}
        onClose={onCloseSlide}
        chapterId="commandes"
        isCompleted={isCompleted}
        onMarkCompleted={onMarkCompleted}
        nextChapterLabel="Cours 04 : Mission E-audit pro (P4–6)"
        onGoNextChapter={() => onSelectChapter('parcours')}
      />
    </>
  );
}
