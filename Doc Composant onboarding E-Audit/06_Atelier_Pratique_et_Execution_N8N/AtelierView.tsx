import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  MessageSquare,
  RotateCcw,
  SlidersHorizontal,
  Terminal,
} from 'lucide-react';
import { ChapterId } from '../data/suiteData';
import type { GeneratedCommand } from '../types/execution';
import { CourseOverviewCard } from './CourseOverviewCard';
import {
  CourseSlideItem,
  CourseSlideWindow,
  SlideSoftwareShortcut,
} from './CourseSlideWindow';
import { CommandExecutionView } from './execution/CommandExecutionView';

interface AtelierViewProps {
  onMarkCompleted: (id: ChapterId) => void;
  onToggleComplete: (id: ChapterId) => void;
  isCompleted: boolean;
  isDark?: boolean;
  slideOpen: boolean;
  activeSlideIndex: number;
  onOpenSlide: (index: number) => void;
  onCloseSlide: () => void;
  onChangeSlide: (index: number) => void;
  onOpenHeroSoftware: (slideIndex: number, openExplorer: boolean, stepIndex?: number) => void;
}

type ScenarioKind =
  | 'cartographie'
  | 'programme'
  | 'couverture'
  | 'frap'
  | 'design_dd155'
  | 'revision_dd040'
  | 'revision_cc145';
type RouterMode = 'Standard' | 'Document' | 'Database';
type NatureTestOption = 'Rapprochement' | 'Mouvement' | 'Validation' | 'Séparation' | 'Estimation';

interface PresetConfig {
  id: string;
  label: string;
  scenario: ScenarioKind;
  processus: string;
  columns: string[];
  nbLignes: string;
  ctrX: string;
  natureTest: NatureTestOption;
  router: RouterMode;
  demo: boolean;
  revue: boolean;
  methodo: boolean;
  directive: string;
  customVar1Label?: string;
  customVar1Value?: string;
  customVar2Label?: string;
  customVar2Value?: string;
  frapAnomalie?: string;
  frapConstat?: string;
}

const RUBRIQUE_CHOICES = [
  'Processus',
  'Domaine',
  'Tache clé',
  'Point de controle',
  'objectif de contrôle',
  'risque',
  'probabilité',
  'impact',
  'criticité',
  'contrôle clé',
  'assertion',
  'anomalie courantes',
  'document',
];

