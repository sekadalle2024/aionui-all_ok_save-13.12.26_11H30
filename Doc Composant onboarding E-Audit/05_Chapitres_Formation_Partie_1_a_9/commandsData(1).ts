export interface CommandVariableDoc {
  key: string;
  category: 'Pilotage' | 'Personnalisation' | 'Feuilles de test' | 'Modes & Sources';
  syntax: string;
  roleSimple: string;
  explanation: string;
  example: string;
  impactVisuel: string;
}

export interface AuditRubriqueGroup {
  group: string;
  description: string;
  rubriques: string[];
}

export interface NatureDeTestDoc {
  id: string;
  label: string;
  columnsCount: string;
  formula: string;
  ecartFormula: string;
  concreteExample: string;
}

export interface ModeEntry {
  id: string;
  label: string;
  description: string;
  command: string;
}

export interface EtapeEntry {
  id: string;
  label: string;
  norme?: string;
  reference?: string;
  processus?: string;
  previewImage: string;
  modes: ModeEntry[];
}

export interface PhaseOrCycleEntry {
  id: string;
  label: string;
  kind: 'phase' | 'cycle';
  items: EtapeEntry[];
}

export interface LogicielTreeEntry {
  id: string;
  label: string;
  subtitle: string;
  phasesOrCycles: PhaseOrCycleEntry[];
}

export interface MissionStepWalkthrough {
  id: string;
  phase: 'Phase de préparation' | 'Phase de réalisation' | 'Phase de conclusion' | 'E-Révision';
  stepNumber: string;
  title: string;
  norme: string;
  objectifMetier: string;
  colonnesParDefaut: string[];
  commandeManuelle: string;
  cheminDemarrer: string;
  screenshot: string;
  conseilPratique: string;
}

