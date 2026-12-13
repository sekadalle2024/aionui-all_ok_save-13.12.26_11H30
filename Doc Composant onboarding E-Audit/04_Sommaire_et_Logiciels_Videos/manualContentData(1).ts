export interface BesoinLogicielRow {
  besoin: string;
  logiciel: string;
  usageCle: string;
}

export interface ModeComparisonRow {
  mode: string;
  question: string;
  ajoute: string;
  usage: string;
}

export interface ModeChoiceRule {
  situation: string;
  modeConseille: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CommonMistakeItem {
  title: string;
  badExample?: string;
  goodPractice: string;
}

export interface VariableEssentialRow {
  variable: string;
  role: string;
  exemple: string;
}

export interface GuideVarRow {
  variable: string;
  role: string;
  exemple?: string;
}

export interface MissionPhaseDetailedStep {
  id: string;
  partRef: string;
  phase:
    | 'Phase de préparation (Partie 4)'
    | 'Phase de réalisation (Partie 5)'
    | 'Phase de conclusion (Partie 6)';
  title: string;
  norme: string;
  objectif: string;
  situationTerrain: string;
  commandeNormale: string;
  commandeAvancee?: string;
  explications: string[];
  erreurAEviter: string;
  astuceExpert: string;
  ceQuIlFautRetenir: string;
  exercice?: {
    enonce: string;
    solution: string;
  };
  screenshot: string;
  cheminDemarrer: string;
}

export interface RevisionCycleTests {
  code: string;
  cycle: string;
  referenceLevel3: string;
  tests: Array<{ ref: string; label: string }>;
}

export interface JuniorWeekPlan {
  week: string;
  mode: string;
  objectif: string;
  livrable: string;
}

export const BESOIN_LOGICIEL_TABLE: BesoinLogicielRow[] = [
  {
    besoin: 'Conduire une mission d’audit interne complète',
    logiciel: 'E-audit pro',
    usageCle: '1 000 contrôles · 3 phases · 15 étapes CRIPP',
  },
  {
    besoin: 'Faire de la surveillance permanente (niveaux 1 et 2)',
    logiciel: 'E-surveillance permanente (E-contrôle interne)',
    usageCle: '1 200 contrôles · Rapports Word/PDF · Suivi agences',
  },
  {
    besoin: 'Construire la cartographie des risques',
    logiciel: 'E-cartographie',
    usageCle: 'Jusqu’à 1 000 risques · Criticité & plan d’action en 1 min',
  },
  {
    besoin: 'Établir le plan annuel d’audit',
    logiciel: 'E-audit manager (E-audit plan)',
    usageCle: 'Import Excel · Normes 2010 & 9.4 · Priorisation en 1 min',
  },
  {
    besoin: 'Réviser les comptes, auditer la comptabilité',
    logiciel: 'E-audit révision',
    usageCle: '25 cycles · 253 feuilles · Lead Balance & Revue temps réel',
  },
  {
    besoin: 'Préparer l’examen CIA en français',
    logiciel: 'E-CIA exam',
    usageCle: 'Cours synthétisés Parties 1, 2 & 3 · 3 000 Q&R',
  },
];

export const MODE_MATRIX_TABLE: ModeComparisonRow[] = [
  {
    mode: 'Normal',
    question: 'Je veux le résultat standard, vite',
    ajoute: 'Rien : commande simple par défaut (30 lignes)',
    usage: 'Automatisation classique prête à l’emploi',
  },
  {
    mode: 'Avancé',
    question: 'Je veux ajouter mes propres critères',
    ajoute: '[Variable 1] et [Variable 2] + [Modele], [Directive], [Extension]',
    usage: 'Cibler un risque critique, un périmètre ou des colonnes sur mesure',
  },
  {
    mode: 'Document',
    question: 'J’ai 1 ou 2 documents courts à exploiter',
    ajoute: '[Router] = Document (ou [Document] = activate)',
    usage: 'Max 2 docs, < 100 lignes Excel, < 3 à 5 pages Word/PDF',
  },
  {
    mode: 'Database',
    question: 'J’ai de nombreux documents volumineux',
    ajoute: '[Router] = Database + [User_id] + [Database]',
    usage: 'Exploiter manuels complets, balances ou rapports archivés',
  },
  {
    mode: 'Demo',
    question: 'Je veux voir une feuille déjà remplie pour m’entraîner',
    ajoute: '[Demo] = Activate',
    usage: 'Cas 1 (audit/contrôle interne) & Cas 2 (révision comptable) avec tableau logique',
  },
  {
    mode: 'Papier de travail',
    question: 'Je veux un papier de travail complet (E-revision)',
    ajoute: '[Papier de travail], [Schéma de calcul], [Signature worksheet], [Totalisation], [Revue manger], [Legendes]',
    usage: 'Dossier prêt pour la revue du manager / commissaire aux comptes',
  },
  {
    mode: 'Methodo audit / revision',
    question: 'Je veux comprendre comment faire à la main',
    ajoute: '[Methodo audit] : Activate (ou [Methodo revision])',
    usage: 'Explique la démarche manuelle en 4 étapes derrière le livrable',
  },
  {
    mode: 'Guide des commandes',
    question: 'Je ne comprends pas une variable',
    ajoute: '[Guide des commandes] : Activate',
    usage: 'Détaille chaque variable de la commande et leurs corrélations',
  },
  {
    mode: 'Manuel',
    question: 'Je veux piloter moi-même (Réunion de clôture)',
    ajoute: '[Mode] = Manuel',
    usage: 'Rédaction libre guidée de la réunion de clôture',
  },
];

export const MODE_CHOICE_HELP: ModeChoiceRule[] = [
  { situation: 'Première utilisation du logiciel', modeConseille: 'Guide des commandes, puis Normal' },
  { situation: 'Besoin d’un livrable rapide', modeConseille: 'Normal' },
  { situation: 'Vous voulez imposer vos colonnes, un périmètre ou un risque précis', modeConseille: 'Avancé' },
  { situation: 'Vous avez un manuel de procédures ou un tableau court', modeConseille: 'Document (<= 2 docs, < 100 lignes)' },
  { situation: 'Vous avez une base de documents volumineux à réutiliser', modeConseille: 'Database' },
  { situation: 'Formation d’un auditeur junior', modeConseille: 'Demo et Methodo' },
  { situation: 'Vous voulez comprendre la méthode derrière le résultat', modeConseille: 'Methodo audit / Methodo revision' },
  { situation: 'Vos feuilles de test sont à moitié remplies avant revue', modeConseille: 'Variable [Revue] = Activate' },
];

export const GUIDE_FREQUENT_MISTAKES: CommonMistakeItem[] = [
  {
    title: '1. Processus trop vague',
    badExample: '[Processus] = trésorerie',
    goodPractice: 'Écrivez précisément : [Processus] = sorties de caisse du siège ou inventaire de caisse.',
  },
  {
    title: '2. Colonnes imposées sans le vouloir via [Modele]',
    badExample: 'Remplir [Modele] avec 1 ou 15 colonnes au hasard',
    goodPractice:
      'Dès que [Modele] est rempli, le logiciel n’utilise strictement que ces colonnes (visez 4 à 7 colonnes). Laissez vide pour garder les colonnes standards ou utilisez [Extension] pour en ajouter.',
  },
  {
    title: '3. Documents trop longs en Mode Document',
    badExample: 'Joindre un manuel de 40 pages avec [Router] = Document',
    goodPractice:
      'Limites strictes du Mode Document : 2 fichiers max, < 100 lignes Excel, < 3 à 5 pages Word/PDF. Au-delà, passez en Mode Database.',
  },
  {
    title: '4. Oublier [Etape précédente]',
    badExample: 'Générer le Référentiel CI ou le Programme sans citer l’étape précédente',
    goodPractice: 'Indiquez toujours [Etape précédente] pour préserver la cohérence de la chaîne CRIPP.',
  },
  {
    title: '5. Écrire CTR3 sans espace au lieu de CTR 3',
    badExample: '[CTR X] : CTR3 (ou coller CTR7)',
    goodPractice:
      'Gardez toujours un espace entre CTR et le chiffre (ex : [CTR X] = 5 génère CTR 1 à CTR 5), ou utilisez [CTR X] = contrôle.',
  },
  {
    title: '6. Garder les valeurs d’exemple du menu Démarrer',
    badExample: 'Laisser [Variable 1] = Contenu de [Variable 1], ohada ou workspace_02',
    goodPractice:
      'Remplacez systématiquement les valeurs d’exemple par votre contexte, votre identifiant et votre espace réel.',
  },
  {
    title: '7. Diffuser sans relecture professionnelle',
    badExample: 'Envoyer directement un rapport provisoire ou final Word sans vérification',
    goodPractice:
      'Le logiciel accélère la mise en forme et la rédaction, mais le jugement, les preuves terrain et la relecture de l’auditeur restent obligatoires.',
  },
];

export const GUIDE_FAQ: FaqItem[] = [
  {
    question: 'Dois-je apprendre les commandes par cœur ?',
    answer:
      'Non. Le bouton « Démarrer » sous la zone de saisie affiche la commande modèle prête à adapter pour chaque logiciel, étape et mode (> 900 modes intégrés).',
  },
  {
    question: 'Comment trouver la bonne étape en moins de 30 secondes ?',
    answer:
      'Posez-vous trois questions : 1) Dans quel logiciel suis-je ? 2) Où en est ma mission (préparation, réalisation, conclusion) ? 3) Quel document je veux obtenir ? Le nom de l’étape correspond exactement au nom du livrable.',
  },
  {
    question: 'Quelle différence entre une phase et une étape ?',
    answer:
      'La phase est une grande période de la mission (ex : Phase de préparation, Planification). Les étapes en sont les sous-menus qui produisent un livrable précis (cartographie des risques, programme de travail, feuille de couverture, FRAP…).',
  },
  {
    question: 'Puis-je modifier le résultat généré ?',
    answer:
      'Oui. Tous les tableaux et rapports peuvent être copiés, relus, ajustés et exportés en format Word modifiable ou en PDF figé.',
  },
  {
    question: 'Je ne vois pas tous les logiciels dans mon menu Démarrer.',
    answer:
      'Le menu Démarrer affiche uniquement les logiciels inclus dans votre abonnement actif ou votre acquisition définitive.',
  },
  {
    question: 'Où trouver plus d’aide ou contacter l’éditeur ?',
    answer:
      'Activez d’abord le mode Guide des commandes dans l’étape souhaitée, consultez le Guide PDF officiel, ou contactez le support WhatsApp au +225 05 44 13 07 98 (ohada.save@gmail.com).',
  },
];

export const PART3_ESSENTIAL_VARIABLES: VariableEssentialRow[] = [
  {
    variable: '[Command]',
    role: 'Ce que vous demandez au logiciel : Etape de mission, /Cartographie des risques, Programme de travail, Couverture, /Frap, etc.',
    exemple: '[Command] = Programme de travail',
  },
  {
    variable: '[Processus]',
    role: 'Le sujet audité. Plus vous êtes précis, plus le résultat est opérationnel.',
    exemple: '[Processus] = inventaire de caisse',
  },
  {
    variable: '[Modele]',
    role: 'Liste exacte des colonnes du tableau séparées par des virgules. Vide = colonnes par défaut ; rempli = uniquement ces colonnes.',
    exemple: '[Modele] : Point de controle, Risque, assertion, document',
  },
  {
    variable: '[Nb de lignes]',
    role: 'Nombre de lignes du tableau principal (30 par défaut). Bon repère : 20 à 40 lignes.',
    exemple: '[Nb de lignes] = 20',
  },
  {
    variable: '[Extension]',
    role: 'Ajoute 1 ou 2 colonnes en plus des colonnes standards sans réécrire tout le modèle.',
    exemple: '[Extension] = objectif de controle, document',
  },
  {
    variable: '[Directive]',
    role: 'Consigne libre qui oriente le ciblage et les priorités du résultat.',
    exemple: '[Directive] = Cibler uniquement les operations d’inventaire de caisse en priorite',
  },
  {
    variable: '[Integration]',
    role: 'Niveau d’intégration au reste de la mission (insertion vers les étapes suivantes ou Design/Implémentation).',
    exemple: '[Integration] = integration_min',
  },
  {
    variable: '[Matrice de criticite]',
    role: 'Grille de cotation des risques : numérique (5 niveaux) ou alphabétique (4 niveaux).',
    exemple: '[Matrice de criticite] = Matrice numerique - 5 niveau',
  },
  {
    variable: '[Contexte de base]',
    role: 'Informations de départ que vous fournissez (résultats d’une étape précédente comme le Design, données de votre entreprise).',
    exemple: '[Contexte de base] : Résultats des tests de design sur les rapprochements bancaires',
  },
];

export const GUIDE_VARS_BASE: GuideVarRow[] = [
  { variable: '[Command]', role: 'Dit au logiciel quelle étape produire', exemple: 'Programme de travail, /Cartographie des risques, /Frap, Couverture' },
  { variable: '[Processus]', role: 'Le sujet de votre mission. Plus il est précis, plus le résultat est pertinent', exemple: 'rapprochements bancaires, inventaire de caisse, sécurité trésorerie' },
  { variable: '[Etape précédente]', role: 'L’étape déjà réalisée, dont le logiciel tient compte pour garder la cohérence', exemple: 'Cartographie des risques' },
  { variable: '[Etape de mission]', role: 'Le nom de l’étape à générer', exemple: 'Référentiel de contrôle interne' },
  { variable: '[Nb de lignes]', role: 'Le nombre de lignes du tableau principal (30 par défaut sans précision)', exemple: '30, 40' },
];

export const GUIDE_VARS_PERSO: GuideVarRow[] = [
  { variable: '[Modele]', role: 'Liste exacte des colonnes du tableau. Si vide : colonnes habituelles ; si rempli : strictement celles-là', exemple: 'Point de contrôle, Risque, assertion, anomalies courantes, document' },
  { variable: '[Extension]', role: 'Des colonnes à ajouter en plus des colonnes obligatoires', exemple: 'objectif de contrôle, document' },
  { variable: '[Directive]', role: 'Une consigne libre pour orienter le contenu', exemple: 'Cibler uniquement les opérations d’inventaire de caisse en priorité' },
  { variable: '[Matrice de criticite]', role: 'Le type d’échelle pour coter les risques', exemple: 'Matrice numérique – 5 niveaux, Matrice alphabétique – 4 niveaux' },
  { variable: '[Integration]', role: 'Prépare le résultat pour qu’il s’enchaîne avec l’étape suivante ou un autre logiciel', exemple: 'integration_min, Design, Implementation_cartographie' },
  { variable: '[Contexte de base]', role: 'Des informations de départ que le logiciel doit utiliser (résultats d’un test précédent)', exemple: 'Résultats du test de design' },
  { variable: '[Variable 1], [Variable 2]', role: 'Vos propres variables (ajoutées automatiquement par le mode Avancé)', exemple: '[Risque critique] = vol, fraude' },
];

export const GUIDE_VARS_COUVERTURE: GuideVarRow[] = [
  { variable: '[Contrôle]', role: 'Le contrôle que la feuille doit vérifier (formulé comme une phrase d’action)' },
  { variable: '[Modele de test]', role: 'Les colonnes de données de gauche avant Écart (no, compte, site, libellé, solde BG, solde PV…). Si vous fournissez vos données, leurs colonnes et valeurs sont reprises' },
  { variable: '[Nature de test]', role: 'Nature du calcul : Validation, Mouvement, Rapprochement, Séparation (écart en jours), Estimation (montant × taux)' },
  { variable: '[CTR X]', role: 'Nombre de colonnes de contrôles numérotés (CTR 1, CTR 2…). Défaut : 3. Toujours mettre un espace (CTR 7). Avec [CTR X] = contrôle : affiche les libellés complets' },
  { variable: '[Echantillon]', role: 'Vos données réelles à placer dans les colonnes de données de test. Conserve vos en-têtes s’ils existent' },
  { variable: '[Revue]', role: 'Avec Activate : complète toutes les cellules vides (assertion, pointage, description, conclusion) de façon cohérente avant la revue du manager' },
  { variable: '[Demo]', role: 'Avec Activate : remplit la feuille avec des exemples et un tableau d’explication logique ligne par ligne' },
  { variable: '[test] et [reference]', role: 'Code et nom du test dans E-revision (ex : AA040, Rapprochements)' },
  { variable: '[Niveau de risque R] et [Assertion]', role: 'Matrice de contrôle des comptes (R = 1, 2 ou 3) : plus R est élevé, plus les assertions testées sont nombreuses' },
];

export const GUIDE_VARS_FRAP: GuideVarRow[] = [
  { variable: '[Assertion]', role: 'Ce qui est mis en cause : validité, exhaustivité, formalisation…' },
  { variable: '[Anomalie]', role: 'L’écart ou l’insuffisance constatée (le problème de contrôle, en une phrase simple)' },
  { variable: '[Constat]', role: 'Les faits précis qui prouvent l’anomalie (dates, pièces, volumes, montants)' },
];

export const GUIDE_VARS_SPECIAUX: GuideVarRow[] = [
  { variable: '[Router] = Document', role: 'Active le mode Document (vos fichiers joints dans le Chat : max 2 docs, < 100 lignes Excel, < 3–5 pages)' },
  { variable: '[Router] = Database', role: 'Active le mode Database (votre base de documents volumineux ou récurrents)' },
  { variable: '[User_id] et [Database]', role: 'Identifient votre espace personnel. Remplacez toujours ohada / workspace_02 par vos valeurs réelles' },
  { variable: '[Methodo audit] : Activate', role: 'Explique la méthode manuelle en 4 étapes derrière le livrable' },
  { variable: '[Guide des commandes] : Activate', role: 'Explique en détail chaque variable de la commande et ses corrélations' },
  { variable: '[Pièces jointes]', role: 'Les étapes précédentes à reprendre dans les étapes de conclusion (mode Avancé)' },
];

export const MISSION_DETAILED_PARTS_4_TO_6: MissionPhaseDetailedStep[] = [
  // ================= PARTIE 4 (7 étapes) =================
  {
    id: 'p4-1-collecte',
    partRef: 'Partie 4.1',
    phase: 'Phase de préparation (Partie 4)',
    title: 'Collecte documentaire',
    norme: '13.1 Collecte initiale',
    objectif: 'À lister les documents à demander à l’entité auditée, avant même de la rencontrer.',
    situationTerrain:
      'Vous allez auditer les rapprochements bancaires d’une filiale à Abidjan. Avant la réunion d’ouverture, vous voulez savoir quels documents demander : procédures, états de rapprochement, relevés bancaires, organigramme de la direction financière.',
    commandeNormale:
      '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Collecte documentaire\n[Modele] : Processus, document, Direction, operationnel\n[Nb de lignes] = 30',
    explications: [
      '[Command] = Etape de mission : vous demandez la production d’une étape de la mission.',
      '[Etape précédente] = Cartographie des risques : l’étape qui vient juste avant pour aligner la collecte sur les risques.',
      '[Etape de mission] = Collecte documentaire : nom exact du menu.',
      '[Modele] : 4 colonnes précises — le processus, le document attendu, la direction détentrice et l’opérationnel responsable.',
      '[Nb de lignes] = 30 documents ciblés.',
    ],
    erreurAEviter: 'Demander une liste trop longue (200 lignes) qui décourage les audités. Gardez les documents qui servent vraiment votre mission.',
    astuceExpert: 'En mode Document, donnez au logiciel votre dernière procédure interne : la liste des documents reprendra les noms réels utilisés dans l’entreprise.',
    ceQuIlFautRetenir: 'Une bonne collecte documentaire fait gagner du temps à toute la mission.',
    screenshot: '/assets/aistudio/Questionnaire_CI_66f07361.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de préparation → Collecte documentaire → Normal',
  },
  {
    id: 'p4-2-qpc',
    partRef: 'Partie 4.2',
    phase: 'Phase de préparation (Partie 4)',
    title: 'Questionnaire de prise de connaissance (QPC)',
    norme: '9.1 Compréhension du domaine',
    objectif: 'Obtenir les questions à poser en entretien pour comprendre comment le processus fonctionne réellement.',
    situationTerrain:
      'Après avoir lu les documents collectés à l’étape 4.1, vous préparez vos entretiens avec le chef comptable et le trésorier pour comprendre comment s’exécutent les tâches au quotidien.',
    commandeNormale:
      '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Collecte documentaire\n[Etape de mission] = Questionnaire prise de connaissance\n[Modele] : Processus, sous processus, Questionnaire de prise de connaissance\n[Nb de lignes] = 30',
    explications: [
      'La variable [Etape précédente] indique « Collecte documentaire » car vous posez vos questions après avoir lu les pièces déjà obtenues : les questions sont plus précises.',
      'Colonnes recommandées : processus, sous-processus, question. Vous pouvez ajouter la colonne « Interlocuteur » avec [Extension] = Interlocuteur.',
    ],
    erreurAEviter: 'Poser des questions fermées qui appellent seulement « oui » ou « non ». Une bonne question commence par « Comment », « Qui », « Quand ».',
    astuceExpert: 'Ajoutez [Extension] = Interlocuteur pour répartir directement vos questions entre le caissier, le chef comptable et le DAF.',
    ceQuIlFautRetenir: 'Le QPC transforme votre lecture documentaire en guide d’entretien structuré.',
    exercice: {
      enonce: 'Écrivez la commande pour un questionnaire sur la gestion de la petite caisse. Quel nom donnez-vous à [Processus] ?',
      solution:
        '[Command] = Etape de mission\n[Processus] = gestion de la petite caisse\n[Etape précédente] = Collecte documentaire\n[Etape de mission] = Questionnaire prise de connaissance\n[Modele] : Processus, sous processus, Questionnaire de prise de connaissance\n[Extension] = Interlocuteur\n[Nb de lignes] = 30',
    },
    screenshot: '/assets/aistudio/Questionnaire_CI_66f07361.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de préparation → Questionnaire prise de connaissance → Normal',
  },
  {
    id: 'p4-3-carto-processus',
    partRef: 'Partie 4.3',
    phase: 'Phase de préparation (Partie 4)',
    title: 'Cartographie des processus',
    norme: '9.1 & 13.3 Périmètre et processus',
    objectif: 'Décrire le processus en Cycle, Processus, Sous-processus et Opérations élémentaires.',
    situationTerrain:
      'Vous décomposez les rapprochements bancaires pour disposer d’une chaîne claire : Cycle Trésorerie → Rapprochements bancaires → Réception des relevés, saisie, rapprochement, validation.',
    commandeNormale:
      '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Questionnaire prise de connaissance\n[Etape de mission] = Cartographie des processus\n[Modele] : Cycle, Processus, sous processus, operations\n[Nb de lignes] = 30',
    explications: [
      'Chaque ligne place le processus dans son Cycle (ex : Trésorerie), puis le découpe en sous-processus (réception des relevés, saisie, pointage, validation) et en opérations concrètes.',
      'Ce découpage est la base de tout le reste : risques, contrôles clés et tests.',
    ],
    erreurAEviter: 'Sauter le découpage en opérations : un risque posé sur un bloc trop gros reste impossible à auditer précisément.',
    astuceExpert: 'Si votre entreprise a un manuel de procédures, utilisez le mode Document pour que le découpage suive les étapes réelles.',
    ceQuIlFautRetenir: 'La cartographie des processus structure toute la suite de la préparation.',
    screenshot: '/assets/ressources/CARTO_E.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de préparation → Cartographie des processus → Normal',
  },
  {
    id: 'p4-4-carto-risques',
    partRef: 'Partie 4.4',
    phase: 'Phase de préparation (Partie 4)',
    title: 'Cartographie des risques & Matrice de criticité',
    norme: '13.2 Évaluation des risques dans le cadre de la mission',
    objectif: 'Évaluer les risques avec la probabilité, l’impact et la criticité, et choisir votre matrice (4 ou 5 niveaux).',
    situationTerrain:
      'Sur la sécurité de la trésorerie : risques de vol de fonds en caisse, d’écart de caisse non justifié, de détournement par un caissier, d’absence de plafond de caisse.',
    commandeNormale:
      '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie\n[Nb de lignes] = 30',
    commandeAvancee:
      '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie\n[Modele] : operationnel, risque, évaluation risque, probabilité, impact, controle audit\n[Matrice de criticite] = Matrice numerique - 5 niveau\n[Integration] = integration_min\n[Nb de lignes] = 40',
    explications: [
      'La probabilité dit « à quelle fréquence le risque peut arriver », l’impact dit « quelle gravité si cela arrive ». La criticité combine les deux : plus elle est haute, plus le risque est prioritaire.',
      'Choisir sa matrice : numérique (1 à 5 : Matrice numerique - 5 niveau) ou alphabétique (A, B, C, D : Matrice alphabetique - 4 niveau). Utilisez celle déjà en vigueur dans votre entreprise pour qu’elle soit lisible par la direction.',
    ],
    erreurAEviter: 'Changer de grille de matrice en cours de mission.',
    astuceExpert: 'En mode Avancé, demandez 40 lignes avec [Integration] = integration_min pour préparer directement l’étape du programme de travail.',
    ceQuIlFautRetenir: 'Plus la criticité est haute, plus le risque doit être contrôlé en priorité.',
    screenshot: '/assets/ressources/B1.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de préparation → Cartographie des risques → Normal ou Avancé',
  },
  {
    id: 'p4-5-rci',
    partRef: 'Partie 4.5',
    phase: 'Phase de préparation (Partie 4)',
    title: 'Référentiel de contrôle interne (RCI-001)',
    norme: 'Normes 9.1, 9.3 & 13.4 Critères d’évaluation',
    objectif: 'Définir ce qu’un bon contrôle interne devrait contenir pour chaque tâche clé du processus.',
    situationTerrain:
      'Avant de partir évaluer les pratiques d’une filiale, vous établissez l’étalon théorique des tâches clés, objectifs de contrôle, risques associés et contrôles clés attendus.',
    commandeNormale:
      '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Referentiel de controle interne\n[Modele] : Processus, Tache clé, objectif de contrôle, risques, contrôles clé\n[Nb de lignes] = 30',
    explications: [
      'Répond à la question : « Qu’est-ce qu’un bon contrôle interne devrait contenir pour ce processus ? ».',
      'Pour chaque tâche clé, vous obtenez l’objectif de contrôle, le risque associé et le contrôle clé attendu, qui sert ensuite de point de comparaison avec le terrain.',
    ],
    erreurAEviter: 'Confondre le contrôle clé (dispositif interne de l’entreprise) avec le test que réalisera l’auditeur.',
    astuceExpert: 'Demandez 30 lignes, puis gardez les 15 à 20 plus pertinentes pour votre mission.',
    ceQuIlFautRetenir: 'Le RCI fixe les critères officiels de la norme 13.4 avant le passage aux tests.',
    screenshot: '/assets/aistudio/capture-page-20260513-145843_fe522c02.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de préparation → Référentiel de contrôle interne → Normal',
  },
  {
    id: 'p4-6-orientation',
    partRef: 'Partie 4.6',
    phase: 'Phase de préparation (Partie 4)',
    title: 'Rapport d’orientation',
    norme: 'Norme 13.3 Objectifs et périmètre de la mission',
    objectif: 'Décliner les objectifs généraux de contrôle interne en objectifs spécifiques vérifiables.',
    situationTerrain:
      'Vous présentez à la direction votre feuille de route : objectif général (« Les rapprochements bancaires sont fiables ») décliné en objectifs précis (« faits chaque mois », « signés par le DAF »).',
    commandeNormale:
      '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Referentiel de controle interne\n[Etape de mission] = Rapport d\'orientation\n[Modele] : Processus, Objectifs generaux de contrôle interne, Objectifs spécifiques\n[Nb de lignes] = 30',
    explications: [
      'Objectif général : ce que vous voulez vérifier en grand (ex : fiabilité des rapprochements bancaires).',
      'Objectifs spécifiques : les vérifications précises correspondantes (mensualité, signature du DAF, apurement des suspens).',
    ],
    erreurAEviter: 'Présenter des objectifs trop vagues qui ne guident pas la rédaction du programme de travail.',
    astuceExpert: 'Ce tableau est votre meilleur support en réunion d’ouverture pour faire valider le périmètre avec la direction.',
    ceQuIlFautRetenir: 'Le rapport d’orientation montre à la direction où vous allez porter vos efforts.',
    screenshot: '/assets/ressources/capture-page-20261203-140235.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de préparation → Rapport d’orientation → Normal',
  },
  {
    id: 'p4-7-programme',
    partRef: 'Partie 4.7',
    phase: 'Phase de préparation (Partie 4)',
    title: 'Programme de travail (Norme 13.6)',
    norme: '13.6 Programme de travail',
    objectif: 'Obtenir la liste des contrôles à faire sur le terrain, avec leurs risques, assertions et anomalies courantes.',
    situationTerrain:
      'Inventaire de caisse : le programme contiendra par exemple « Vérifier que le PV d’inventaire est signé par le caissier et son supérieur », avec risque, assertion et anomalie fréquente (écart non justifié, signature manquante).',
    commandeNormale:
      '[Command] = Programme de travail\n[Processus] = inventaire de caisse\n[Nb de lignes] = 25',
    commandeAvancee:
      '[Command] = Programme de travail\n[Processus] = inventaire de caisse\n[Modele] : Point de controle, Risque, assertion, anomalie courantes, document\n[Extension] = objectif de controle, document\n[Integration] = integration_min\n[Directive] = Cibler uniquement les operations d’inventaire de caisse en priorite\n[Nb de lignes] = 20',
    explications: [
      '[Extension] ajoute des colonnes en plus de celles du modèle (ici : objectif de controle, document).',
      '[Directive] est une consigne libre qui oriente tout le résultat pour rester focalisé sur l’inventaire de caisse et non toute la trésorerie.',
    ],
    erreurAEviter: 'Produire un programme trop long (150 contrôles génériques) impossible à exécuter dans le délai imparti.',
    astuceExpert: 'Ajoutez toujours la colonne « document » afin de savoir à l’avance quelle pièce réclamer sur le terrain.',
    ceQuIlFautRetenir: 'Chaque ligne du programme de travail donne naissance à une feuille de couverture en phase de réalisation.',
    exercice: {
      enonce: 'Réécrivez la commande Avancé pour une mission sur les avances de fonds au personnel, avec 15 lignes et une directive de votre choix.',
      solution:
        '[Command] = Programme de travail\n[Processus] = avances de fonds au personnel\n[Modele] : Point de controle, Risque, assertion, anomalie courantes, document\n[Extension] = objectif de controle\n[Integration] = integration_min\n[Directive] = Cibler le respect des plafonds d’avance et les délais d’apurement des justificatifs\n[Nb de lignes] = 15',
    },
    screenshot: '/assets/ressources/capture-page-20261203-140235.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de préparation → Programme de travail → Normal ou Avancé',
  },

  // ================= PARTIE 5 (4 étapes distinctes) =================
  {
    id: 'p5-1-couverture',
    partRef: 'Partie 5.1',
    phase: 'Phase de réalisation (Partie 5)',
    title: 'La feuille de couverture (Norme 14.6), [CTR X] & [Demo]',
    norme: '14.6 Documentation relative à la mission',
    objectif: 'Produire la feuille de test qui prouve le travail fait pour chaque contrôle, régler CTR 1..5 et utiliser [Demo].',
    situationTerrain:
      'Vous vérifiez l’exhaustivité des inventaires de caisse sur 15 agences : vous voulez comparer le solde de la Balance Générale (BG) au solde du PV d’inventaire avec 3 à 5 points de contrôle par ligne.',
    commandeNormale:
      '[Command] = Couverture\n[Processus] = Sécurité trésorerie\n[Contrôle] = Verifier l exhaustivite des inventaires de caisse\n[Modele de test] = no, compte, site, libelle, solde BG, Solde Pv inventaire\n[Nb de lignes] = 15',
    commandeAvancee:
      '[Command] = Couverture\n[Processus] = Sécurité trésorerie\n[Contrôle] = Verifier l exhaustivite des inventaires de caisse\n[Modele de test] = no, compte, site, libelle, solde BG, Solde Pv inventaire\n[CTR X] = 5\n[Nb de lignes] = 15\n[Demo] = Activate',
    explications: [
      '[Contrôle] : formulé comme une phrase d’action précise (« Verifier l exhaustivite des inventaires de caisse »).',
      '[Modele de test] : uniquement les colonnes de données placées avant les colonnes fixes (écart, assertion, pointage, conclusion).',
      '[CTR X] = 5 ajoute CTR 1 à CTR 5 (toujours un espace : « CTR 7 », jamais « CTR7 »). Avec [CTR X] = contrôle, les en-têtes affichent les libellés complets numérotés.',
      '[Demo] = Activate remplit la feuille avec des données d’exemple ET ajoute un tableau d’explication logique ligne par ligne.',
    ],
    erreurAEviter: 'Mettre dans [Modele de test] des colonnes de conclusion (écart, assertion, conclusion) : elles existent déjà automatiquement à droite ; ou formuler un contrôle vague (« vérifier la caisse »).',
    astuceExpert: 'Pour former un junior, lancez d’abord la feuille avec [Demo] = Activate afin qu’il voie comment les données mènent aux pointages et conclusions.',
    ceQuIlFautRetenir: 'La feuille de couverture est la preuve matérielle de votre travail d’audit selon la norme 14.6.',
    screenshot: '/assets/ressources/COUVERTURE_F.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de réalisation → Feuille couverture → Normal ou Demo',
  },
  {
    id: 'p5-2-lire-completer',
    partRef: 'Partie 5.2',
    phase: 'Phase de réalisation (Partie 5)',
    title: 'Lire & compléter une feuille de test en 4 blocs + Règle de cohérence',
    norme: '14.6 & 14.2 Documentation & Analyses',
    objectif: 'Maîtriser la lecture de gauche à droite (Données → Assertion → Pointage → Conclusion) et la règle de cohérence.',
    situationTerrain:
      'Sur le PV du 05/03/2024, le solde théorique est de 3 000 000 FCFA et le solde physique de 2 950 000 FCFA. L’écart est de 50 000 FCFA et les signatures ne sont pas conformes. La conclusion devient Non-satisfaisante et l’assertion porte sur l’exhaustivité ou l’évaluation selon la cause.',
    commandeNormale:
      'Lecture de gauche à droite en 4 blocs :\n1) Données de test + colonne Écart\n2) Assertion (validité, exhaustivité, comptabilisation, séparation des exercices, évaluation)\n3) Pointage dans les colonnes CTR (+ satisfaisant / - non satisfaisant / N/A non applicable)\n4) Conclusion (Satisfaisant / Non satisfaisant / Limitation / Non applicable)',
    explications: [
      'Règle de cohérence absolue : si l’écart est nul (0) ET que le test est satisfaisant, la colonne Assertion reste VIDE, les pointages portent « + » et la conclusion est « Satisfaisante ».',
      'Dès qu’un écart existe ou qu’un CTR échoue (-), l’assertion touchée doit être nommée (ex : Évaluation ou Validité) et la conclusion bascule en Non-satisfaisante.',
    ],
    erreurAEviter: 'Écrire une assertion dans la colonne Assertion alors que l’écart est nul et que la ligne est Satisfaisante.',
    astuceExpert: 'Contrôlez toujours la cohérence horizontale ligne par ligne avant de transmettre votre dossier au manager.',
    ceQuIlFautRetenir: 'Une feuille de test lisible relie sans ambiguïté chiffre, écart, pointage et conclusion.',
    screenshot: '/assets/aistudio/COUVERTURE_A01_bdf834e7.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de réalisation → Feuille couverture → Demo',
  },
  {
    id: 'p5-3-natures-test',
    partRef: 'Partie 5.3',
    phase: 'Phase de réalisation (Partie 5)',
    title: 'Les 5 Natures de test et leurs calculs automatiques d’écart',
    norme: '14.2 Analyses et vérifications arithmétiques',
    objectif: 'Faire calculer automatiquement l’écart par E-audit selon la nature du contrôle réalisé.',
    situationTerrain:
      'Un rapprochement entre le solde du grand livre et celui du PV d’inventaire de caisse relève du « Rapprochement », tandis que le recalcul d’une dotation avec un taux relève de l’« Estimation ».',
    commandeNormale:
      '[Command] = Couverture\n[Processus] = Contrôle de caisse / Stocks\n[Nature de test] = Rapprochement   (ou Validation / Mouvement / Séparation / Estimation)\n[Modele de test] = Colonne A, Colonne B ...\n[Nb de lignes] = 15',
    explications: [
      'Validation (3 colonnes + montant de référence D) : C = A + B ; Écart = C − D (reconstituer un total).',
      'Mouvement (A ouverture, B entrées, C sorties, E clôture BG) : D = A + B − C ; Écart = D − E.',
      'Rapprochement (deux sources A et B censées être égales) : C = A − B ; Écart = C.',
      'Séparation des exercices (deux dates A et B à comparer) : C = A − B (écart en jours) ; Écart = C.',
      'Estimation (base A × taux B comparé au comptabilisé D) : C = A × B ; Écart = C − D.',
    ],
    erreurAEviter: 'Choisir les colonnes dans le désordre : placez toujours les variables A, B, C dans l’ordre exact de la formule de gauche à droite.',
    astuceExpert: 'Choisissez la nature de test avant de choisir les colonnes : une fois la nature connue, les colonnes à prévoir viennent naturellement.',
    ceQuIlFautRetenir: 'Cinq formules couvrent la quasi-totalité des tests d’audit interne et d’audit comptable.',
    screenshot: '/assets/ressources/COUVERTURE_C.png',
    cheminDemarrer: 'Démarrer → E-audit pro / E-revision → Feuille de couverture → [Nature de test]',
  },
  {
    id: 'p5-4-echantillon-revue',
    partRef: 'Partie 5.4',
    phase: 'Phase de réalisation (Partie 5)',
    title: 'Fournir vos propres données ([Echantillon]) & Pré-revue ([Revue])',
    norme: '14.6 Documentation & Supervision en cours de mission',
    objectif: 'Injecter vos propres échantillons terrain en gardant vos en-têtes, puis pré-compléter les cellules vides avant revue manager.',
    situationTerrain:
      'Un auditeur junior a saisi les 5 PV d’inventaire du trimestre mais hésite sur les assertions et conclusions à reporter avant le passage du chef de mission.',
    commandeNormale:
      '[Command] = Couverture\n[Processus] = Inventaire physique de caisse\n[Contrôle] = Rapprocher le solde physique avec le solde théorique\n[Nature de test] = Rapprochement\n[Echantillon] = Date d’inventaire, Référence PV, Caissier, Solde Théorique (FCFA), Solde Physique (FCFA), Signatures Conformes (O/N)\n[Nb de lignes] = 5\n[Revue] = Activate',
    explications: [
      '[Echantillon] : place vos données réelles dans les colonnes de test et garde vos en-têtes exacts (sinon le logiciel en crée selon la nature des données). Les colonnes d’assertion, pointage et conclusion restent à compléter.',
      '[Revue] = Activate : complète automatiquement les cellules encore vides (assertion, pointage, description d’anomalie, conclusion) en restant cohérent avec ce qui a déjà été rempli, pour préparer la feuille avant la revue du manager.',
    ],
    erreurAEviter: 'Laisser des lignes partiellement vides avant la revue ou inclure des données nominatives inutiles si une référence suffit.',
    astuceExpert: 'Utilisez [Echantillon] avec vos en-têtes Excel exacts, puis vérifiez à la main les conclusions générées par [Revue] = Activate.',
    ceQuIlFautRetenir: '[Echantillon] importe votre réalité terrain ; [Revue] = Activate fiabilise la feuille avant la revue du manager.',
    exercice: {
      enonce: 'Prenez cinq PV d’inventaire de caisse réels (sans noms), fournissez-les en [Echantillon] et lancez la commande de couverture pour le contrôle « Rapprocher le solde physique avec le solde théorique ». Vérifiez ensuite que les conclusions sont cohérentes avec les écarts.',
      solution:
        '[Command] = Couverture\n[Processus] = Inventaire physique de caisse\n[Contrôle] = Rapprocher le solde physique avec le solde théorique\n[Nature de test] = Rapprochement\n[Echantillon] = Date d’inventaire, Référence PV, Solde Théorique (FCFA), Solde Physique (FCFA), Signatures Conformes\n[Nb de lignes] = 5\n[Revue] = Activate',
    },
    screenshot: '/assets/ressources/COUVERTURE_B.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de réalisation → Feuille couverture + [Echantillon] / [Revue]',
  },

  // ================= PARTIE 6 (6 étapes distinctes) =================
  {
    id: 'p6-1-frap',
    partRef: 'Partie 6.1',
    phase: 'Phase de conclusion (Partie 6)',
    title: 'Rédiger un FRAP (Norme 14.3) — Anomalie vs Constat',
    norme: '14.3 Évaluation des constats',
    objectif: 'Transformer une anomalie observée en fiche complète : constat, cause, conséquence, risque, recommandation.',
    situationTerrain:
      'En contrôlant les rapprochements bancaires, vous découvrez qu’aucun rapprochement signé n’existe pour les mois de juin à décembre 2025. Le DAF ne les a donc pas vérifiés.',
    commandeNormale:
      '[Command] = /Frap\n[Processus] = Elaboration des rapprochement bancaires\n[Assertion] = validité, formalisation\n[Anomalie] = les rapprochements bancaire ne sont pas verifié par le DAF\n[Constat] = inexistence de rapprochement bancaires signés pour les mois de juin a decembre 2025',
    explications: [
      '[Command] = /Frap : demande une Feuille de Révélation et d’Analyse de Problème.',
      '[Assertion] : ce qui est mis en cause (validité, formalisation…).',
      '[Anomalie] : le problème de contrôle formulé en une phrase simple (« non vérifiés par le DAF »).',
      '[Constat] : le fait précis observé avec la période (« aucun état signé de juin à décembre 2025 »).',
    ],
    erreurAEviter: 'Confondre anomalie et constat, ou donner un constat sans date ni chiffre.',
    astuceExpert: 'Comme on dit sur le terrain : si ce que vous avez entendu ne correspond pas aux documents, notez-le et gardez la preuve. Le FRAP vaut ce que valent vos preuves.',
    ceQuIlFautRetenir: 'Un bon FRAP est court, précis, daté et appuyé par une preuve.',
    screenshot: '/assets/ressources/FRAP_C.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de conclusion → Frap → Normal ou Methodo audit',
  },
  {
    id: 'p6-2-synthese',
    partRef: 'Partie 6.2',
    phase: 'Phase de conclusion (Partie 6)',
    title: 'Synthèse des FRAP (Norme 14.2)',
    norme: '14.2 Analyses et constats potentiels de la mission',
    objectif: 'Regrouper tous les FRAP de la mission dans un seul tableau de synthèse pour voir d’un coup les constats importants.',
    situationTerrain:
      'Vous avez rédigé plusieurs FRAP durant la mission (caisse, rapprochements, avances) et souhaitez les consolider sans rien ressaisir.',
    commandeNormale: '[Command] = Table_Template\n[Node] = Frap',
    commandeAvancee:
      '[Command] = /Table synthese\n[Command Manuel] = Étape mission\n[Étape précédente] = Frap\n[Étape mission] = Synthèse des Frap\n[Modèle] = \n[Pièces jointes] = Frap de la mission',
    explications: [
      'En mode Normal, la ligne [Node] = Frap indique directement à partir de quelle étape le logiciel construit la synthèse sans rien avoir à joindre.',
      'En mode Avancé (/Table synthese), [Pièces jointes] indique quels FRAP servent de base. Laissez [Modèle] vide pour conserver les colonnes habituelles.',
    ],
    erreurAEviter: 'Réécrire manuellement un tableau Word de synthèse au lieu d’utiliser Table_Template avec [Node] = Frap.',
    astuceExpert: 'Vérifiez que toutes vos fiches FRAP de la mission sont validées dans le fil avant de lancer la Synthèse.',
    ceQuIlFautRetenir: 'La Synthèse des FRAP hiérarchise les constats pour préparer l’échange avec la direction.',
    screenshot: '/assets/aistudio/Synthese_B_cfd6a548.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de conclusion → Synthèse des FRAP → Normal ou Avancé',
  },
  {
    id: 'p6-3-provisoire',
    partRef: 'Partie 6.3',
    phase: 'Phase de conclusion (Partie 6)',
    title: 'Rapport provisoire (Norme 14.5)',
    norme: '14.5 Conclusions de la mission',
    objectif: 'Transformer la Synthèse des FRAP en rapport destiné à l’entité auditée pour recueillir ses commentaires avant la version finale.',
    situationTerrain:
      'Votre Synthèse des FRAP est prête : vous devez adresser le projet de rapport aux responsables opérationnels et au DAF afin de valider les faits avant la réunion de clôture.',
    commandeNormale: '[Command] = Table_Template\n[Node] = Synthèse',
    commandeAvancee:
      '[Command] = /Table rapport_provisoire\n[Command Manuel] = Étape mission\n[Étape précédente] = Synthèse des Frap\n[Étape mission] = Rapport provisoire\n[Modèle] = \n[Pièces jointes] = Synthèse des Frap',
    explications: [
      'En mode Normal, [Command] = Table_Template avec [Node] = Synthèse reprend automatiquement la synthèse déjà générée.',
      'Le rapport provisoire intègre une structure prête pour recevoir les réponses et observations contradictoires de l’audité.',
    ],
    erreurAEviter: 'Diffuser un rapport final sans passer par l’étape contradictoire du rapport provisoire.',
    astuceExpert: 'Exportez ce rapport provisoire en Word (.docx) pour que les audités puissent y insérer directement leurs réponses.',
    ceQuIlFautRetenir: 'Le rapport provisoire garantit la procédure contradictoire exigée par la norme 14.5.',
    screenshot: '/assets/aistudio/RAPPORT_PROVISOIRE_A_0fc07257.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de conclusion → Rapport provisoire → Normal ou Avancé',
  },
  {
    id: 'p6-4-cloture',
    partRef: 'Partie 6.4',
    phase: 'Phase de conclusion (Partie 6)',
    title: 'Réunion de clôture (Norme 11.3)',
    norme: '11.3 Communication des résultats',
    objectif: 'Préparer l’ordre du jour, les messages clés et les réponses aux objections probables lors de la réunion finale avec la direction.',
    situationTerrain:
      'Vous devez animer demain la réunion de clôture avec le DAF et la Direction Générale et anticiper les arguments sur l’absence de visa des rapprochements bancaires.',
    commandeNormale:
      '[Command] = Réunion de clôture\n[Processus] = Elaboration des rapprochements bancaires et sécurité caisse\n[Objectif] = Faire valider les constats et obtenir les plans d’action avec responsables et délais',
    explications: [
      'Remplissez [Processus] avec le sujet audité et [Objectif] avec ce que vous voulez obtenir de la réunion.',
      'Disponible dans le bouton Démarrer en modes Normal, Demo, Avancé, Methodo et Manuel (pour piloter vous-même la rédaction).',
    ],
    erreurAEviter: 'Aller en réunion de clôture sans avoir préparé les preuves chiffrées face aux objections probables.',
    astuceExpert: 'Comme on le dit souvent : une réunion de clôture bien préparée évite les surprises et les blocages dans le rapport final.',
    ceQuIlFautRetenir: 'La réunion de clôture scelle l’accord sur les constats et l’engagement sur les délais.',
    screenshot: '/assets/ressources/capture-page-20260429-173233.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de conclusion → Réunion de clôture → Normal / Avancé / Manuel',
  },
  {
    id: 'p6-5-final',
    partRef: 'Partie 6.5',
    phase: 'Phase de conclusion (Partie 6)',
    title: 'Rapport final (Norme 15.1)',
    norme: '15.1 Communication des résultats définitifs de la mission',
    objectif: 'Consolider le rapport provisoire avec les réponses définitives de l’entité auditée et ses plans d’action.',
    situationTerrain:
      'Suite à la réunion de clôture, vous avez reçu les commentaires des audités et les engagements datés : vous produisez la version officielle à diffuser au Comité d’Audit.',
    commandeNormale: '[Command] = Table_Template\n[Node] = Rapport provisoire',
    commandeAvancee:
      '[Command] = /Table rapport_final\n[Command Manuel] = Étape mission\n[Étape précédente] = Rapport provisoire\n[Étape mission] = Rapport final\n[Modèle] = \n[Pièces jointes] = Rapport provisoire',
    explications: [
      'En mode Normal, [Command] = Table_Template avec [Node] = Rapport provisoire enchaîne automatiquement depuis votre rapport provisoire.',
      'En mode Avancé (/Table rapport_final), vous pouvez associer vos pièces jointes mises à jour avec les réponses des audités.',
    ],
    erreurAEviter: 'Diffuser la version finale en Word modifiable à des destinataires qui ne doivent que le lire.',
    astuceExpert: 'Relisez attentivement en Word, puis exportez impérativement en PDF figé daté pour archivage officiel.',
    ceQuIlFautRetenir: 'Le rapport final formalise définitivement constats, réponses des audités et plans d’action.',
    screenshot: '/assets/aistudio/Rapport_final_9d01edc1.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de conclusion → Rapport final → Normal ou Avancé',
  },
  {
    id: 'p6-6-suivi',
    partRef: 'Partie 6.6',
    phase: 'Phase de conclusion (Partie 6)',
    title: 'Suivi des recommandations (Norme 15.2) & Exercice final Partie 6',
    norme: '15.2 Confirmation de la mise en œuvre des recommandations',
    objectif: 'Construire automatiquement le tableau de suivi avec recommandation, responsable, délai et avancement.',
    situationTerrain:
      'Six semaines après l’envoi du rapport final, le Directeur Général demande quelles recommandations sur la caisse et les rapprochements sont soldées ou en retard.',
    commandeNormale: '[Command] = Table_Template\n[Node] = Rapport final',
    commandeAvancee:
      '[Command] = /Table suivi_recos\n[Command Manuel] = Étape mission\n[Étape précédente] = Rapport final\n[Étape mission] = Suivi des recos\n[Modèle] = \n[Pièces jointes] = Rapport final',
    explications: [
      'À partir du rapport final ([Node] = Rapport final), E-audit extrait chaque recommandation, son responsable, son délai et son statut.',
      'Le tableau reste exploitable et actualisable tout au long de la vie post-mission pour les comités d’audit mensuels.',
    ],
    erreurAEviter: 'Arrêter le travail au rapport final : un suivi qui n’est pas fait rend le rapport inutile.',
    astuceExpert: 'Chaque mois, relancez les responsables dont le délai est échu et ne clôturez une recommandation qu’après preuve.',
    ceQuIlFautRetenir: 'C’est au suivi des recommandations que la mission d’audit interne produit réellement son effet.',
    exercice: {
      enonce: 'À partir d’un constat de votre choix (par exemple une caisse sans plafond défini), écrivez la commande FRAP complète, puis la ligne qui permet de passer à la synthèse.',
      solution:
        '[Command] = /Frap\n[Processus] = Sécurité de la caisse\n[Assertion] = formalisation, sécurité des actifs\n[Anomalie] = Absence de plafond d’encaisse autorisé\n[Constat] = La caisse principale conserve des soldes supérieurs à 5 000 000 FCFA sans plafond formalisé dans la procédure (relevé T1 2026)\n\n# Passage à la synthèse des FRAP :\n[Command] = Table_Template\n[Node] = Frap',
    },
    screenshot: '/assets/aistudio/Recos_controle_interne_comptable_3883b419.png',
    cheminDemarrer: 'Démarrer → E-audit pro → Phase de conclusion → Suivi des recos → Normal ou Avancé',
  },
];

export const PART7_EXACT_COMMANDS = {
  designDD155: `[Command] = Etape de mission
[Processus] = rapprochements bancaires
[test] : DD155
[Etape précédente] = Prise de connaissance du domaine audite
[Etape de mission] = Design
[Integration] = Design
[Nb de lignes] = 10`,
  implementation: `[Command] = Etape de mission
[Processus] = rapprochements bancaires
[test] : DD155
[Etape précédente] = Design du contrôle interne
[Etape de mission] = Implementation du contrôle interne
[Integration] = Implementation_modelisation
[Nb de lignes] = 25`,
  evaluationRisques: `[Command] = Evaluation des risques
[Processus] = Controle des rapprochements bancaires
[Modele] : Sous processus, Taches cle, Assertion, risque, évaluation risque, probabilité, impact, controle audit
[Matrice de criticite] = Matrice alphabetique - 4 niveau
[Contexte de base][Modelisation] : les informations des rapprochements bancaires
[Integration] = Implementation_cartographie
[Nb de lignes] = 25`,
  couvertureImpl: `[Command] = Couverture
[Processus] = Controle des rapprochements bancaires
[Contrôle] = vérifier que les rapprochements bancaires ont été établis et approuvés sur la période
[Integration] = Implementation_programme_controle
[Nb de lignes] = 25`,
  matriceComptes: `[Command] : Programme_controle_comptes
[Processus] : Trésorerie
[Niveau de risque R] = 3
[Assertion] = Validité, Exhaustivité, Comptabilisation, Séparation des périodes`,
  reglesComptables: `[Command] : Règles et méthodes comptables
[Processus] : Trésorerie
[Données de base] = pièce jointe`,
  leadBalance: `Lead_balance = Activate`,
  leadsheet: `[Command] = Leadsheet
[Processus] = Trésorerie
[Données de base] = pièce jointe`,
  revueAnalytique: `[Command] : Revue analytique
[Processus] : Trésorerie
[Données de base] = pièce jointe`,
  testAA200: `[Command] = /feuille couverture
[Processus] = Trésorerie
[test] = AA200
[reference] = Caisse
[Nb de lignes] = 10`,
  testCC145Demo: `[Command] = /feuille couverture
[Processus] = STOCKS
[test] = CC145
[reference] = Valorisation en CUMP
[Nb de lignes] = 10
[Demo] = Activate`,
};

export const REVISION_MATRICE_ROWS = [
  {
    niveau: 'R = 1 (Faible)',
    assertions: 'Validité',
    ciblage: 'Contrôle allégé ciblé sur la réalité et l’authenticité des opérations.',
  },
  {
    niveau: 'R = 2 (Moyen)',
    assertions: 'Validité, Exhaustivité',
    ciblage: 'Vérification complémentaire qu’aucun enregistrement n’a été omis.',
  },
  {
    niveau: 'R = 3 (Élevé)',
    assertions: 'Validité, Exhaustivité, Comptabilisation + Séparation des périodes (ou Évaluation / Présentation selon le cycle)',
    ciblage: 'Stocks, Immobilisations & Emprunts → Évaluation · Capitaux propres → Présentation · Trésorerie & Ventes → Séparation des périodes.',
  },
];

export const REVISION_PROCESSUS_10 = [
  'Trésorerie (AA)',
  'Ventes (BB)',
  'Stocks (CC)',
  'Capitaux propres',
  'Fournisseurs',
  'Immobilisations (DD)',
  'Personnel',
  'Clients',
  'Impôts et taxes',
  'Charges d’exploitation',
];

export const REVISION_CYCLES_CATALOG: RevisionCycleTests[] = [
  {
    code: 'AA',
    cycle: 'Cycle Trésorerie',
    referenceLevel3: 'R3 : Séparation des périodes',
    tests: [
      { ref: 'AA040', label: 'Rapprochements bancaires' },
      { ref: 'AA145', label: 'Test sur les décaissements après la clôture' },
      { ref: 'AA160', label: 'Test sur les décaissements avant la clôture' },
      { ref: 'AA200', label: 'Caisse (Inventaire physique vs BG)' },
      { ref: 'AA400', label: 'Suspens banque' },
      { ref: 'AA465', label: 'Note de synthèse rapprochement (à faire en dernier)' },
    ],
  },
  {
    code: 'BB',
    cycle: 'Cycle Ventes & Clients',
    referenceLevel3: 'R3 : Séparation des périodes',
    tests: [
      { ref: 'BB20', label: 'Rapprochement de solde CA, TVA, TSE' },
      { ref: 'BB30', label: 'Contrôle croisé CA - TSE - TVA' },
      { ref: 'BB040', label: 'Rapprochement Chiffre d’Affaires comptable / gestion' },
      { ref: 'BB145', label: 'Séparation des exercices — ventes' },
      { ref: 'BB160', label: 'Séparation des exercices — avoirs' },
      { ref: 'BB300', label: 'Validation analytique des ventes' },
      { ref: 'BB545', label: 'Note de synthèse du cycle Ventes' },
    ],
  },
  {
    code: 'CC',
    cycle: 'Cycle Stocks',
    referenceLevel3: 'R3 : Évaluation (remplace Séparation)',
    tests: [
      { ref: 'CC020', label: 'Centralisation des états de stocks' },
      { ref: 'CC025', label: 'Rapprochement Stock physique / Stock théorique' },
      { ref: 'CC030', label: 'Stock physique / inventorié' },
      { ref: 'CC035', label: 'PV d’inventaire valorisé' },
      { ref: 'CC040', label: 'Rapprochement Balance Générale / fichier stocks' },
      { ref: 'CC104', label: 'Analyse des variations du stock' },
      { ref: 'CC120', label: 'Rapprochement de la valorisation' },
      { ref: 'CC145', label: 'Valorisation en CUMP' },
      { ref: 'CC300', label: 'Provisions pour dépréciation des stocks' },
    ],
  },
  {
    code: 'DD',
    cycle: 'Cycle Immobilisations',
    referenceLevel3: 'R3 : Évaluation (remplace Séparation)',
    tests: [
      { ref: 'DD040', label: 'Tableau de mouvement des immobilisations (A+B-C)' },
      { ref: 'DD043', label: 'Tableau de mouvement des dotations' },
      { ref: 'DD045', label: 'Rapprochement Balance Générale / fichier immobilisations' },
      { ref: 'DD104', label: 'Test des acquisitions d’immobilisations' },
      { ref: 'DD120', label: 'Test des cessions d’immobilisations' },
      { ref: 'DD145', label: 'Test des dotations aux amortissements (Estimation)' },
    ],
  },
];

export const PAPIER_TRAVAIL_OPTIONS = [
  '[Papier de travail] = Activate',
  '[Schéma de calcul] = Activate',
  '[Cross references- documentaire] = Activate',
  '[Signature worksheet] = Activate',
  '[Totalisation] = Activate',
  '[Revue manger] = Activate',
  '[Legendes] = Activate',
];

export const JUNIOR_TRAINING_4_WEEKS: JuniorWeekPlan[] = [
  {
    week: 'Semaine 1',
    mode: 'Mode Guide des commandes',
    objectif: 'Apprendre le sens individuel de chaque variable et leurs corrélations.',
    livrable: 'Savoir expliquer une commande à voix haute, variable par variable.',
  },
  {
    week: 'Semaine 2',
    mode: 'Mode Methodo audit / Methodo revision',
    objectif: 'Comprendre pourquoi chaque étape existe et comment la bâtir à la main en 4 étapes.',
    livrable: 'Maîtriser l’enchaînement CRIPP et la distinction Design vs Implémentation.',
  },
  {
    week: 'Semaine 3',
    mode: 'Mode Demo (Cas 1 & Cas 2)',
    objectif: 'Analyser des feuilles déjà remplies, vérifier les écarts, pointages et conclusions.',
    livrable: 'Justifier ligne par ligne les lignes satisfaisantes et non satisfaisantes.',
  },
  {
    week: 'Semaine 4',
    mode: 'Petite mission réelle avec revue manager',
    objectif: 'Exécuter une première mission complète sous supervision en temps réel dans le dossier.',
    livrable: 'Feuilles de couverture avec [Revue] = Activate et première FRAP validée.',
  },
];

export const END_TO_END_CAISSE_CASE = [
  {
    step: 'Étape 1 — Cartographie des risques (Mode Avancé)',
    command:
      '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie\n[Modele] : opérationnel, risque, évaluation risque, probabilité, impact, contrôle audit\n[Matrice de criticite] = Matrice numérique - 5 niveaux\n[Integration] = integration_min\n[Nb de lignes] = 40',
  },
  {
    step: 'Étape 2 — Programme de travail (Mode Normal)',
    command:
      '[Command] = Programme de travail\n[Processus] = inventaire de caisse\n[Nb de lignes] = 25',
  },
  {
    step: 'Étape 3 — Feuille de couverture (Mode Demo pour s’entraîner)',
    command:
      '[Command] = Couverture\n[Processus] = Sécurité trésorerie\n[Contrôle] = Vérifier l’exhaustivité des inventaires de caisse\n[Modele de test] = no, compte, site, libellé, solde BG, solde PV inventaire\n[Nb de lignes] = 15\n[Demo] = Activate',
  },
  {
    step: 'Étape 4 — FRAP (Mode Normal)',
    command:
      '[Command] = /Frap\n[Processus] = Élaboration des rapprochements bancaires\n[Assertion] = validité, formalisation\n[Anomalie] = les rapprochements bancaires ne sont pas vérifiés par le DAF\n[Constat] = absence de rapprochements bancaires signés de juin à décembre 2025',
  },
  {
    step: 'Étapes 5 à 8 — Synthèse, Rapport provisoire, Rapport final & Suivi des recos',
    command:
      '[Command] = Table_Template\n[Node] = Frap   →   [Node] = Synthèse   →   [Node] = Rapport provisoire   →   [Node] = Rapport final',
  },
];