const PRESETS: PresetConfig[] = [
  {
    id: 'preset-carto-caisse',
    label: 'Cartographie Trésorerie Caisse',
    scenario: 'cartographie',
    processus: 'Sécurité de la trésorerie caisse',
    columns: ['Domaine', 'risque', 'probabilité', 'impact', 'criticité', 'contrôle clé'],
    nbLignes: '30',
    ctrX: '3',
    natureTest: 'Rapprochement',
    router: 'Standard',
    demo: false,
    revue: false,
    methodo: false,
    directive: 'Prioriser les risques de détournement d’espèces et de rupture d’inventaire',
  },
  {
    id: 'preset-prg-caisse',
    label: 'Programme de travail Inventaire de caisse',
    scenario: 'programme',
    processus: 'inventaire de caisse',
    columns: ['Point de controle', 'risque', 'assertion', 'anomalie courantes', 'document'],
    nbLignes: '20',
    ctrX: '3',
    natureTest: 'Rapprochement',
    router: 'Document',
    demo: false,
    revue: false,
    methodo: true,
    directive: 'Cibler uniquement les opérations d’inventaire physique de caisse et la double signature',
  },
  {
    id: 'preset-couverture-caisse',
    label: 'Feuille de couverture Caisse (Demo)',
    scenario: 'couverture',
    processus: 'Sécurité trésorerie',
    columns: ['no', 'compte', 'site', 'libelle', 'solde BG', 'Solde Pv inventaire'],
    nbLignes: '15',
    ctrX: '3',
    natureTest: 'Rapprochement',
    router: 'Standard',
    demo: true,
    revue: true,
    methodo: false,
    directive: 'Vérifier l’exhaustivité des inventaires de caisse et rapprocher Balance Générale vs PV',
  },
  {
    id: 'preset-frap-banque',
    label: 'FRAP Rapprochement bancaire',
    scenario: 'frap',
    processus: 'Elaboration des rapprochements bancaires',
    columns: ['Intitule', 'Observation', 'Constat', 'Risque', 'Recommandation'],
    nbLignes: '10',
    ctrX: '3',
    natureTest: 'Rapprochement',
    router: 'Standard',
    demo: false,
    revue: false,
    methodo: true,
    directive: 'Mettre en évidence les assertions validité et formalisation',
    frapAnomalie: 'Les rapprochements bancaires ne sont pas vérifiés ni signés par le DAF',
    frapConstat: 'Inexistence de rapprochements bancaires visés pour les mois de juin à décembre 2025',
  },
  {
    id: 'preset-prg-factures',
    label: 'Programme Factures d’achat (Mode Avancé)',
    scenario: 'programme',
    processus: 'Revue des factures d’achat',
    columns: ['N°', 'Domaine', 'risque', 'Contrôle audit', 'document'],
    nbLignes: '30',
    ctrX: '3',
    natureTest: 'Rapprochement',
    router: 'Standard',
    demo: false,
    revue: false,
    methodo: false,
    directive: '',
    customVar1Label: 'Risque critique',
    customVar1Value: 'vol, fraude',
    customVar2Label: 'Périmètre',
    customVar2Value: 'les achats de consommables bureautiques du premier semestre de l’année',
  },
  {
    id: 'preset-frap-caisse-600k',
    label: 'FRAP Écart de caisse 600 000 FCFA (Siège)',
    scenario: 'frap',
    processus: 'Gestion de la caisse du siège',
    columns: ['Intitule', 'Observation', 'Constat', 'Risque', 'Recommandation'],
    nbLignes: '10',
    ctrX: '3',
    natureTest: 'Rapprochement',
    router: 'Standard',
    demo: false,
    revue: false,
    methodo: true,
    directive: 'Caisse principale du siège — inventaire inopiné',
    frapAnomalie: 'Écart de caisse négatif non justifié constaté lors de l’inventaire physique',
    frapConstat: 'Découverte d’un écart de caisse de 600 000 FCFA sur la caisse du siège lors du contrôle',
  },
  {
    id: 'preset-dd040-mouvement',
    label: 'Révision Immobilisations DD040 (Mouvement)',
    scenario: 'revision_dd040',
    processus: 'IMMOBILISATIONS',
    columns: ['Compte', 'Libellé', 'Ouverture (A)', 'Acquisitions (B)', 'Cessions (C)', 'Clôture BG (E)'],
    nbLignes: '10',
    ctrX: '3',
    natureTest: 'Mouvement',
    router: 'Database',
    demo: true,
    revue: true,
    methodo: false,
    directive: 'Appliquer le schéma (D) = (A) + (B) - (C) et calculer l’écart (F) = (D) - (E)',
  },
  {
    id: 'preset-recettes-p3',
    label: 'Exercice P3 — Encaissement recettes (20 lignes)',
    scenario: 'programme',
    processus: 'Encaissement des recettes en agences',
    columns: ['Point de controle', 'risque', 'document', 'anomalie courantes'],
    nbLignes: '20',
    ctrX: '3',
    natureTest: 'Validation',
    router: 'Standard',
    demo: false,
    revue: false,
    methodo: false,
    directive: 'Cibler le versement quotidien en banque et le brouillard de caisse',
  },
  {
    id: 'preset-frap-plafond-p6',
    label: 'Exercice P6 — FRAP Caisse sans plafond',
    scenario: 'frap',
    processus: 'Sécurité de la caisse',
    columns: ['Intitule', 'Observation', 'Constat', 'Risque', 'Recommandation'],
    nbLignes: '10',
    ctrX: '3',
    natureTest: 'Rapprochement',
    router: 'Standard',
    demo: false,
    revue: false,
    methodo: true,
    directive: 'Assertions formalisation et sécurité des actifs',
    frapAnomalie: 'Absence de plafond d’encaisse autorisé',
    frapConstat:
      'La caisse principale conserve des soldes supérieurs à 5 000 000 FCFA sans plafond formalisé dans la procédure (relevé T1 2026)',
  },
  {
    id: 'preset-design-dd155',
    label: 'Exercice P7 — Design Rapprochements (DD155)',
    scenario: 'design_dd155',
    processus: 'Rapprochements bancaires',
    columns: ['Etape', 'Risque de conception', 'Contrôle clé attendu', 'Verdict Design'],
    nbLignes: '15',
    ctrX: '3',
    natureTest: 'Validation',
    router: 'Standard',
    demo: false,
    revue: false,
    methodo: true,
    directive: 'Vérifier la séparation des fonctions entre préparation et visa DAF avant implémentation',
  },
  {
    id: 'preset-cc145-cump',
    label: 'Exercice P7 — Stocks CC145 (Valorisation CUMP Demo)',
    scenario: 'revision_cc145',
    processus: 'STOCKS',
    columns: ['Référence', 'Article', 'Stock Qté', 'CUMP Calculé', 'Valorisation Théorique', 'Solde BG'],
    nbLignes: '10',
    ctrX: '3',
    natureTest: 'Estimation',
    router: 'Database',
    demo: true,
    revue: true,
    methodo: false,
    directive: 'Recalculer la valorisation en Coût Unitaire Moyen Pondéré (CUMP)',
  },
];