export const COMMAND_VARIABLES: CommandVariableDoc[] = [
  {
    key: '[Command]',
    category: 'Pilotage',
    syntax: '[Command] = Etape de mission  (ou /Frap, /Cartographie des risques, /feuille couverture)',
    roleSimple: 'Indique au logiciel quelle action ou quel livrable vous voulez produire.',
    explanation:
      'C’est le point de départ de votre demande. Selon le travail souhaité, vous indiquez soit une étape de mission standard (Etape de mission), soit une commande directe comme /Cartographie des risques, Programme de travail, /feuille couverture ou /Frap.',
    example: '[Command] = Programme de travail',
    impactVisuel: 'Détermine la structure complète des tableaux et la norme CRIPP affichée en en-tête.',
  },
  {
    key: '[Processus]',
    category: 'Pilotage',
    syntax: '[Processus] = sécurité de la trésorerie caisse',
    roleSimple: 'Précise le domaine ou le processus métier que vous auditez.',
    explanation:
      'Plus le processus est précis, plus les risques, points de contrôle et documents demandés seront adaptés à la réalité du terrain (ex : sécurité de la trésorerie caisse, rapprochements bancaires, facturation clients).',
    example: '[Processus] = rapprochements bancaires',
    impactVisuel: 'Oriente tout le contenu métier des lignes générées par E-audit.',
  },
  {
    key: '[Etape de mission] & [Etape précédente]',
    category: 'Pilotage',
    syntax: '[Etape précédente] = Cartographie des risques\n[Etape de mission] = Referentiel de controle interne',
    roleSimple: 'Relie votre étape actuelle à l’étape déjà validée juste avant.',
    explanation:
      'En audit, chaque étape s’appuie sur la précédente. En précisant [Etape précédente] et [Etape de mission], vous assurez la continuité logique entre votre cartographie des risques, votre référentiel de contrôle interne, votre programme de travail et vos rapports.',
    example: '[Etape précédente] = Synthèse des Frap\n[Etape de mission] = Rapport provisoire',
    impactVisuel: 'Permet de conserver la cohérence des références, des risques et des constats d’un bout à l’autre du dossier.',
  },
  {
    key: '[Modele]',
    category: 'Personnalisation',
    syntax: '[Modele] : Processus, Tache clé, objectif de contrôle, risques, contrôles clé',
    roleSimple: 'Choisit exactement les colonnes que vous voulez voir dans votre tableau.',
    explanation:
      'Chaque organisation a ses propres habitudes de présentation. Avec [Modele], vous listez les rubriques d’audit séparées par des virgules : le logiciel construit votre tableau avec ces colonnes précises, sans colonnes inutiles.',
    example: '[Modele] : Point de controle, Risque, assertion, anomalie courantes, document',
    impactVisuel: 'Les en-têtes rouge bordeaux du tableau reprennent exactement votre liste dans le même ordre.',
  },
  {
    key: '[Extension]',
    category: 'Personnalisation',
    syntax: '[Extension] = objectif de controle, document',
    roleSimple: 'Ajoute des colonnes supplémentaires en plus du modèle par défaut.',
    explanation:
      'Si la structure standard vous convient déjà mais qu’il vous manque une ou deux informations (par exemple les délais ou les documents justificatifs), utilisez [Extension] au lieu de tout réécrire.',
    example: '[Extension] = objectif de controle, document',
    impactVisuel: 'Insère vos colonnes complémentaires directement à la suite du tableau principal.',
  },
  {
    key: '[Nb de lignes]',
    category: 'Personnalisation',
    syntax: '[Nb de lignes] = 30',
    roleSimple: 'Fixe le nombre de lignes ou de points de contrôle à générer (30 par défaut).',
    explanation:
      'Par défaut, E-audit prépare 30 lignes pour couvrir un processus de façon approfondie. Vous pouvez augmenter à 40 pour une cartographie détaillée ou réduire à 10–15 pour une feuille de test ciblée.',
    example: '[Nb de lignes] = 20',
    impactVisuel: 'Contrôle directement la profondeur et la taille du tableau produit.',
  },
  {
    key: '[Directive]',
    category: 'Personnalisation',
    syntax: '[Directive] = Cibler uniquement les opérations d’inventaire de caisse en priorité',
    roleSimple: 'Donne une consigne particulière ou une priorité de ciblage.',
    explanation:
      'Utilisez [Directive] comme vous parleriez à un collaborateur senior pour lui préciser un angle d’attaque particulier : exclure un sous-processus, insister sur la facturation, ou simuler des cas satisfaisants et non satisfaisants.',
    example: '[Directive] = Tenir compte des opérations de facturation et de double signature',
    impactVisuel: 'Filtre et oriente le contenu des contrôles selon votre instruction exacte.',
  },
  {
    key: '[Variable 1] & [Variable 2] (Mode Avancé)',
    category: 'Personnalisation',
    syntax: '[Risque critique] : vol, fraude\n[Périmètre] = les achats de consommables bureautiques du premier semestre de l’année',
    roleSimple: 'Ajoute 2 lignes de variables personnalisées aux paramètres de base du Mode Normal.',
    explanation:
      'En Mode Avancé, le logiciel reprend les variables du Mode Normal et ouvre deux lignes complémentaires entièrement personnalisables par l’auditeur pour fixer un risque critique, un périmètre, une période ou une entité cible.',
    example:
      '[Commande] : Programme de travail\n[Processus] = Revue des factures d’achat\n[Risque critique] : vol, fraude\n[Périmètre] = les achats de consommables bureautiques S1\n[Nb de lignes] = 30',
    impactVisuel: 'Spécialise chaque contrôle généré selon vos deux critères supplémentaires.',
  },
  {
    key: '[Modele de test]',
    category: 'Feuilles de test',
    syntax: '[Modele de test] = no, compte, site, libelle, solde BG, Solde Pv inventaire',
    roleSimple: 'Définit les colonnes de vos données à contrôler avant la colonne Écart.',
    explanation:
      'Dans une feuille de couverture, la partie gauche contient vos pièces et soldes (compte, site, libellé, solde BG, solde PV…), et la partie droite contient les conclusions d’audit (Écart, Assertion, CTR 1..3, Conclusion). [Modele de test] vous laisse choisir les colonnes de gauche.',
    example: '[Modele de test] = no, compte, site, libelle, solde BG, Solde Pv inventaire',
    impactVisuel: 'Adapte la feuille de test à vos propres fichiers comptables ou inventaires.',
  },
  {
    key: '[CTR X]',
    category: 'Feuilles de test',
    syntax: '[CTR X] = 3  (ou [CTR X] = contrôle)',
    roleSimple: 'Règle le nombre de colonnes de pointage (CTR 1, CTR 2, CTR 3…) ou affiche leur libellé.',
    explanation:
      'Par défaut, chaque feuille de couverture propose 3 colonnes de pointage (CTR 1, CTR 2, CTR 3). Vous pouvez passer à 5 colonnes si votre test comporte 5 vérifications, ou écrire "contrôle" pour afficher le libellé complet du contrôle en en-tête.',
    example: '[CTR X] = 5',
    impactVisuel: 'Ajuste le nombre de colonnes de pointage (+, -, N/A) dans le tableau de test.',
  },
  {
    key: '[Nature de test]',
    category: 'Feuilles de test',
    syntax: '[Nature de test] = Mouvement  (Validation, Mouvement, Rapprochement, Séparation, Estimation)',
    roleSimple: 'Active le calcul automatique entre vos colonnes numériques jusqu’à la colonne Écart.',
    explanation:
      'E-audit sait quel calcul arithmétique appliquer selon le test : par exemple Solde Ouverture + Acquisitions - Cessions = Solde théorique, puis Écart = Théorique - Clôture BG. Vous choisissez simplement la nature du test.',
    example: '[Nature de test] = Mouvement',
    impactVisuel: 'Affiche la barre de formule (A), (B), (C), (D) = (A)+(B)-(C) au-dessus du tableau.',
  },
  {
    key: '[Demo] = Activate',
    category: 'Modes & Sources',
    syntax: '[Demo] = Activate',
    roleSimple: 'Remplit le tableau avec des exemples réalistes pour s’entraîner ou montrer l’outil.',
    explanation:
      'Idéal pour la formation des auditeurs juniors ou la prise en main : E-audit remplit la feuille de test avec des cas concrets (lignes conformes à 0 FCFA d’écart et lignes en anomalie) et ajoute un tableau d’explication logique reliant Écart, Assertion, Pointage et Conclusion.',
    example: '[Demo] = Activate',
    impactVisuel: 'Affiche des données complètes prêtes à analyser au lieu d’un tableau vierge.',
  },
  {
    key: '[Revue] = Activate',
    category: 'Modes & Sources',
    syntax: '[Revue] = Activate',
    roleSimple: 'Complète et vérifie automatiquement les colonnes de conclusion avant la revue du manager.',
    explanation:
      'Quand l’auditeur a saisi ses constats ou la colonne Description, [Revue] = Activate complète les assertions manquantes, harmonise les signes (+ / -) et formule la conclusion (Satisfaisant / Non-satisfaisant) de façon cohérente.',
    example: '[Revue] = Activate',
    impactVisuel: 'Garantit que si Écart = 0, Assertion est vide, tous les CTR sont « + » et Conclusion est « Satisfaisant ».',
  },
  {
    key: '[Echantillon] & [Données de base]',
    category: 'Modes & Sources',
    syntax: '[Données de base] = pièce jointe',
    roleSimple: 'Injecte vos propres données réelles (Excel, Balance, PV de caisse) dans le tableau.',
    explanation:
      'Joignez votre fichier dans le chat (icône trombone) et mentionnez [Données de base] = pièce jointe ou [Echantillon]. E-audit reprend vos vrais comptes, libellés et montants dans la feuille de couverture ou le Leadsheet.',
    example: '[Command] = Leadsheet\n[Processus] = Trésorerie\n[Données de base] = pièce jointe',
    impactVisuel: 'Vos chiffres réels (ex : comptes 521100, 571101) apparaissent directement dans les lignes du test.',
  },
  {
    key: '[Router] = Document / Database',
    category: 'Modes & Sources',
    syntax: '[Document] = activate  (ou [Router] = Document)  |  [Database] = activate  (ou [Router] = Database)',
    roleSimple: 'Indique si E-audit doit lire vos pièces jointes (Mode Document) ou votre espace Database.',
    explanation:
      'Le Mode Document ([Document] = activate) exploite vos fichiers joints dans la limite stricte de 2 documents maximum, moins de 100 lignes pour les tableaux Excel et moins de 5 pages (3 à 5 pages) pour les Word ou PDF. Au-delà ou pour exploiter plusieurs documents volumineux (manuel de procédures complet, balances), utilisez le Mode Database ([Database] = activate).',
    example: '[Command] = Programme de travail\n[Processus] = Revue des factures d’achat\n[Document] = activate\n[Nb de lignes] = 30',
    impactVisuel: 'Relie l’étape à vos fichiers joints courts (Document) ou à vos référentiels volumineux (Database).',
  },
  {
    key: '[Methodo audit] / [Guide des commandes]',
    category: 'Modes & Sources',
    syntax: '[Methodo audit] : Activate  |  [Methodo revision] = Activate  |  [Guide des commandes] : Activate',
    roleSimple: 'Explique la méthodologie manuelle en 4 étapes OU détaille chaque variable et ses corrélations.',
    explanation:
      'Le Mode Méthodologie audit / révision explique en 4 étapes structurées la démarche manuelle permettant de réaliser cette étape sans automatisation. Le Mode Guide des commandes est intégré à chaque étape et explique individuellement chaque variable utilisée ainsi que les corrélations entre elles (ex : 7 variables et leurs interactions).',
    example: '[Methodo audit] : Activate\n[Guide des commandes] : Activate',
    impactVisuel: 'Fournit un guide pédagogique complet (4 étapes manuelles + corrélations entre paramètres).',
  },
  {
    key: '[Integration]',
    category: 'Pilotage',
    syntax: '[Integration] = integration_min  (ou Design, Implementation_modelisation, Implementation_cartographie)',
    roleSimple: 'Prépare le résultat pour qu’il s’enchaîne automatiquement avec l’étape ou le module suivant.',
    explanation:
      'Définit le niveau d’intégration de l’étape dans le reste du dossier de mission (ex : insertion des risques dans le programme de travail via integration_min ou liaison Design → Implémentation dans E-révision).',
    example: '[Integration] = integration_min',
    impactVisuel: 'Range et connecte la sortie pour les étapes aval sans ressaisie manuelle.',
  },
  {
    key: '[Matrice de criticite]',
    category: 'Personnalisation',
    syntax: '[Matrice de criticite] = Matrice numerique - 5 niveau  (ou Matrice alphabetique - 4 niveau)',
    roleSimple: 'Choisit l’échelle de notation des risques en vigueur dans votre organisation.',
    explanation:
      'Permet d’adopter soit une grille numérique à 5 niveaux (1 à 5), soit une grille alphabétique à 4 niveaux (A, B, C, D / Faible-Moyen-Élevé) afin que vos résultats soient immédiatement lisibles par la direction.',
    example: '[Matrice de criticite] = Matrice numerique - 5 niveau',
    impactVisuel: 'Met en forme les colonnes Probabilité, Impact et Criticité avec votre grille officielle.',
  },
  {
    key: '[Contexte de base]',
    category: 'Modes & Sources',
    syntax: '[Contexte de base] : résultats du test de design / informations de votre entreprise',
    roleSimple: 'Injecte les conclusions d’une étape précédente ou le contexte réel pour guider le test suivant.',
    explanation:
      'Très utilisé en E-révision lors du passage du Design vers l’Implémentation : vous collez les conclusions du design dans [Contexte de base] pour que le logiciel vérifie si le cumul de fonctions ou la faiblesse s’applique réellement.',
    example: '[Contexte de base] : cumul comptable fournisseurs / rapprochements constaté au Design',
    impactVisuel: 'Adapte les tests générés aux faiblesses déjà identifiées en amont.',
  },
  {
    key: '[test] & [reference]',
    category: 'Feuilles de test',
    syntax: '[test] = AA200\n[reference] = Caisse',
    roleSimple: 'Identifie le code double-lettre et le nom exact du test dans E-révision.',
    explanation:
      'La référence combine deux lettres désignant le cycle (AA Trésorerie, BB Ventes, CC Stocks, DD Immobilisations) et un numéro de test (ex : AA040 Rapprochements, AA200 Caisse, CC145 Valorisation en CUMP, DD040 Mouvements).',
    example: '[Command] = /feuille couverture\n[Processus] = Stocks\n[test] = CC145\n[reference] = Valorisation en CUMP\n[Demo] = Activate',
    impactVisuel: 'Charge instantanément la feuille de test standardisée et ses travaux préétablis.',
  },
  {
    key: '[Niveau de risque R]',
    category: 'Feuilles de test',
    syntax: '[Niveau de risque R] = 2\n[Assertion] = Validité, Exhaustivité',
    roleSimple: 'Calibre le nombre d’assertions à tester dans la Matrice de contrôle des comptes (1, 2 ou 3).',
    explanation:
      'R = 1 (faible) teste la Validité ; R = 2 (moyen) ajoute l’Exhaustivité ; R = 3 (élevé) couvre Validité, Exhaustivité, Comptabilisation et Séparation des périodes (ou Évaluation pour stocks/immobilisations, Présentation pour capitaux propres).',
    example: '[Command] : Programme_controle_comptes\n[Processus] : Trésorerie\n[Niveau de risque R] = 3',
    impactVisuel: 'Évite de tester toutes les assertions inutilement sur un cycle à faible risque.',
  },
];