interface ExplainedLine {
  line: string;
  meaning: string;
}

interface CommandBuilderState {
  scenario: ScenarioKind;
  processus: string;
  selectedColumns: string[];
  nbLignes: string;
  ctrX: string;
  natureTest: NatureTestOption;
  router: RouterMode;
  demo: boolean;
  revue: boolean;
  methodo: boolean;
  directive: string;
  customVar1Label: string;
  customVar1Value: string;
  customVar2Label: string;
  customVar2Value: string;
  frapAnomalie: string;
  frapConstat: string;
}

function buildCommandFromState(cfg: CommandBuilderState): {
  commandText: string;
  explainedLines: ExplainedLine[];
} {
  const lines: ExplainedLine[] = [];

  if (cfg.scenario === 'cartographie') {
    lines.push({
      line: '[Command] = /Cartographie des risques',
      meaning:
        'Demande au module E-Cartographie de générer une cartographie des risques selon la Norme 13.2.',
    });
  } else if (cfg.scenario === 'programme') {
    lines.push({
      line: '[Command] = Programme de travail',
      meaning: 'Active la génération du programme de vérifications terrain conforme à la Norme 13.6.',
    });
  } else if (cfg.scenario === 'couverture') {
    lines.push({
      line: '[Command] = Couverture',
      meaning:
        'Prépare une feuille de couverture (feuille de test) reliant pièces, écarts, assertions et conclusions.',
    });
  } else if (cfg.scenario === 'frap') {
    lines.push({
      line: '[Command] = /Frap',
      meaning:
        'Rédige une Feuille de Révélation et d’Analyse de Problème structurée selon la Norme 14.3.',
    });
  } else if (cfg.scenario === 'design_dd155') {
    lines.push({
      line: '[Command] = Etape de revision',
      meaning: 'Lance la phase Planification d’E-révision pour évaluer la conception du contrôle interne.',
    });
    lines.push({
      line: '[Etape] = Design\n[Ref] = DD155',
      meaning:
        'Vérifie d’abord si la procédure théorique est bien conçue avant de passer à l’Implémentation.',
    });
  } else if (cfg.scenario === 'revision_cc145') {
    lines.push({
      line: '[Command] = /feuille couverture',
      meaning: 'Ouvre le modèle de révision des comptes E-Audit Révision.',
    });
    lines.push({
      line: '[test] = CC145\n[reference] = Valorisation en CUMP',
      meaning: 'Sélectionne le test normalisé CC145 du cycle Stocks (Coût Unitaire Moyen Pondéré).',
    });
  } else {
    lines.push({
      line: '[Command] = /feuille couverture',
      meaning: 'Ouvre le modèle de révision des comptes E-Audit Révision.',
    });
    lines.push({
      line: '[test] = DD040',
      meaning: 'Sélectionne le test normalisé DD040 (Tableau des mouvements d’immobilisations).',
    });
  }

  lines.push({
    line: `[Processus] = ${cfg.processus || 'Sécurité trésorerie caisse'}`,
    meaning: 'Cible exactement ce cycle ou processus métier dans le référentiel de contrôles.',
  });

  if (cfg.scenario === 'frap') {
    lines.push({
      line: '[Assertion] = validité, formalisation',
      meaning: 'Relie l’anomalie aux assertions comptables ou de contrôle interne touchées.',
    });
    lines.push({
      line: `[Anomalie] = ${cfg.frapAnomalie}`,
      meaning: 'Résume la défaillance constatée pour orienter la formulation du problème.',
    });
    lines.push({
      line: `[Constat] = ${cfg.frapConstat}`,
      meaning: 'Fournit les faits mesurés et la période exacte sur lesquels E-audit bâtit la recommandation.',
    });
  } else if (
    cfg.scenario === 'couverture' ||
    cfg.scenario === 'revision_dd040' ||
    cfg.scenario === 'revision_cc145'
  ) {
    lines.push({
      line: `[Modele de test] = ${cfg.selectedColumns.join(', ')}`,
      meaning: 'Impose les colonnes de données de gauche avant le calcul automatique de la colonne Écart.',
    });
    lines.push({
      line: `[Nature de test] = ${cfg.natureTest}`,
      meaning:
        cfg.natureTest === 'Mouvement'
          ? 'Active la formule automatique (D) = (A) + (B) - (C) puis Écart = (D) - (E).'
          : cfg.natureTest === 'Rapprochement'
            ? 'Calcule automatiquement l’Écart entre le solde comptable et la pièce justificative.'
            : `Applique le schéma de contrôle arithmétique propre au test de type ${cfg.natureTest}.`,
    });
    lines.push({
      line: `[CTR X] = ${cfg.ctrX}`,
      meaning:
        cfg.ctrX === 'contrôle'
          ? 'Affiche l’intitulé complet de chaque contrôle en en-tête des colonnes de pointage.'
          : `Prépare ${cfg.ctrX} colonnes de pointage (+, -, N/A) avant la Description et la Conclusion.`,
    });
  } else {
    lines.push({
      line: `[Modele] : ${cfg.selectedColumns.join(', ')}`,
      meaning: 'Construit les en-têtes rouge bordeaux du tableau exactement dans cet ordre.',
    });
  }

  if (cfg.router === 'Document') {
    lines.push({
      line: '[Document] = activate\n[Router] = Document',
      meaning:
        'Mode Document (max 2 documents, < 100 lignes Excel, < 5 pages Word/PDF) : exploite vos pièces jointes dans le Chat.',
    });
  } else if (cfg.router === 'Database') {
    lines.push({
      line: '[Database] = activate\n[Router] = Database',
      meaning:
        'Mode Database : connecte l’étape à de multiples documents volumineux déjà enregistrés dans votre espace Database.',
    });
  }

  if (cfg.customVar1Label.trim() && cfg.customVar1Value.trim()) {
    lines.push({
      line: `[${cfg.customVar1Label.trim()}] = ${cfg.customVar1Value.trim()}`,
      meaning: 'Variable personnalisée n° 1 ajoutée grâce au Mode Avancé.',
    });
  }

  if (cfg.customVar2Label.trim() && cfg.customVar2Value.trim()) {
    lines.push({
      line: `[${cfg.customVar2Label.trim()}] = ${cfg.customVar2Value.trim()}`,
      meaning: 'Variable personnalisée n° 2 ajoutée grâce au Mode Avancé.',
    });
  }

  if (cfg.directive.trim()) {
    lines.push({
      line: `[Directive] = ${cfg.directive.trim()}`,
      meaning: 'Oriente la sélection des contrôles ou la rédaction selon votre consigne prioritaire.',
    });
  }

  if (cfg.demo) {
    lines.push({
      line: '[Demo] = Activate',
      meaning:
        'Remplit le tableau avec des exemples réalistes (cas conformes et anomalies) pour tester ou former.',
    });
  }

  if (cfg.revue) {
    lines.push({
      line: '[Revue] = Activate',
      meaning:
        'Vérifie la cohérence entre Écart, Assertion, pointages (+ / -) et Conclusion avant revue manager.',
    });
  }

  if (cfg.methodo) {
    lines.push({
      line: '[Methodo audit] : Activate',
      meaning: 'Explique en 4 étapes la méthodologie manuelle et les repères CRIPP / IFACI.',
    });
  }

  if (cfg.scenario !== 'frap') {
    lines.push({
      line: `[Nb de lignes] = ${cfg.nbLignes}`,
      meaning: `Fixe la taille du tableau généré à ${cfg.nbLignes} lignes de travail.`,
    });
  }

  return {
    commandText: lines.map((l) => l.line).join('\n'),
    explainedLines: lines,
  };
}

export function AtelierView({
  onMarkCompleted,
  onToggleComplete,
  isCompleted,
  isDark = false,
  slideOpen,
  activeSlideIndex,
  onOpenSlide,
  onCloseSlide,
  onChangeSlide,
  onOpenHeroSoftware,
}: AtelierViewProps) {
  const initial = PRESETS[2];
  const [scenario, setScenario] = useState<ScenarioKind>(initial.scenario);
  const [processus, setProcessus] = useState<string>(initial.processus);
  const [selectedColumns, setSelectedColumns] = useState<string[]>(initial.columns);
  const [nbLignes, setNbLignes] = useState<string>(initial.nbLignes);
  const [ctrX, setCtrX] = useState<string>(initial.ctrX);
  const [natureTest, setNatureTest] = useState<NatureTestOption>(initial.natureTest);
  const [router, setRouter] = useState<RouterMode>(initial.router);
  const [demo, setDemo] = useState<boolean>(initial.demo);
  const [revue, setRevue] = useState<boolean>(initial.revue);
  const [methodo, setMethodo] = useState<boolean>(initial.methodo);
  const [directive, setDirective] = useState<string>(initial.directive);
  const [frapAnomalie, setFrapAnomalie] = useState<string>(
    'Les rapprochements bancaires ne sont pas vérifiés par le DAF'
  );
  const [frapConstat, setFrapConstat] = useState<string>(
    'Absence de signature de supervision pour les mois de juin à décembre 2025'
  );
  const [customVar1Label, setCustomVar1Label] = useState<string>('');
  const [customVar1Value, setCustomVar1Value] = useState<string>('');
  const [customVar2Label, setCustomVar2Label] = useState<string>('');
  const [customVar2Value, setCustomVar2Value] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [simulatorUsed, setSimulatorUsed] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(initial.id);

  const applyPreset = (p: PresetConfig) => {
    setSimulatorUsed(true);
    setActivePresetId(p.id);
    setScenario(p.scenario);
    setProcessus(p.processus);
    setSelectedColumns(p.columns);
    setNbLignes(p.nbLignes);
    setCtrX(p.ctrX);
    setNatureTest(p.natureTest);
    setRouter(p.router);
    setDemo(p.demo);
    setRevue(p.revue);
    setMethodo(p.methodo);
    setDirective(p.directive);
    setCustomVar1Label(p.customVar1Label ?? '');
    setCustomVar1Value(p.customVar1Value ?? '');
    setCustomVar2Label(p.customVar2Label ?? '');
    setCustomVar2Value(p.customVar2Value ?? '');
    if (p.frapAnomalie) setFrapAnomalie(p.frapAnomalie);
    if (p.frapConstat) setFrapConstat(p.frapConstat);
  };

  const toggleColumn = (col: string) => {
    setActivePresetId(null);
    setSelectedColumns((prev) =>
      prev.includes(col)
        ? prev.length > 1
          ? prev.filter((item) => item !== col)
          : prev
        : [...prev, col]
    );
  };

  const handleScenarioChange = (next: ScenarioKind) => {
    setActivePresetId(null);
    setScenario(next);
    if (next === 'cartographie') {
      setSelectedColumns(['Domaine', 'risque', 'probabilité', 'impact', 'criticité']);
    } else if (next === 'programme') {
      setSelectedColumns(['Point de controle', 'risque', 'assertion', 'anomalie courantes', 'document']);
    } else if (next === 'couverture') {
      setSelectedColumns(['no', 'compte', 'site', 'libelle', 'solde BG', 'Solde Pv inventaire']);
      setNatureTest('Rapprochement');
    } else if (next === 'frap') {
      setSelectedColumns(['Intitule', 'Observation', 'Constat', 'Risque', 'Recommandation']);
    } else if (next === 'revision_dd040') {
      setSelectedColumns(['Compte', 'Libellé', 'Ouverture (A)', 'Acquisitions (B)', 'Cessions (C)', 'Clôture BG (E)']);
      setNatureTest('Mouvement');
    } else if (next === 'revision_cc145') {
      setSelectedColumns(['Référence', 'Article', 'Stock Qté', 'CUMP Calculé', 'Valorisation Théorique', 'Solde BG']);
      setNatureTest('Estimation');
    } else if (next === 'design_dd155') {
      setSelectedColumns(['Etape', 'Risque de conception', 'Contrôle clé attendu', 'Verdict Design']);
    }
  };

  const { commandText, explainedLines } = useMemo(
    () =>
      buildCommandFromState({
        scenario,
        processus,
        selectedColumns,
        nbLignes,
        ctrX,
        natureTest,
        router,
        demo,
        revue,
        methodo,
        directive,
        customVar1Label,
        customVar1Value,
        customVar2Label,
        customVar2Value,
        frapAnomalie,
        frapConstat,
      }),
    [
      scenario,
      processus,
      selectedColumns,
      nbLignes,
      ctrX,
      natureTest,
      router,
      demo,
      revue,
      methodo,
      directive,
      customVar1Label,
      customVar1Value,
      customVar2Label,
      customVar2Value,
      frapAnomalie,
      frapConstat,
    ]
  );

  const executionCommands: GeneratedCommand[] = useMemo(() => {
    const activeItem: GeneratedCommand = {
      stepId: 'builder-active',
      title: `Constructeur (${processus || scenario})`,
      commandText,
    };

    const presetItems: GeneratedCommand[] = PRESETS.map((p) => {
      const built = buildCommandFromState({
        scenario: p.scenario,
        processus: p.processus,
        selectedColumns: p.columns,
        nbLignes: p.nbLignes,
        ctrX: p.ctrX,
        natureTest: p.natureTest,
        router: p.router,
        demo: p.demo,
        revue: p.revue,
        methodo: p.methodo,
        directive: p.directive,
        customVar1Label: p.customVar1Label ?? '',
        customVar1Value: p.customVar1Value ?? '',
        customVar2Label: p.customVar2Label ?? '',
        customVar2Value: p.customVar2Value ?? '',
        frapAnomalie: p.frapAnomalie ?? 'Anomalie relevée',
        frapConstat: p.frapConstat ?? 'Constat factuel documenté',
      });
      return {
        stepId: p.id,
        title: p.label,
        commandText: built.commandText,
      };
    });

    return [activeItem, ...presetItems];
  }, [commandText, processus, scenario]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(commandText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const slides: CourseSlideItem[] = [
    {
      id: 'atelier-builder',
      title: 'Constructeur de commandes',
      subtitle: '',
      compactHeader: true,
      keepMounted: true,
      content: (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">
                Scénarios ({PRESETS.length})
              </span>
              <button
                type="button"
                onClick={() => applyPreset(PRESETS[2])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Réinitialiser</span>
              </button>
            </div>
            <div className="mt-2.5 flex flex-col gap-1.5">
              {PRESETS.map((p, idx) => {
                const isSelected = activePresetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#8B0000] bg-rose-50/70 text-[#8B0000]'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-[#8B0000] hover:bg-rose-50/40 hover:text-[#8B0000]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`shrink-0 font-mono text-[11px] font-bold tabular-nums ${
                          isSelected ? 'text-[#8B0000]' : 'text-slate-400'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="truncate">{p.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className="hidden text-[11px] font-normal text-slate-500 sm:inline">
                        {p.processus}
                      </span>
                      {isSelected && <Check className="h-3.5 w-3.5 text-[#8B0000]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <SlidersHorizontal className="h-4 w-4 text-[#8B0000]" />
                <h3 className="text-sm font-bold text-slate-900">Paramètres de la commande</h3>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  1. Livrable ([Command])
                </label>
                <select
                  value={scenario}
                  onChange={(e) => handleScenarioChange(e.target.value as ScenarioKind)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#8B0000] focus:outline-none"
                >
                  <option value="cartographie">/Cartographie des risques (Norme 13.2)</option>
                  <option value="programme">Programme de travail (Norme 13.6)</option>
                  <option value="couverture">Couverture — Feuille de test (Norme 14.6)</option>
                  <option value="frap">/Frap — Constat et recommandation (Norme 14.3)</option>
                  <option value="design_dd155">E-révision Design (DD155 / Contrôle interne comptable)</option>
                  <option value="revision_dd040">/feuille couverture DD040 — Immobilisations</option>
                  <option value="revision_cc145">/feuille couverture CC145 — Stocks CUMP</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  2. Processus ou cycle audité ([Processus])
                </label>
                <input
                  type="text"
                  value={processus}
                  onChange={(e) => setProcessus(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#8B0000] focus:outline-none"
                />
              </div>

              {scenario === 'frap' ? (
                <div className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Anomalie relevée ([Anomalie])
                    </label>
                    <input
                      type="text"
                      value={frapAnomalie}
                      onChange={(e) => setFrapAnomalie(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#8B0000] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Constat factuel ([Constat])
                    </label>
                    <textarea
                      rows={2}
                      value={frapConstat}
                      onChange={(e) => setFrapConstat(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#8B0000] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    3. Colonnes ({scenario === 'couverture' || scenario === 'revision_dd040' || scenario === 'revision_cc145' ? '[Modele de test]' : '[Modele]'})
                  </label>
                  {scenario === 'cartographie' || scenario === 'programme' ? (
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                      {RUBRIQUE_CHOICES.map((rub) => {
                        const active = selectedColumns.includes(rub);
                        return (
                          <button
                            key={rub}
                            type="button"
                            onClick={() => toggleColumn(rub)}
                            className={`flex items-center justify-between rounded-md border px-2 py-1 text-left text-[11px] font-medium transition-colors ${
                              active
                                ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span className="truncate">{rub}</span>
                            {active && <Check className="h-3 w-3 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-700">
                      {selectedColumns.join(', ')}
                    </p>
                  )}
                </div>
              )}

              {(scenario === 'couverture' || scenario === 'revision_dd040' || scenario === 'revision_cc145') && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Nature de test
                    </label>
                    <select
                      value={natureTest}
                      onChange={(e) => setNatureTest(e.target.value as NatureTestOption)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-[#8B0000] focus:outline-none"
                    >
                      <option value="Rapprochement">Rapprochement (A - B)</option>
                      <option value="Mouvement">Mouvement (A + B - C)</option>
                      <option value="Validation">Validation (A + B)</option>
                      <option value="Séparation">Séparation des exercices</option>
                      <option value="Estimation">Estimation (A × B)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Pointage ([CTR X])
                    </label>
                    <select
                      value={ctrX}
                      onChange={(e) => setCtrX(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-[#8B0000] focus:outline-none"
                    >
                      <option value="3">3 colonnes</option>
                      <option value="4">4 colonnes</option>
                      <option value="5">5 colonnes</option>
                      <option value="contrôle">Libellés complets</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {scenario !== 'frap' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      [Nb de lignes]
                    </label>
                    <select
                      value={nbLignes}
                      onChange={(e) => setNbLignes(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 tabular-nums focus:border-[#8B0000] focus:outline-none"
                    >
                      <option value="10">10 lignes</option>
                      <option value="15">15 lignes</option>
                      <option value="20">20 lignes</option>
                      <option value="30">30 lignes (Défaut)</option>
                      <option value="40">40 lignes</option>
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Source ([Router])
                  </label>
                  <select
                    value={router}
                    onChange={(e) => setRouter(e.target.value as RouterMode)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-[#8B0000] focus:outline-none"
                  >
                    <option value="Standard">Base standard</option>
                    <option value="Document">Mode Document</option>
                    <option value="Database">Mode Database</option>
                  </select>
                </div>
              </div>

              {router === 'Document' && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-950">
                  <strong className="font-semibold">Contrainte :</strong> max 2 documents, &lt; 100
                  lignes Excel, &lt; 5 pages Word/PDF.
                </div>
              )}

              {scenario !== 'frap' && (
                <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5">
                  <p className="text-[11px] font-semibold text-slate-700">
                    Mode Avancé (+2 lignes optionnelles)
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={customVar1Label}
                      onChange={(e) => setCustomVar1Label(e.target.value)}
                      placeholder="Var 1 (ex: Risque critique)"
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px]"
                    />
                    <input
                      type="text"
                      value={customVar1Value}
                      onChange={(e) => setCustomVar1Value(e.target.value)}
                      placeholder="Valeur (ex: vol, fraude)"
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px]"
                    />
                    <input
                      type="text"
                      value={customVar2Label}
                      onChange={(e) => setCustomVar2Label(e.target.value)}
                      placeholder="Var 2 (ex: Périmètre)"
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px]"
                    />
                    <input
                      type="text"
                      value={customVar2Value}
                      onChange={(e) => setCustomVar2Value(e.target.value)}
                      placeholder="Valeur (ex: S1)"
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Consigne ([Directive])
                </label>
                <input
                  type="text"
                  value={directive}
                  onChange={(e) => setDirective(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-[#8B0000] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5 border-t border-slate-100 pt-2.5">
                <label className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 px-2 py-1.5 text-[11px] font-medium">
                  <input
                    type="checkbox"
                    checked={demo}
                    onChange={(e) => setDemo(e.target.checked)}
                    className="accent-[#8B0000]"
                  />
                  <span>Demo</span>
                </label>
                <label className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 px-2 py-1.5 text-[11px] font-medium">
                  <input
                    type="checkbox"
                    checked={revue}
                    onChange={(e) => setRevue(e.target.checked)}
                    className="accent-[#8B0000]"
                  />
                  <span>Revue</span>
                </label>
                <label className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 px-2 py-1.5 text-[11px] font-medium">
                  <input
                    type="checkbox"
                    checked={methodo}
                    onChange={(e) => setMethodo(e.target.checked)}
                    className="accent-[#8B0000]"
                  />
                  <span>Méthodo</span>
                </label>
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-[#8B0000]" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Commande prête pour le Chat E-audit
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSimulatorUsed(true);
                      onChangeSlide(1);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B0000] px-3 py-1.5 text-xs font-semibold text-[#8B0000] transition-colors hover:bg-rose-50 whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Exécuter dans le Chat</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copier</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
                {commandText}
              </pre>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <Info className="h-4 w-4 text-[#8B0000]" />
                  <span>Traduction en clair : ce que le logiciel va comprendre</span>
                </div>
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50/70">
                  {explainedLines.map((item, idx) => (
                    <div key={idx} className="flex flex-col gap-1 px-4 py-2.5">
                      <span className="whitespace-pre-wrap break-words font-mono text-[11px] font-semibold text-[#8B0000]">
                        {item.line}
                      </span>
                      <span className="text-xs text-slate-700">{item.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'atelier-chat-execution',
      title: 'Atelier pratique',
      subtitle: '',
      wideContent: true,
      keepMounted: true,
      content: (
        <CommandExecutionView
          commands={executionCommands}
          n8nBaseUrl="https://2dl3ntnj.rpcld.co"
          isDark={isDark}
          defaultCommandsOpen={simulatorUsed}
          onBackToCommands={() => onChangeSlide(0)}
        />
      ),
    },
  ];

  const softwareShortcuts: SlideSoftwareShortcut[] = useMemo(
    () => [
      {
        id: 'sw-eaudit-pro',
        label: 'E-audit pro',
        shortLabel: 'E-audit pro',
        onOpenHero: () => onOpenHeroSoftware(0, false, 0),
        onOpenDemo: () => onOpenHeroSoftware(0, true, 0),
      },
      {
        id: 'sw-ecartographie',
        label: 'E-cartographie',
        shortLabel: 'E-cartographie',
        onOpenHero: () => onOpenHeroSoftware(1, false, 0),
        onOpenDemo: () => onOpenHeroSoftware(1, true, 0),
      },
      {
        id: 'sw-eaudit-plan',
        label: 'E-audit plan',
        shortLabel: 'E-audit plan',
        onOpenHero: () => onOpenHeroSoftware(1, false, 4),
        onOpenDemo: () => onOpenHeroSoftware(1, true, 4),
      },
      {
        id: 'sw-erevision',
        label: 'E-revision',
        shortLabel: 'E-revision',
        onOpenHero: () => onOpenHeroSoftware(2, false, 0),
        onOpenDemo: () => onOpenHeroSoftware(2, true, 0),
      },
      {
        id: 'sw-econtrole',
        label: 'E-contrôle',
        shortLabel: 'E-contrôle',
        onOpenHero: () => onOpenHeroSoftware(3, false, 0),
        onOpenDemo: () => onOpenHeroSoftware(3, true, 0),
      },
      {
        id: 'sw-ecia-exam',
        label: 'E-CIA exam',
        shortLabel: 'E-CIA exam',
        onOpenHero: () => onOpenHeroSoftware(4, false, 0),
        onOpenDemo: () => onOpenHeroSoftware(4, true, 0),
      },
    ],
    [onOpenHeroSoftware]
  );

  return (
    <>
      <CourseOverviewCard
        chapterId="atelier"
        previewImage="/assets/ressources/COUVERTURE_F.png"
        previewAlt="Aperçu de feuille de couverture générée dans l'atelier E-audit"
        isCompleted={isCompleted}
        defaultSlideIndex={1}
        onToggleComplete={() => onToggleComplete('atelier')}
        onOpenCourse={(idx = 1) => onOpenSlide(idx)}
      />

      <CourseSlideWindow
        isOpen={slideOpen}
        chapterNumber="07"
        chapterTitle="Atelier Pratique : Constructeur & Exercices du Manuel"
        slides={slides}
        activeSlideIndex={activeSlideIndex}
        onChangeSlide={onChangeSlide}
        onClose={onCloseSlide}
        chapterId="atelier"
        isCompleted={isCompleted}
        onMarkCompleted={onMarkCompleted}
        softwareShortcuts={softwareShortcuts}
      />
    </>
  );
}