export const AUDIT_RUBRIQUES_GROUPS: AuditRubriqueGroup[] = [
  {
    group: 'Processus & Organisation',
    description: 'Pour cartographier les activités, les acteurs et les documents clés.',
    rubriques: [
      'Cycle',
      'Processus',
      'Sous processus',
      'Operations',
      'Tache clé',
      'Direction',
      'Operationnel',
      'Document',
    ],
  },
  {
    group: 'Risques & Contrôle Interne',
    description: 'Pour évaluer la criticité et construire le référentiel de contrôle.',
    rubriques: [
      'Objectif de contrôle',
      'Risque',
      'Causes',
      'Conséquences',
      'Probabilité',
      'Impact',
      'Criticité',
      'Contrôle clé',
      'Dispositif de maitrise des risques',
    ],
  },
  {
    group: 'Programme & Feuilles de Test',
    description: 'Pour préparer les vérifications terrain et qualifier les anomalies.',
    rubriques: [
      'Point de controle',
      'Contrôle audit',
      'Assertion',
      'Anomalie courantes',
      'Preuve',
      'Echantillon',
      'Travaux a effectuer',
      'Resultat',
    ],
  },
  {
    group: 'Constats & Recommandations',
    description: 'Pour formaliser les FRAP, rapports et plans d’action.',
    rubriques: [
      'Intitule',
      'Observation',
      'Constat',
      'Recommandation',
      'Plan d’action',
      'Responsable',
      'Délais',
      'Commentaire audité',
    ],
  },
];

export const NATURES_DE_TEST: NatureDeTestDoc[] = [
  {
    id: 'validation',
    label: 'Validation',
    columnsCount: '3 colonnes avant Écart (A, B, C) + colonne D comparée',
    formula: 'C = A + B',
    ecartFormula: 'Écart = C - D',
    concreteExample: 'Vérifier que Base HT (A) + TVA (B) correspond bien au Total TTC (C) facturé et comptabilisé (D).',
  },
  {
    id: 'mouvement',
    label: 'Mouvement',
    columnsCount: '5 colonnes avant Écart (A, B, C, D, E)',
    formula: 'D = A + B - C',
    ecartFormula: 'Écart = D - E',
    concreteExample:
      'Tableau des immobilisations (DD040) : Solde Ouverture (A) + Acquisitions (B) - Cessions (C) = Solde théorique (D) comparé au Solde Balance Générale (E).',
  },
  {
    id: 'rapprochement',
    label: 'Rapprochement',
    columnsCount: '3 colonnes avant Écart (A, B, C)',
    formula: 'C = A - B',
    ecartFormula: 'Écart = C',
    concreteExample:
      'Caisse ou Banque (AA040 / AA200) : Solde Balance Générale (A) - Solde PV d’inventaire physique (B) = Écart à justifier (C).',
  },
  {
    id: 'separation',
    label: 'Séparation des exercices',
    columnsCount: '3 colonnes de dates ou périodes avant Écart',
    formula: 'C = Date A - Date B',
    ecartFormula: 'Écart = C (jours ou exercice)',
    concreteExample:
      'Cut-off ventes ou achats (BB145) : comparer la date du Bon de Livraison (A) et la date de comptabilisation de la facture (B) autour du 31/12/N.',
  },
  {
    id: 'estimation',
    label: 'Estimation',
    columnsCount: '4 colonnes avant Écart (Base A, Taux B, Calcul C, Comptabilisé D)',
    formula: 'C = A × B',
    ecartFormula: 'Écart = C - D',
    concreteExample:
      'Dotations aux amortissements (DD145) ou provisions : Valeur brute (A) × Taux d’amortissement (B) = Dotation théorique (C) comparée à la dotation comptabilisée (D).',
  },
];

export const DEMARRER_TREE: LogicielTreeEntry[] = [
  {
    id: 'e-audit-pro',
    label: 'E-audit pro',
    subtitle: 'Missions d’audit interne & évaluation du contrôle interne (Normes CRIPP)',
    phasesOrCycles: [
      {
        id: 'phase-preparation',
        label: 'Phase de préparation',
        kind: 'phase',
        items: [
          {
            id: 'collecte-documentaire',
            label: 'Collecte documentaire',
            norme: '13.1 Communication & collecte initiale',
            previewImage: '/assets/aistudio/Questionnaire_CI_66f07361.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Génère la liste standard des 30 documents à collecter par direction.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Collecte documentaire\n[Modele] : Processus, document, Direction, operationnel\n[Nb de lignes] = 30',
              },
              {
                id: 'avance',
                label: 'Avancé',
                description: 'Permet d’ajouter vos propres variables métier pour personnaliser la demande.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Collecte documentaire\n[Modele] : Processus, document, Direction, operationnel\n[Variable 1] = Contenu de [Variable 1]\n[Variable 2] = Contenu de [Variable 2]\n[Nb de lignes] = 30',
              },
              {
                id: 'document',
                label: 'Mode Document',
                description: 'Adapte la collecte à partir des pièces jointes déjà fournies dans le chat.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Collecte documentaire\n[Modele] : Processus, document, Direction, operationnel\n[Variable 1] = Contenu de [Variable 1]\n[Variable 2] = Contenu de [Variable 2]\n[Router] = Document\n[Nb de lignes] = 30',
              },
              {
                id: 'database',
                label: 'Mode Database',
                description: 'S’appuie sur votre dossier de travail enregistré dans la base.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Collecte documentaire\n[Modele] : Processus, document, Direction, operationnel\n[Variable 1] = Contenu de [Variable 1]\n[Variable 2] = Contenu de [Variable 2]\n[Router] = Database\n[User_id] = ohada\n[Database] = workspace_02\n[Nb de lignes] = 30',
              },
              {
                id: 'methodo',
                label: 'Methodo audit',
                description: 'Ajoute les explications méthodologiques IFACI/CRIPP à la sortie.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Collecte documentaire\n[Modele] : Processus, document, Direction, operationnel\n[Variable 1] = Contenu de [Variable 1]\n[Variable 2] = Contenu de [Variable 2]\n- [Methodo audit] : Activate\n[Nb de lignes] = 30',
              },
              {
                id: 'guide-commandes',
                label: 'Guide des commandes',
                description: 'Affiche le détail pédagogique de chaque paramètre utilisé.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Collecte documentaire\n[Modele] : Processus, document, Direction, operationnel\n[Variable 1] = Contenu de [Variable 1]\n[Variable 2] = Contenu de [Variable 2]\n[Guide des commandes] : Activate\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'questionnaire-prise-connaissance',
            label: 'Questionnaire prise de connaissance',
            norme: '9.1 Compréhension des processus',
            previewImage: '/assets/aistudio/Questionnaire_CI_66f07361.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Produit un QPC complet structuré par processus et sous-processus.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Collecte documentaire\n[Etape de mission] = Questionnaire prise de connaissance\n[Modele] : Processus, sous processus, Questionnaire de prise de connaissance\n[Nb de lignes] = 30',
              },
              {
                id: 'document',
                label: 'Mode Document',
                description: 'Cible les questions selon vos manuels de procédures joints.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Collecte documentaire\n[Etape de mission] = Questionnaire prise de connaissance\n[Modele] : Processus, sous processus, Questionnaire de prise de connaissance\n[Router] = Document\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'cartographie-processus',
            label: 'Cartographie des processus',
            norme: '9.1 & 13.3 Périmètre de la mission',
            previewImage: '/assets/aistudio/capture-page-20260513-145843_fe522c02.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Découpe le processus en Cycle, Processus, Sous-processus et Opérations.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Questionnaire prise de connaissance\n[Etape de mission] = Cartographie des processus\n[Modele] : Cycle, Processus, sous processus, operations\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'cartographie-risques',
            label: 'Cartographie des risques',
            norme: '13.2 Évaluation des risques dans le cadre de la mission',
            previewImage: '/assets/aistudio/CARTO_A_dde7b2be.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Cartographie rapide à 30 risques sur le processus choisi.',
                command:
                  '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie\n[Nb de lignes] = 30',
              },
              {
                id: 'avance',
                label: 'Avancé',
                description: 'Matrice numérique 5 niveaux avec 2 variables personnalisées et contrôles d’audit.',
                command:
                  '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie\n[Modele] : operationnel, risque, évaluation risque, probabilité, impact, controle audit\n[Matrice de criticite] = Matrice numerique - 5 niveau\n[Nb de lignes] = 40',
              },
              {
                id: 'document',
                label: 'Mode Document',
                description: 'Construit la cartographie depuis vos pièces jointes (max 2 docs, <100 lignes, <5 pages).',
                command:
                  '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie\n[Document] = activate\n[Router] = Document\n[Nb de lignes] = 30',
              },
              {
                id: 'database',
                label: 'Mode Database',
                description: 'Exploite vos référentiels et procédures complets enregistrés dans la Database.',
                command:
                  '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie\n[Database] = activate\n[Router] = Database\n[Nb de lignes] = 40',
              },
              {
                id: 'methodo',
                label: 'Methodo audit',
                description: 'Explique en 4 étapes comment réaliser manuellement la cartographie des risques.',
                command:
                  '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie\n[Methodo audit] : Activate',
              },
              {
                id: 'guide-commandes',
                label: 'Guide des commandes',
                description: 'Explique chaque variable de l’étape et leurs corrélations.',
                command:
                  '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie\n[Guide des commandes] : Activate',
              },
            ],
          },
          {
            id: 'referentiel-ci',
            label: 'Référentiel de contrôle interne',
            norme: '9.1, 9.3, 13.4 Critères d’évaluation',
            previewImage: '/assets/aistudio/CARTO_A2_ded27494.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Relie chaque tâche clé à son objectif de contrôle, ses risques et le contrôle clé attendu.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Referentiel de controle interne\n[Modele] : Processus, Tache clé, objectif de contrôle, risques, contrôles clé\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'rapport-orientation',
            label: 'Rapport d’orientation',
            norme: '13.3 Objectifs et périmètre de la mission',
            previewImage: '/assets/aistudio/PRG_A1_bc9763b8.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Formule les objectifs généraux et objectifs spécifiques de la mission.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Referentiel de controle interne\n[Etape de mission] = Rapport d\'orientation\n[Modele] : Processus, Objectifs generaux de contrôle interne, Objectifs spécifiques\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'programme-travail',
            label: 'Programme de travail',
            norme: '13.6 Programme de travail',
            previewImage: '/assets/aistudio/PRG_A1_bc9763b8.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Génère 30 contrôles (colonnes : N°, Domaines, Risques, Contrôles d’audit, Documents).',
                command:
                  '[Commande] : Programme de travail\n[Processus] = Revue des factures d’achat\n[Nb de lignes] = 30',
              },
              {
                id: 'avance',
                label: 'Avancé (+2 variables)',
                description: 'Ajoute 2 variables personnalisées ([Risque critique] et [Périmètre]) au Mode Normal.',
                command:
                  '[Commande] : Programme de travail\n[Processus] = Revue des factures d’achat\n[Risque critique] : vol, fraude\n[Périmètre] = les achats de consommables bureautiques du premier semestre de l’année\n[Nb de lignes] = 30',
              },
              {
                id: 'document',
                label: 'Mode Document',
                description: 'Lit vos pièces jointes courtes (max 2 docs, <100 lignes Excel, <5 pages Word/PDF).',
                command:
                  '[Commande] : Programme de travail\n[Processus] = Revue des factures d’achat\n[Document] = activate\n[Nb de lignes] = 30',
              },
              {
                id: 'database',
                label: 'Mode Database',
                description: 'Utilise de multiples documents volumineux déjà enregistrés en Database.',
                command:
                  '[Commande] : Programme de travail\n[Processus] = sorties de caisse trésorerie\n[Database] = activate\n[Router] = Database\n[Nb de lignes] = 30',
              },
              {
                id: 'methodo',
                label: 'Methodo audit',
                description: 'Explique en 4 étapes comment construire manuellement un programme de travail.',
                command:
                  '[Commande] : Programme de travail\n[Processus] = sorties de caisse trésorerie\n[Methodo audit] : Activate',
              },
              {
                id: 'guide-commandes',
                label: 'Guide des commandes',
                description: 'Détaille chaque variable de la commande et les corrélations entre paramètres.',
                command:
                  '[Commande] : Programme de travail\n[Processus] = sorties de caisse trésorerie\n[Guide des commandes] : Activate',
              },
            ],
          },
        ],
      },
      {
        id: 'phase-realisation',
        label: 'Phase de réalisation',
        kind: 'phase',
        items: [
          {
            id: 'feuille-couverture',
            label: 'Feuille couverture (Feuille de test)',
            norme: '14.6 Documentation relative à la mission',
            previewImage: '/assets/aistudio/COUVERTURE_A01_bdf834e7.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Crée la feuille de test prête à remplir avec vos propres colonnes d’audit.',
                command:
                  '[Command] = Couverture\n[Processus] = Sécurité trésorerie\n[Contrôle] = Verifier l exhaustivite des inventaires de caisse\n[Modele de test] = no, compte, site, libelle, solde BG, Solde Pv inventaire\n[Nb de lignes] = 15',
              },
              {
                id: 'demo',
                label: 'Demo (Entraînement)',
                description: 'Remplit 15 lignes réalistes avec écarts, assertions, pointages + / - et conclusions.',
                command:
                  '[Command] = Couverture\n[Processus] = Sécurité trésorerie\n[Contrôle] = Verifier l exhaustivite des inventaires de caisse\n[Modele de test] = no, compte, site, libelle, solde BG, Solde Pv inventaire\n[Nb de lignes] = 15\n[Demo] = Activate',
              },
            ],
          },
        ],
      },
      {
        id: 'phase-conclusion',
        label: 'Phase de conclusion',
        kind: 'phase',
        items: [
          {
            id: 'frap',
            label: 'FRAP (Feuille de Révélation et d’Analyse de Problème)',
            norme: '14.3 Évaluation des constats',
            previewImage: '/assets/aistudio/FRAP_A_e3050593.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Rédige la FRAP complète (libellé de l’anomalie, observation, risque, recommandation).',
                command:
                  '[Command] = /Frap\n[Processus] = Gestion de la caisse du siège\n[Assertion] = exactitude, sécurité des actifs\n[Anomalie] = Ecart de caisse constaté lors de l’inventaire physique\n[Constat] = Découverte d’un écart de caisse de 600 000 FCFA sur la caisse du siège lors du contrôle inopiné',
              },
              {
                id: 'methodo',
                label: 'Methodo audit',
                description: 'Explique en 4 étapes l’élaboration manuelle et l’articulation CRIPP de la FRAP.',
                command:
                  '[Command] = /Frap\n[Processus] = Elaboration des rapprochement bancaires\n[Assertion] = validité, formalisation\n[Anomalie] = les rapprochements bancaire ne sont pas verifié par le DAF\n[Constat] = inexistence de rapprochement bancaires signés pour les mois de juin a decembre 2025\n- [Methodo audit] : Activate',
              },
            ],
          },
          {
            id: 'synthese-frap',
            label: 'Synthèse des FRAP',
            norme: '14.2 Analyses et constats potentiels',
            previewImage: '/assets/aistudio/SYNTHESE_A_cfd6a548.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal (Automatique)',
                description: 'Consolide toutes les FRAP générées dans le dossier en un tableau unique.',
                command: '[Command] = Table_Template\n[Node] = Frap',
              },
              {
                id: 'avance',
                label: 'Avancé',
                description: 'Génère la synthèse à partir des FRAP jointes ou sélectionnées.',
                command:
                  '[Command] = /Table synthese\n[Command Manuel] = Étape mission\n[Étape précédente] = Frap\n[Étape mission] = Synthèse des Frap\n[Pièces jointes] = Frap de la mission',
              },
            ],
          },
          {
            id: 'rapport-provisoire',
            label: 'Rapport provisoire',
            norme: '14.5 Conclusions de la mission',
            previewImage: '/assets/aistudio/RAPPORT_PROVISOIRE_A_5a50b4e1.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal (Automatique)',
                description: 'Transforme la synthèse des FRAP en projet de rapport provisoire.',
                command: '[Command] = Table_Template\n[Node] = Synthèse',
              },
              {
                id: 'avance',
                label: 'Avancé',
                description: 'Génère le rapport provisoire avec colonne « Commentaire audité ».',
                command:
                  '[Command] = /Table rapport_provisoire\n[Command Manuel] = Étape mission\n[Étape précédente] = Synthèse des Frap\n[Étape mission] = Rapport provisoire\n[Pièces jointes] = Synthèse des Frap',
              },
            ],
          },
          {
            id: 'reunion-cloture',
            label: 'Réunion de clôture',
            norme: '11.3 Communication des résultats',
            previewImage: '/assets/aistudio/Rapport_provisoire_5762b048.png',
            modes: [
              {
                id: 'normal',
                label: 'Mode normal',
                description: 'Prépare le support de validation contradictoire avec les audités.',
                command: '[Command] = Réunion de clôture\n[Processus] = Sécurité trésorerie caisse\n[Objectif] = Valider les constats et délais avec la Direction Financière',
              },
              {
                id: 'demo',
                label: 'Demo',
                description: 'Simule une réunion de clôture complète avec points clés et décisions.',
                command: '[Demo] = Activate\n[Command] = Réunion de clôture\n[Processus] = Sécurité trésorerie caisse\n[Objectif] = Valider les constats et plans d’action',
              },
            ],
          },
          {
            id: 'rapport-final',
            label: 'Rapport final',
            norme: '15.1 Communication des résultats définitifs',
            previewImage: '/assets/aistudio/Rapport_final_9d01edc1.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal (Automatique)',
                description: 'Édite le rapport final consolidé à partir du rapport provisoire validé.',
                command: '[Command] = Table_Template\n[Node] = Rapport provisoire',
              },
            ],
          },
          {
            id: 'suivi-recos',
            label: 'Suivi des recommandations',
            norme: '15.2 Confirmation de la mise en œuvre',
            previewImage: '/assets/aistudio/Recos_controle_interne_comptable_d61749ca.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal (Automatique)',
                description: 'Extrait automatiquement le plan de suivi des recommandations depuis le rapport final.',
                command: '[Command] = Table_Template\n[Node] = Rapport final',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'e-revision',
    label: 'E-revision',
    subtitle: 'Contrôle des comptes, revue analytique SYSCOHADA & feuilles de couverture par cycle',
    phasesOrCycles: [
      {
        id: 'planification',
        label: 'Planification & Contrôle Interne Comptable',
        kind: 'phase',
        items: [
          {
            id: 'design',
            label: 'Design du contrôle interne',
            norme: 'Norme 13.6 / ISA 315',
            previewImage: '/assets/aistudio/Questionnaire_CI_66f07361.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Évalue la conception théorique des contrôles sur le cycle.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[test] : DD155\n[Etape précédente] = Prise de connaissance du domaine audite\n[Etape de mission] = Design\n[Integration] = Design\n[Nb de lignes] = 10',
              },
              {
                id: 'demo',
                label: 'Demo',
                description: 'Remplit un questionnaire Design avec cas satisfaisants et non satisfaisants.',
                command:
                  '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[test] : DD155\n[Etape précédente] = Prise de connaissance du domaine audite\n[Etape de mission] = Design\n[Integration] = Design\n[Demo] = Activate\n[Nb de lignes] = 10',
              },
            ],
          },
          {
            id: 'matrice-controle-comptes',
            label: 'Matrice de contrôle des comptes',
            norme: 'Approche par niveau de risque R1 / R2 / R3',
            previewImage: '/assets/aistudio/COUVERTURE_X3_cd9aa41f.png',
            modes: [
              {
                id: 'tresorerie-r3',
                label: 'Trésorerie - Risque 3 (Élevé)',
                description: 'Couvre Validité, Exhaustivité, Comptabilisation et Séparation des périodes.',
                command:
                  '[Command] : Programme_controle_comptes\n[Processus] : Trésorerie\n[Niveau de risque R] = 3\n[Assertion] = Validité, Exhaustivité, Comptabilisation, Séparation des périodes',
              },
              {
                id: 'ventes-r2',
                label: 'Ventes - Risque 2 (Moyen)',
                description: 'Couvre Validité et Exhaustivité sur le cycle Ventes.',
                command:
                  '[Command] : Programme_controle_comptes\n[Processus] : Ventes\n[Niveau de risque R] = 2\n[Assertion] = Validité, Exhaustivité',
              },
            ],
          },
        ],
      },
      {
        id: 'revue-analytique',
        label: 'Revue analytique (SYSCOHADA Révisé)',
        kind: 'phase',
        items: [
          {
            id: 'regles-methodes-comptables',
            label: 'Règles et méthodes comptables',
            norme: 'Norme 9.1 · Conformité SYSCOHADA révisé',
            previewImage: '/assets/aistudio/Regles_et_methode_A_f51311fe.png',
            modes: [
              {
                id: 'demo',
                label: 'Demo',
                description: 'Compare les méthodes comptables du client au référentiel SYSCOHADA révisé.',
                command:
                  '[Command] : Règles et méthodes comptables\n[Processus] : Trésorerie\n[Données de base] = pièce jointe\n[Demo] = Activate',
              },
            ],
          },
          {
            id: 'lead-balance',
            label: 'Lead balance (Bilan & Résultat N vs N-1)',
            norme: 'Analyse comparative des balances',
            previewImage: '/assets/aistudio/LEAD_BALANCE_A_090a6845.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Ventile automatiquement vos balances N et N-1 par section comptable SYSCOHADA.',
                command: 'Lead_balance = Activate',
              },
            ],
          },
          {
            id: 'leadsheet',
            label: 'Leadsheet (Feuille maîtresse)',
            norme: 'Norme 14.6 Documentation',
            previewImage: '/assets/aistudio/Leadsheet_A_078ad1aa.png',
            modes: [
              {
                id: 'demo',
                label: 'Demo',
                description: 'Calcule les variations en valeur (FCFA) et en % par compte avec renvoi X-Ref.',
                command:
                  '[Command] = Leadsheet\n[Processus] = Trésorerie\n[Données de base] = pièce jointe\n[Demo] = Activate',
              },
            ],
          },
          {
            id: 'revue-analytique-generale',
            label: 'Revue analytique générale',
            norme: 'ISA 520 Procédures analytiques',
            previewImage: '/assets/aistudio/Revue_ana_1_e19743e2.png',
            modes: [
              {
                id: 'demo',
                label: 'Demo',
                description: 'Identifie les variations dépassant le seuil de signification et suggère les tests.',
                command:
                  '[Command] : Revue analytique\n[Processus] : Trésorerie\n[Données de base] = pièce jointe\n[Demo] = Activate',
              },
            ],
          },
          {
            id: 'analyse-variations',
            label: 'Analyse des variations',
            norme: 'ISA 520 · Variations N / N-1 par compte',
            previewImage: '/assets/aistudio/Revue_ana_2_5551d2b8.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Compare les variations en valeur et en % sur les postes sensibles du bilan et du résultat.',
                command:
                  '[Command] : Analyse des variations\n[Processus] : Trésorerie\n[Données de base] = pièce jointe',
              },
            ],
          },
        ],
      },
      {
        id: 'cycle-tresorerie',
        label: 'Programme de contrôle — Trésorerie (AA040 à AA465)',
        kind: 'cycle',
        items: [
          {
            id: 'tresorerie-aa040',
            label: 'AA040 — Rapprochements',
            reference: 'AA040',
            processus: 'Trésorerie',
            norme: 'Norme 14.2 Analyses & constats',
            previewImage: '/assets/aistudio/COUVERTURE_B1_4ef26826.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Feuille de couverture de rapprochement bancaire (10 lignes).',
                command:
                  '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA040\n[reference] = Rapprochements\n[Nb de lignes] = 10',
              },
              {
                id: 'papier-travail',
                label: 'Papier de travail',
                description: 'Active schéma de calcul, X-Ref verticale/horizontale, signature et revue manager.',
                command:
                  '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA040\n[reference] = Rapprochements\n[Papier de travail] = Activate\n[Schéma de calcul] = Activate\n[Cross references- documentaire] = Activate\n[Signature worksheet] = Activate\n[Totalisation] = Activate\n[Revue manger] = Activate\n[Nb de lignes] = 10',
              },
              {
                id: 'demo',
                label: 'Demo',
                description: 'Cas 2 du mode Démo : simule une feuille totalement renseignée sur les rapprochements bancaires.',
                command:
                  '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA040\n[reference] = Rapprochements\n[Nb de lignes] = 10\n[Demo] = Activate',
              },
              {
                id: 'avance',
                label: 'Avancé',
                description: 'Ajoute 2 variables personnalisées pour filtrer vos comptes bancaires ou seuils.',
                command:
                  '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA040\n[reference] = Rapprochements\n[Variable 1] = Banques principales\n[Variable 2] = Seuil d’écart > 50 000 FCFA\n[Nb de lignes] = 10',
              },
              {
                id: 'methodo-revision',
                label: 'Methodo revision',
                description: 'Explique en 4 étapes comment réaliser manuellement le contrôle AA040.',
                command:
                  '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA040\n[Methodo revision] = Activate',
              },
              {
                id: 'guide-commandes',
                label: 'Guide des commandes',
                description: 'Explique chaque paramètre du test AA040 et leurs corrélations.',
                command:
                  '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA040\n[Guide des commandes] = Activate',
              },
            ],
          },
          {
            id: 'tresorerie-aa145',
            label: 'AA145 — Test sur les décaissements après la clôture',
            reference: 'AA145',
            processus: 'Trésorerie',
            norme: 'Cut-off · Séparation des exercices',
            previewImage: '/assets/aistudio/COUVERTURE_B__2__985ee59c.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Contrôle les paiements post-clôture (Janvier à Mars N+1) pour détecter les passifs omis.',
                command:
                  '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA145\n[reference] = Test sur les décaissements après la clôture\n[Nb de lignes] = 10',
              },
            ],
          },
          {
            id: 'tresorerie-aa160',
            label: 'AA160 — Test sur les décaissements avant la clôture',
            reference: 'AA160',
            processus: 'Trésorerie',
            norme: 'Cut-off · Séparation des exercices',
            previewImage: '/assets/aistudio/COUVERTURE_B_e1196166.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Vérifie le rattachement correct des décaissements effectués en fin d’exercice N.',
                command:
                  '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA160\n[reference] = Test sur les décaissements avant la clôture\n[Nb de lignes] = 10',
              },
            ],
          },
          {
            id: 'tresorerie-aa200',
            label: 'AA200 — Caisse',
            reference: 'AA200',
            processus: 'Trésorerie',
            norme: 'Norme 14.2 Analyses & constats',
            previewImage: '/assets/aistudio/COUVERTURE_A01_bdf834e7.png',
            modes: [
              {
                id: 'demo',
                label: 'Demo',
                description: 'Simule le rapprochement Balance Générale vs PV d’inventaire physique de caisse.',
                command:
                  '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA200\n[reference] = Caisse\n[Nb de lignes] = 10\n[Demo] = Activate',
              },
            ],
          },
          {
            id: 'tresorerie-aa400',
            label: 'AA400 — Suspens Banque',
            reference: 'AA400',
            processus: 'Trésorerie',
            norme: 'Apurement des suspens anciens',
            previewImage: '/assets/aistudio/COUVERTURE_X1_e08a3f7c.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Contrôle l’ancienneté et la justification des écritures en suspens dans les rapprochements.',
                command:
                  '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA400\n[reference] = Suspens Banque\n[Nb de lignes] = 10',
              },
            ],
          },
          {
            id: 'tresorerie-aa465',
            label: 'AA465 — Note de synthèse rapprochement',
            reference: 'AA465',
            processus: 'Trésorerie',
            norme: 'Conclusion du cycle Trésorerie',
            previewImage: '/assets/aistudio/COUVERTURE_X3_cd9aa41f.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Consolide les conclusions et anomalies relevées sur l’ensemble des tests de trésorerie.',
                command:
                  '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA465\n[reference] = Note de synthèse rapprochement',
              },
            ],
          },
        ],
      },
      {
        id: 'cycle-immobilisations',
        label: 'Cycle Immobilisations (DD040 à DD145)',
        kind: 'cycle',
        items: [
          {
            id: 'immobilisations-dd040',
            label: 'DD040 — Tableau des mouvements d’immobilisations',
            reference: 'DD040',
            processus: 'IMMOBILISATIONS',
            norme: 'Norme 14.2 · Nature Mouvement',
            previewImage: '/assets/aistudio/COUVERTURE_X2_54f6f6e7.png',
            modes: [
              {
                id: 'papier-travail',
                label: 'Papier de travail (A+B-C)',
                description: 'Génère le tableau (A) Ouverture + (B) Acquisitions - (C) Cessions = (D) Théorique vs (E) Clôture.',
                command:
                  '[Command] = /feuille couverture\n[Processus] = IMMOBILISATIONS\n[test] = DD040\n[reference] = Tableau Mouv immobilisations\n[Papier de travail] = Activate\n[Schéma de calcul] = Activate\n[Signature worksheet] = Activate\n[Nb de lignes] = 10',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'e-cartographie',
    label: 'E-cartographie',
    subtitle: 'Analyse des risques par processus (Normal, Avancé, Database, Document)',
    phasesOrCycles: [
      {
        id: 'carto-analyse-risques',
        label: 'Analyse des risques',
        kind: 'phase',
        items: [
          {
            id: 'carto-processus',
            label: 'Cartographie des processus',
            norme: 'Norme 9.1 & 13.2',
            previewImage: '/assets/aistudio/CARTO_A_dde7b2be.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Structure les processus et sous-processus clés avant cotation des risques.',
                command:
                  '[Command] = /Cartographie des processus\n[Processus] = Cycle Achats / Fournisseurs\n[Nb de lignes] = 30',
              },
              {
                id: 'avance',
                label: 'Avancé',
                description: 'Ajoute 2 variables personnalisées pour cibler un périmètre ou une filiale.',
                command:
                  '[Command] = /Cartographie des processus\n[Processus] = Cycle Achats / Fournisseurs\n[Variable 1] = Achats de prestations\n[Variable 2] = Exercice 2026\n[Nb de lignes] = 30',
              },
              {
                id: 'database',
                label: 'Database',
                description: 'S’appuie sur le manuel de procédures complet enregistré dans Database.',
                command:
                  '[Command] = /Cartographie des processus\n[Processus] = Cycle Achats / Fournisseurs\n[Database] = activate\n[Router] = Database',
              },
              {
                id: 'document',
                label: 'Document',
                description: 'Exploite un fichier joint court (max 2 docs, <100 lignes Excel, <5 pages Word/PDF).',
                command:
                  '[Command] = /Cartographie des processus\n[Processus] = Cycle Achats / Fournisseurs\n[Document] = activate\n[Router] = Document',
              },
            ],
          },
          {
            id: 'carto-question-ident',
            label: 'Question Identification des risques',
            norme: 'Entretiens & questionnaires risques',
            previewImage: '/assets/aistudio/Questionnaire_CI_66f07361.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Prépare le questionnaire ciblé pour recenser les zones de vulnérabilité avec les opérationnels.',
                command:
                  '[Command] = Question Identification des risques\n[Processus] = Cycle Achats / Fournisseurs\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'carto-identification',
            label: 'Identification des risques',
            norme: '1 000 risques référencés',
            previewImage: '/assets/aistudio/CARTO_A_dde7b2be.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Recense les risques opérationnels, financiers et de fraude associés à chaque tâche.',
                command:
                  '[Command] = Identification des risques\n[Processus] = Cycle Achats / Fournisseurs\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'carto-evaluation',
            label: 'Évaluation des risques',
            norme: 'Norme 13.2 · Probabilité × Impact',
            previewImage: '/assets/aistudio/CARTO_A2_ded27494.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Cote chaque risque selon sa probabilité, son impact et sa criticité globale.',
                command:
                  '[Command] = Evaluation des risques\n[Processus] = Cycle Achats / Fournisseurs\n[Matrice de criticite] = Matrice numerique - 5 niveau',
              },
            ],
          },
          {
            id: 'carto-plan-action',
            label: 'Plan d’action de couverture des risques',
            norme: 'Maîtrise des risques critiques',
            previewImage: '/assets/aistudio/Recos_controle_interne_comptable_d61749ca.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Propose les actions correctives, responsables et échéances sur les risques majeurs.',
                command:
                  '[Command] = Plan d’action de couverture des risques\n[Processus] = Cycle Achats / Fournisseurs',
              },
            ],
          },
          {
            id: 'carto-maj-n1',
            label: 'Mise à jour cartographie N-1',
            norme: 'Revue annuelle des risques',
            previewImage: '/assets/aistudio/CARTO_A2_ded27494.png',
            modes: [
              {
                id: 'database',
                label: 'Database',
                description: 'Actualise la cartographie N-1 avec les incidents et changements d’organisation de l’année N.',
                command:
                  '[Command] = Mise à jour cartographie N-1\n[Database] = activate\n[Router] = Database',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'e-audit-plan',
    label: 'E-audit plan',
    subtitle: 'Plan annuel d’audit par les risques (ex E-Audit Manager en v1.0)',
    phasesOrCycles: [
      {
        id: 'plan-analyse-risques',
        label: 'Analyse des risques & Plan d’audit',
        kind: 'phase',
        items: [
          {
            id: 'plan-carto-processus',
            label: 'Cartographie des processus',
            norme: 'Norme 9.4 Plan d’audit interne',
            previewImage: '/assets/aistudio/CARTO_A_dde7b2be.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Recense l’univers d’audit complet des processus de l’entreprise.',
                command: '[Command] = Cartographie des processus\n[Univers audit] = Entreprise\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'plan-question-ident',
            label: 'Question Identification des risques',
            norme: 'Collecte auprès du management',
            previewImage: '/assets/aistudio/Questionnaire_CI_66f07361.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Formule les entretiens de recensement des risques stratégiques.',
                command: '[Command] = Question Identification des risques\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'plan-identification',
            label: 'Identification des risques',
            norme: 'Univers des risques',
            previewImage: '/assets/aistudio/CARTO_A_dde7b2be.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Liste les risques majeurs affectant chaque processus de l’univers d’audit.',
                command: '[Command] = Identification des risques\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'plan-evaluation',
            label: 'Évaluation des risques',
            norme: 'Cotation Probabilité × Impact',
            previewImage: '/assets/aistudio/CARTO_A2_ded27494.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Attribue un score de criticité à chaque processus auditable.',
                command: '[Command] = Evaluation des risques\n[Matrice de criticite] = Matrice numerique - 5 niveau',
              },
            ],
          },
          {
            id: 'plan-couverture',
            label: 'Plan d’action de couverture des risques',
            norme: 'Allocation des ressources d’audit',
            previewImage: '/assets/aistudio/Synthese_B_cfd6a548.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Traduit les risques critiques en missions d’audit et contrôles planifiés.',
                command: '[Command] = Plan d’action de couverture des risques\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'plan-maj-n1',
            label: 'Mise à jour cartographie N-1',
            norme: 'Actualisation annuelle',
            previewImage: '/assets/aistudio/CARTO_A2_ded27494.png',
            modes: [
              {
                id: 'database',
                label: 'Database',
                description: 'Actualise les scores à partir de la cartographie N-1 importée en Excel ou Database.',
                command: '[Command] = Mise à jour cartographie N-1\n[Database] = activate',
              },
            ],
          },
          {
            id: 'plan-hierarchisation',
            label: 'Hiérarchisation des risques',
            norme: 'Norme 9.4 · Classement objectif',
            previewImage: '/assets/aistudio/Synthese_B_cfd6a548.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Classe les entités et processus par ordre décroissant de criticité.',
                command: '[Command] = Hiérarchisation des risques\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'plan-priorisation',
            label: 'Priorisation des risques',
            norme: 'Arbitrage Comité d’Audit en 1 min',
            previewImage: '/assets/aistudio/Rapport_final_9d01edc1.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Génère et argumente le plan annuel d’audit priorisé selon les risques et ressources.',
                command: '[Command] = Priorisation des risques\n[Command Manuel] = Plan annuel d’audit',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'e-controle-interne',
    label: 'E-contrôle interne',
    subtitle: 'Surveillance permanente de Niveaux 1 & 2 (1 200 contrôles)',
    phasesOrCycles: [
      {
        id: 'controle-permanent',
        label: 'Surveillance permanente (Niveaux 1 & 2)',
        kind: 'phase',
        items: [
          {
            id: 'ci-programme-permanent',
            label: 'Grille de contrôle permanent',
            norme: 'Contrôle permanent Niveaux 1 & 2',
            previewImage: '/assets/aistudio/Questionnaire_CI_66f07361.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Déploie les contrôles opérationnels issus des 1 200 points de contrôle permanents.',
                command: '[Command] = Etape de mission\n[Module] = E-contrôle interne\n[Processus] = Contrôle permanent caisse & agences\n[Nb de lignes] = 30',
              },
            ],
          },
          {
            id: 'ci-feuille-couverture',
            label: 'Feuille de test contrôle permanent',
            norme: 'Cas 1 du Mode Démo',
            previewImage: '/assets/aistudio/COUVERTURE_A01_bdf834e7.png',
            modes: [
              {
                id: 'demo',
                label: 'Demo (Cas 1)',
                description: 'Simule une feuille de couverture liée à un contrôle permanent de niveau 1 ou 2.',
                command: '[Command] = Couverture\n[Module] = E-contrôle interne\n[Demo] = Activate\n[Nb de lignes] = 15',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'e-cia-exam',
    label: 'E-CIA exam part 1',
    subtitle: 'Préparation certifiante au diplôme CIA en français (3 000 Q&R)',
    phasesOrCycles: [
      {
        id: 'cia-preparation',
        label: 'Préparation Examen CIA (Parties 1, 2 & 3)',
        kind: 'phase',
        items: [
          {
            id: 'cia-part-1',
            label: 'Bases de l’audit interne & CRIPP (Partie 1)',
            norme: 'Programme officiel IIA · 1 000 Q&R',
            previewImage: '/assets/aistudio/Rapport_final_9d01edc1.png',
            modes: [
              {
                id: 'normal',
                label: 'Normal',
                description: 'Lance une série d’entraînement commentée sur les normes CRIPP et la gouvernance.',
                command: '[Command] = Module formation CIA\n[Partie] = Partie 1 — Fondamentaux de l’audit interne\n[Nb de questions] = 20',
              },
            ],
          },
        ],
      },
    ],
  },
];

export const MISSION_STEPS_GUIDE: MissionStepWalkthrough[] = [
  {
    id: 'step-carto',
    phase: 'Phase de préparation',
    stepNumber: '01',
    title: 'Cartographie des risques de la mission',
    norme: 'Norme 13.2 — Évaluation des risques dans le cadre de la mission',
    objectifMetier:
      'Identifier les zones où les erreurs ou détournements sont les plus probables (ex : encaissements en espèces, inventaires physiques) et calculer leur criticité (Probabilité × Impact).',
    colonnesParDefaut: ['no', 'Domaine', 'risque', 'probabilité', 'impact', 'criticité'],
    commandeManuelle:
      '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie caisse\n[Modele] : operationnel, risque, probabilité, impact, criticité\n[Nb de lignes] = 30',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de préparation → Cartographie des risques → Normal ou Avancé',
    screenshot: '/assets/aistudio/CARTO_A_dde7b2be.png',
    conseilPratique:
      'Commencez toujours par cette étape : les risques classés en orange ou rouge orienteront directement votre programme de travail.',
  },
  {
    id: 'step-rci',
    phase: 'Phase de préparation',
    stepNumber: '02',
    title: 'Référentiel de contrôle interne',
    norme: 'Normes 9.1, 9.3 et 13.4 — Critères d’évaluation',
    objectifMetier:
      'Définir pour chaque tâche clé quel est l’objectif de contrôle et quel contrôle clé doit exister dans l’entreprise pour maîtriser le risque.',
    colonnesParDefaut: ['no', 'Processus', 'Tache clé', 'objectif de contrôle', 'risques', 'contrôles clé'],
    commandeManuelle:
      '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Referentiel de controle interne\n[Modele] : Processus, Tache clé, objectif de contrôle, risques, contrôles clé\n[Nb de lignes] = 30',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de préparation → Référentiel de contrôle interne',
    screenshot: '/assets/aistudio/capture-page-20260513-145843_fe522c02.png',
    conseilPratique:
      'Si vous avez un manuel des procédures client en PDF ou Word, joignez-le et utilisez le Mode Document pour comparer l’existant aux bonnes pratiques.',
  },
  {
    id: 'step-prg',
    phase: 'Phase de préparation',
    stepNumber: '03',
    title: 'Programme de travail',
    norme: 'Norme 13.6 — Programme de travail',
    objectifMetier:
      'Traduire les risques en tests concrets à réaliser sur le terrain, en précisant les pièces justificatives à demander aux audités.',
    colonnesParDefaut: ['no', 'Point de controle', 'Risque', 'Contrôle audit', 'document'],
    commandeManuelle:
      '[Command] = Programme de travail\n[Processus] = inventaire de caisse\n[Modele] : Point de controle, Risque, Contrôle audit, document\n[Directive] = Cibler uniquement les opérations d’inventaire de caisse en priorité\n[Nb de lignes] = 20',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de préparation → Programme de travail → Avancé',
    screenshot: '/assets/aistudio/PRG_A1_bc9763b8.png',
    conseilPratique:
      'Utilisez la variable [Directive] pour concentrer les 20 lignes sur un point sensible précis (ex : double signature sur les PV de caisse).',
  },
  {
    id: 'step-couverture',
    phase: 'Phase de réalisation',
    stepNumber: '04',
    title: 'Feuille de couverture (Feuille de test)',
    norme: 'Norme 14.6 — Documentation relative à la mission',
    objectifMetier:
      'Documenter chaque test ligne par ligne : comparer le solde comptable au justificatif physique, calculer l’écart, pointer les contrôles (CTR 1, CTR 2, CTR 3) et conclure.',
    colonnesParDefaut: ['no', 'compte', 'libelle', 'solde BG', 'Solde Pv inventaire', 'Ecart', 'Assertion', 'CTR 1..3', 'Description', 'Conclusion'],
    commandeManuelle:
      '[Command] = Couverture\n[Processus] = Sécurité trésorerie\n[Contrôle] = Vérifier l’exhaustivité des inventaires de caisse\n[Modele de test] = no, compte, site, libelle, solde BG, Solde Pv inventaire\n[Nb de lignes] = 15\n[Demo] = Activate',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de réalisation → Feuille couverture → Demo ou Normal',
    screenshot: '/assets/aistudio/COUVERTURE_A01_bdf834e7.png',
    conseilPratique:
      'Règle d’or du contrôle : si Écart = 0 et tous les pointages sont « + », l’Assertion reste vide et la Conclusion est « Satisfaisant ». Dès qu’il y a un « - », indiquez l’assertion touchée (Validité, Exhaustivité, Évaluation).',
  },
  {
    id: 'step-frap',
    phase: 'Phase de conclusion',
    stepNumber: '05',
    title: 'Rédaction des FRAP',
    norme: 'Norme 14.3 — Évaluation des constats',
    objectifMetier:
      'Transformer chaque anomalie relevée en une Feuille de Révélation et d’Analyse de Problème complète : Intitulé, Observation, Constat factuel, Risque et Recommandation.',
    colonnesParDefaut: ['Etape', 'Norme', 'Intitule', 'Observation', 'Constat', 'Risque', 'Recommandation'],
    commandeManuelle:
      '[Command] = /Frap\n[Processus] = Elaboration des rapprochements bancaires\n[Assertion] = validité, formalisation\n[Anomalie] = les rapprochements bancaires ne sont pas vérifiés par le DAF\n[Constat] = inexistence de rapprochements bancaires signés pour les mois de juin à décembre 2025',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de conclusion → Frap → Normal',
    screenshot: '/assets/aistudio/FRAP_A_e3050593.png',
    conseilPratique:
      'Donnez des faits précis dans [Constat] (période exacte, montant en FCFA, nombre de pièces manquantes) : la qualité de la recommandation générée en dépend directement.',
  },
  {
    id: 'step-synthese-rapport',
    phase: 'Phase de conclusion',
    stepNumber: '06',
    title: 'Synthèse, Rapport Provisoire, Rapport Final & Suivi',
    norme: 'Normes 14.2, 14.5, 15.1 & 15.2',
    objectifMetier:
      'Consolider toutes vos FRAP en un seul tableau, éditer le rapport provisoire pour recueillir les commentaires de l’audité, publier le rapport final et suivre les plans d’action.',
    colonnesParDefaut: ['no', 'Intitule', 'Observation', 'Constat', 'Risque', 'Recommandation', 'Commentaire audité'],
    commandeManuelle:
      '[Command] = Table_Template\n[Node] = Frap   (puis Synthèse → Rapport provisoire → Rapport final)',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de conclusion → Synthèse des Frap / Rapport provisoire / Rapport final',
    screenshot: '/assets/aistudio/Rapport_final_9d01edc1.png',
    conseilPratique:
      'En mode Normal, il suffit de lancer Table_Template avec le bon [Node] pour passer automatiquement d’une étape à la suivante sans ressaisir vos constats.',
  },
  {
    id: 'step-revision-lead',
    phase: 'E-Révision',
    stepNumber: '07',
    title: 'Lead Balance SYSCOHADA & Revue Analytique',
    norme: 'Normes 9.1, 14.6 & ISA 520',
    objectifMetier:
      'Importer vos balances N et N-1 pour générer instantanément les sections du Bilan et du Compte de Résultat SYSCOHADA révisé, calculer les variations (%) et cibler les comptes à tester.',
    colonnesParDefaut: ['N°', 'Compte', 'Libellé compte', 'Solde N (FCFA)', 'Solde N-1 (FCFA)', 'Variation valeur', 'Variation %', 'X-Ref'],
    commandeManuelle: 'Lead_balance = Activate\npuis : [Command] = Leadsheet\n[Processus] = Trésorerie\n[Données de base] = pièce jointe',
    cheminDemarrer: 'Démarrer → E-revision → Revue analytique → Lead balance / Leadsheet / Revue analytique générale',
    screenshot: '/assets/aistudio/LEAD_BALANCE_A_090a6845.png',
    conseilPratique:
      'Les comptes nouveaux apparus en N sans solde N-1 sont isolés automatiquement dans une section dédiée pour attirer votre attention.',
  },
];
