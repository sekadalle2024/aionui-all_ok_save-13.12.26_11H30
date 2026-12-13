export interface InterfaceTopic {
  id: string;
  code: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  chaptersCovered: string;
  slideIndex: number;
}

export interface InterfaceScreenshot {
  id: string;
  figure: string;
  title: string;
  subtitle: string;
  imagePath: string;
  caption: string;
  slideIndex: number;
}

export interface ScreenZoneItem {
  number: number;
  zone: string;
  role: string;
}

export interface ButtonGuideItem {
  button: string;
  role: string;
}

export interface DisplayModeItem {
  mode: string;
  effect: string;
  whenToUse: string;
}

export interface StartModeItem {
  mode: string;
  whenToChoose: string;
}

export interface HabitItem {
  number: number;
  text: string;
}

export interface TroubleshootingItem {
  problem: string;
  solution: string;
}

export interface InterfaceExerciseItem {
  number: number;
  instruction: string;
  objective: string;
  correction: string;
}

export interface QuickActionItem {
  want: string;
  clickOn: string;
}

export interface GlossaryItem {
  term: string;
  meaning: string;
}

export const INTERFACE_TOPICS: InterfaceTopic[] = [
  {
    id: 'connexion',
    code: 'Ch. 1–3',
    shortTitle: 'Connexion & Compte',
    title: 'Bienvenue, principe en 3 temps & création de compte',
    subtitle: 'Page de connexion, assistant en 4 étapes (nom, email, mot de passe, thème) et vue d’ensemble des 6 logiciels',
    chaptersCovered: 'Chapitres 1 à 3',
    slideIndex: 0,
  },
  {
    id: 'ecran-principal',
    code: 'Ch. 4',
    shortTitle: 'Écran principal & Chat',
    title: 'Découvrir l’écran principal et les 8 zones du chat',
    subtitle: 'Écran d’accueil vide, repérage des 8 zones numérotées, trombone, historique et barre latérale réduite',
    chaptersCovered: 'Chapitre 4',
    slideIndex: 1,
  },
  {
    id: 'boutons-affichage',
    code: 'Ch. 5',
    shortTitle: 'Boutons & Affichage',
    title: 'Les boutons un par un & les 3 modes d’affichage',
    subtitle: 'Barre latérale gauche, barre du haut, Wide / Middle / Normal screen et icônes Copier / Relancer',
    chaptersCovered: 'Chapitre 5',
    slideIndex: 2,
  },
  {
    id: 'menu-demarrer',
    code: 'Ch. 6',
    shortTitle: 'Menu Démarrer & Modes',
    title: 'Le menu Démarrer, l’arborescence et les 9 modes',
    subtitle: 'Navigation sans mémorisation (Logiciel → Phase → Étape → Mode) et choix du bon mode d’exécution',
    chaptersCovered: 'Chapitre 6',
    slideIndex: 3,
  },
  {
    id: 'premier-exemple',
    code: 'Ch. 7–8',
    shortTitle: 'Exemple pas à pas',
    title: 'Premier exemple pas à pas : de la commande aux tableaux',
    subtitle: 'Envoyer la commande, patienter (« I am thinking… » / Stop rouge), lire les 2 tableaux et réutiliser le résultat',
    chaptersCovered: 'Chapitres 7 & 8',
    slideIndex: 4,
  },
  {
    id: 'pratiques-aide',
    code: 'Ch. 12–13',
    shortTitle: 'Pratiques & Aide-mémoire',
    title: 'Bonnes habitudes, erreurs fréquentes, 5 exercices & glossaire',
    subtitle: '10 bonnes habitudes, résolution rapide des problèmes d’écran, exercices corrigés et table « Où cliquer ? »',
    chaptersCovered: 'Chapitres 12 & 13',
    slideIndex: 5,
  },
];

export const INTERFACE_SCREENSHOTS: InterfaceScreenshot[] = [
  {
    id: 'fig-1',
    figure: 'Figure 1',
    title: 'Page de connexion « Bienvenue sur E-audit »',
    subtitle: 'Chapitre 3.1 · Email, mot de passe, création de compte & accès administrateur',
    imagePath: '/assets/aistudio/ACCUEIL_2e530b9b.png',
    caption:
      'Écran de connexion initial permettant d’ouvrir votre session, de lancer l’assistant de création de compte en 4 étapes ou d’accéder à l’espace Administrateur.',
    slideIndex: 0,
  },
  {
    id: 'fig-2',
    figure: 'Figure 2',
    title: 'Création de compte — Étape 1 : Votre nom',
    subtitle: 'Chapitre 3.2 · « Comment devons-nous vous appeler ? »',
    imagePath: '/assets/aistudio/barre_centrale_fbd1b96a.png',
    caption:
      'Le prénom ou nom saisi (ex. Seka) personnalise votre session et s’affiche ensuite en haut à droite de l’écran principal.',
    slideIndex: 0,
  },
  {
    id: 'fig-3',
    figure: 'Figure 3',
    title: 'Création de compte — Étape 2 : Votre email',
    subtitle: 'Chapitre 3.2 · « Comment pouvons-nous vous contacter ? »',
    imagePath: '/assets/aistudio/Menu_deplie__2f4058e0.png',
    caption:
      'Saisie de votre adresse email professionnelle. Le stockage reste local pour préserver la confidentialité et sauvegarder vos préférences.',
    slideIndex: 0,
  },
  {
    id: 'fig-4',
    figure: 'Figure 4',
    title: 'Création de compte — Étape 3 : Votre mot de passe',
    subtitle: 'Chapitre 3.2 · Protection de votre espace d’audit',
    imagePath: '/assets/aistudio/volet_82ca696c.png',
    caption:
      'Choix d’un mot de passe sécurisé (12 caractères ou plus conseillés avec lettres, chiffres et symboles) masqué lors de la saisie.',
    slideIndex: 0,
  },
  {
    id: 'fig-5',
    figure: 'Figure 5',
    title: 'Création de compte — Étape 4 : Votre thème',
    subtitle: 'Chapitre 3.2 · Mode Sombre, Mode Clair ou Système par défaut',
    imagePath: '/assets/aistudio/DATA_TABLE_f6aa7e83.png',
    caption:
      'Sélection du thème visuel puis clic sur « Lancer E-audit » pour accéder directement à l’interface conversationnelle.',
    slideIndex: 0,
  },
  {
    id: 'fig-6',
    figure: 'Figure 6',
    title: 'Écran d’accueil de la conversation (vide)',
    subtitle: 'Chapitre 4 · Logo E-audit, suggestion « /Demarrer E-audit pro » et barre d’outils',
    imagePath: '/assets/aistudio/Workflow_document_ce7bb269.png',
    caption:
      'À l’ouverture, l’espace est épuré : le logo E-audit au centre, la zone de saisie en bas et les boutons Image, Document, Palette, Démarrer et Micro.',
    slideIndex: 1,
  },
  {
    id: 'fig-7',
    figure: 'Figure 7',
    title: 'Les 8 zones de l’écran en cours de conversation',
    subtitle: 'Chapitre 4 · Sidebar ouverte, barre du haut, messages & tableaux générés',
    imagePath: '/assets/aistudio/ACCUEIL_2e530b9b.png',
    caption:
      'Vue d’ensemble des zones 1 à 8 : barre latérale gauche ouverte, barre du haut, zone de conversation, saisie et contrôles sous la réponse.',
    slideIndex: 1,
  },
  {
    id: 'fig-8',
    figure: 'Figure 8',
    title: 'Barre latérale réduite (gain de largeur)',
    subtitle: 'Chapitre 5.1 · Seul le logo E-audit reste visible à gauche',
    imagePath: '/assets/aistudio/Menu_deplie__2f4058e0.png',
    caption:
      'En réduisant la barre latérale gauche, toute la largeur de l’écran est libérée pour lire confortablement les tableaux multi-colonnes.',
    slideIndex: 2,
  },
  {
    id: 'fig-9',
    figure: 'Figure 9',
    title: 'Menu « Mode d’affichage » (Wide / Middle / Normal)',
    subtitle: 'Chapitre 5.3 · Bouton écran orange en haut à droite',
    imagePath: '/assets/aistudio/SCREEN_8c8ace8c.png',
    caption:
      'Le point vert indique le mode actif. Passez en Wide screen pour les feuilles de couverture et matrices larges.',
    slideIndex: 2,
  },
  {
    id: 'fig-10',
    figure: 'Figure 10',
    title: 'Le menu Démarrer ouvert (arborescence des logiciels)',
    subtitle: 'Chapitre 6 · Logiciel → Phase → Étape → Mode',
    imagePath: '/assets/aistudio/SCREEN_8c8ace8c.png',
    caption:
      'En un clic sur Démarrer, accédez à E-audit pro, E-revision, E-audit plan, E-cartographie, E-contrôle, E-Data analyst, E-CIA exam et à la Bibliothèque.',
    slideIndex: 3,
  },
  {
    id: 'fig-11a',
    figure: 'Figure 11',
    title: 'Génération en cours — sidebar ouverte (« I am thinking… »)',
    subtitle: 'Chapitre 8.2 · Bouton bleu « Automatisation E-audit » et carré rouge Stop',
    imagePath: '/assets/aistudio/DATA_TABLE_f6aa7e83.png',
    caption:
      'Pendant l’élaboration des tableaux, le bouton bleu indique le traitement actif, Démarrer est grisé et l’icône d’envoi devient un carré rouge d’arrêt.',
    slideIndex: 4,
  },
  {
    id: 'fig-11b',
    figure: 'Figure 11 bis',
    title: 'Génération en cours — cartographie des risques (30 lignes)',
    subtitle: 'Chapitre 8.2 · Vue avec barre latérale réduite pendant le traitement',
    imagePath: '/assets/aistudio/volet_82ca696c.png',
    caption:
      'La commande envoyée s’affiche à droite avec l’horodatage pendant que le moteur construit la matrice demandée à gauche.',
    slideIndex: 4,
  },
  {
    id: 'fig-12a',
    figure: 'Figure 12',
    title: 'Résultat : tableau d’identification & début du tableau principal',
    subtitle: 'Chapitre 8.3 · Étape Programme de travail · Norme 13.6 · Programme-001',
    imagePath: '/assets/aistudio/barre_centrale_fbd1b96a.png',
    caption:
      'E-audit produit d’abord les tableaux d’identification bordeaux (Étape, Norme CRIPP, Méthode, Référence) puis le tableau principal structuré.',
    slideIndex: 4,
  },
  {
    id: 'fig-12b',
    figure: 'Figure 12 bis',
    title: 'Lecture de l’en-tête et des icônes Copier / Relancer',
    subtitle: 'Chapitre 5.4 & 8.3 · Actions immédiates au-dessus de la réponse',
    imagePath: '/assets/aistudio/DATA_JSON_62c9cf5f.png',
    caption:
      'Les icônes Copier (deux feuilles) et Relancer (flèche circulaire) permettent d’exporter vers Word/Excel ou de régénérer le tableau en un clic.',
    slideIndex: 2,
  },
  {
    id: 'fig-12c',
    figure: 'Figure 12 ter',
    title: 'Détail des colonnes du Programme de travail (lignes 1 à 4)',
    subtitle: 'Chapitre 8.3 · no, tâches clés, Objet audité, contrôle audit, objectif audit',
    imagePath: '/assets/aistudio/ADMIN_1_48e38745.png',
    caption:
      'Chaque ligne associe une action concrète d’audit à l’objet audité, au contrôle à effectuer et à l’objectif d’audit visé.',
    slideIndex: 4,
  },
  {
    id: 'fig-12d',
    figure: 'Figure 12 quater',
    title: 'Suite des contrôles générés sur l’inventaire de caisse',
    subtitle: 'Chapitre 8.3 · Enchaînement des vérifications opérationnelles',
    imagePath: '/assets/aistudio/theme_A_fdf64877.png',
    caption:
      'Faites défiler la zone de conversation pour inspecter l’ensemble des lignes produites dans la même réponse.',
    slideIndex: 4,
  },
  {
    id: 'fig-13',
    figure: 'Figure 13',
    title: 'Fin du tableau (lignes 23 à 25) et commande envoyée visible',
    subtitle: 'Chapitre 8.3 · Clôture du programme de travail et rappel de la requête',
    imagePath: '/assets/aistudio/Workflow_document_ce7bb269.png',
    caption:
      'La ligne 25 clôture le tableau sur la validation du plan d’action ; la flèche vers le bas vous ramène instantanément au dernier message.',
    slideIndex: 4,
  },
];

export const THREE_STEP_PRINCIPLE = [
  {
    step: '1. Demander',
    userAction: 'Vous choisissez une étape dans le menu Démarrer ou vous écrivez une commande dans la zone de saisie.',
    softwareAction: 'Il lit votre demande ligne par ligne.',
  },
  {
    step: '2. Attendre',
    userAction: 'Vous patientez quelques secondes (message « I am thinking… » et bouton bleu « Automatisation E-audit »).',
    softwareAction: 'Il élabore automatiquement les tableaux de l’étape demandée.',
  },
  {
    step: '3. Utiliser',
    userAction: 'Vous lisez, agrandissez, copiez ou relancez le résultat, puis vous passez à l’étape suivante.',
    softwareAction: 'Il garde la conversation à gauche pour que vous puissiez y revenir.',
  },
];

export const LOGIN_ELEMENTS = [
  { element: 'Email', role: 'Votre adresse email professionnelle.' },
  {
    element: 'Mot de passe',
    role: 'Votre mot de passe. L’icône en forme d’œil à droite du champ permet d’afficher ou de masquer la saisie.',
  },
  { element: 'Se connecter (bouton rose)', role: 'Ouvre votre espace si vous avez déjà un compte.' },
  { element: 'Créer un nouveau compte', role: 'Lance l’assistant de configuration en 4 étapes.' },
  { element: 'Accès Administrateur', role: 'Réservé aux administrateurs de la suite (gestion des comptes).' },
];

export const SIGNUP_THEMES = [
  {
    choice: 'Mode Sombre',
    when: 'Fond foncé, plus doux pour les yeux, idéal pour la plupart des environnements.',
  },
  {
    choice: 'Mode Clair',
    when: 'Interface lumineuse, adaptée au travail en journée.',
  },
  {
    choice: 'Système par défaut',
    when: 'Suit le réglage de votre ordinateur. C’est le choix coché au départ (petite coche rose).',
  },
];

export const SCREEN_ZONES: ScreenZoneItem[] = [
  {
    number: 1,
    zone: 'Barre latérale gauche',
    role: 'Menu de navigation et historique de vos conversations. Elle peut être réduite pour gagner de la place (Figure 8).',
  },
  {
    number: 2,
    zone: 'Barre du haut',
    role: 'Boutons d’options : mode d’affichage des tableaux, thème, notifications, votre nom et déconnexion.',
  },
  {
    number: 3,
    zone: 'Zone de conversation',
    role: 'Vos commandes (à droite, avec votre nom et l’heure) et les réponses du logiciel (à gauche, sous le nom « E-audit »).',
  },
  {
    number: 4,
    zone: 'Zone de saisie',
    role: 'C’est ici que vous écrivez ou collez votre commande. Le texte grisé « /Demarrer E-audit pro » est une suggestion de départ.',
  },
  {
    number: 5,
    zone: 'Boutons sous la zone de saisie',
    role: 'Image, document, palette (options de contenu) et micro.',
  },
  {
    number: 6,
    zone: 'Bouton Démarrer',
    role: 'Ouvre le menu des logiciels et des étapes (Chapitre 6).',
  },
  {
    number: 7,
    zone: 'Bouton d’envoi (avion en papier rose)',
    role: 'Envoie la commande. Pendant le traitement il devient un bouton stop rouge.',
  },
  {
    number: 8,
    zone: 'Flèche vers le bas',
    role: 'Apparaît quand vous avez remonté la conversation. Un clic vous ramène au dernier message.',
  },
];

export const CHAT_ELEMENTS = [
  {
    element: 'Écran vide',
    detail: 'Au départ, seuls le logo et le nom E-audit apparaissent (Figure 6). Cet écran s’affiche aussi pour une nouvelle conversation.',
  },
  {
    element: 'Votre message',
    detail: 'Il s’affiche à droite, avec votre initiale ou votre nom et l’heure d’envoi. Les lignes de votre commande apparaissent sous forme de liste.',
  },
  {
    element: 'La réponse d’E-audit',
    detail: 'Elle s’affiche à gauche, sous le logo et le nom « E-audit », avec l’heure. Elle contient les tableaux produits.',
  },
  {
    element: 'Les icônes de la réponse',
    detail: 'Copier (deux feuilles) et Relancer (flèche circulaire) juste au-dessus de chaque tableau.',
  },
  {
    element: 'L’attente',
    detail: '« I am thinking… », le bouton bleu « Automatisation E-audit » et le carré rouge pour arrêter.',
  },
  {
    element: 'La liste des conversations',
    detail: 'Dans la barre latérale gauche : vous retrouvez vos échanges précédents (gardez une conversation par mission).',
  },
  {
    element: 'Le trombone',
    detail: 'À gauche de la zone de saisie : joindre un ou plusieurs documents à envoyer avec votre commande (indispensable avec le Mode Document).',
  },
  {
    element: 'Les boutons sous la zone de saisie',
    detail: 'Image, document, palette, Démarrer et micro (saisie vocale).',
  },
  {
    element: 'Le défilement',
    detail: 'Faites défiler pour relire les tableaux ; la flèche vers le bas ramène directement au dernier message.',
  },
];

export const LEFT_SIDEBAR_BUTTONS: ButtonGuideItem[] = [
  { button: 'Logo E-audit', role: 'Rappel de la marque, en haut de la barre.' },
  { button: 'Dashboard', role: 'Tableau de bord : indicateurs de performance par mission et par auditeur.' },
  { button: 'Chat (en rose quand il est actif)', role: 'Retour à l’écran de conversation où vous écrivez vos commandes.' },
  { button: 'Dossier', role: 'Espace des dossiers de mission.' },
  { button: 'Database', role: 'Lien avec le workflow de votre service audit et le Mode Database.' },
  { button: 'Gestion Électro', role: 'Accès à la gestion électronique associée à votre espace.' },
  { button: 'Settings', role: 'Paramètres du compte (par exemple le thème).' },
  { button: 'Help', role: 'Aide et assistance.' },
];

export const TOP_BAR_BUTTONS: ButtonGuideItem[] = [
  { button: 'Écran orange (mode d’affichage)', role: 'Agrandit ou réduit la largeur des tableaux. Trois choix : Wide, Middle, Normal.' },
  { button: 'Palette', role: 'Change le thème : sombre, clair ou système.' },
  { button: 'Écran gris', role: 'Deuxième bouton d’affichage à côté de la palette.' },
  { button: 'Cloche', role: 'Notifications.' },
  { button: 'Votre nom (icône personne)', role: 'Affiche le nom saisi à la création du compte.' },
  { button: 'Flèche vers la porte', role: 'Se déconnecter de son compte.' },
];

export const DISPLAY_MODES: DisplayModeItem[] = [
  {
    mode: 'Wide screen',
    effect: 'Élargit les tables modélisées.',
    whenToUse: 'Tableaux avec beaucoup de colonnes (feuilles de couverture, matrices).',
  },
  {
    mode: 'Middle screen',
    effect: 'Largeur intermédiaire (environ 10 % de moins).',
    whenToUse: 'Usage courant sur un écran d’ordinateur portable.',
  },
  {
    mode: 'Normal screen',
    effect: 'Largeur standard des tables.',
    whenToUse: 'Petits tableaux, ou lecture sur écran étroit.',
  },
];

export const START_MENU_MODES: StartModeItem[] = [
  {
    mode: 'Normal',
    whenToChoose: 'Vous voulez le résultat standard, vite. C’est le mode idéal pour débuter.',
  },
  {
    mode: 'Avancé',
    whenToChoose: 'Vous voulez contrôler davantage de choses : colonnes, consignes, nombre de lignes. La commande contient des emplacements libres.',
  },
  {
    mode: 'Mode Document',
    whenToChoose: 'Vous joignez un ou plusieurs documents via le trombone : le logiciel travaille à partir de ces documents.',
  },
  {
    mode: 'Mode Database',
    whenToChoose: 'Vous utilisez le workflow documentaire de votre service audit (procédures, cartographies, rapports précédents) via la technique RAG.',
  },
  {
    mode: 'Methodo audit / Methodo revision',
    whenToChoose: 'Vous voulez comprendre la méthode et la norme appliquées à l’étape.',
  },
  {
    mode: 'Guide des commandes',
    whenToChoose: 'Vous voulez que le logiciel explique chaque ligne de la commande pour vous former.',
  },
  {
    mode: 'Demo',
    whenToChoose: 'Vous voulez un tableau déjà rempli avec des données d’exemple pour vous entraîner ou former une équipe.',
  },
  {
    mode: 'Papier de travail',
    whenToChoose: 'Pour les tests de E-revision : ajoute schéma de calcul, signatures, légendes et renvois.',
  },
  {
    mode: 'Manuel',
    whenToChoose: 'Vous renseignez vous-même l’étape (disponible par exemple pour la réunion de clôture).',
  },
];

export const FIRST_EXAMPLE_COMMAND = `[Command] = Programme de travail
[Processus] = inventaire de caisse
[Nb de lignes] = 25`;

export const IDENTIFICATION_TABLE_ROWS = [
  { rubrique: 'Etape de mission', valeur: 'Programme de travail', explication: 'Le livrable produit.' },
  { rubrique: 'Norme', valeur: '13.6 Programme de travail', explication: 'La norme du CRIPP à laquelle l’étape se rattache.' },
  { rubrique: 'Méthode', valeur: 'Méthode des contrôles clés par les risques', explication: 'La démarche utilisée pour construire le tableau.' },
  { rubrique: 'Reference', valeur: 'Programme-001', explication: 'Le numéro de référence du document dans votre dossier.' },
];

export const MAIN_TABLE_COLUMNS_EXPLAINED = [
  {
    column: 'no',
    content: 'Numéro de la ligne.',
    example: '1',
  },
  {
    column: 'tâches clés',
    content: 'L’action à réaliser.',
    example: 'Sélectionner un échantillon représentatif de PV d’inventaire de caisse sur la période auditée.',
  },
  {
    column: 'Objet audité',
    content: 'Le document ou l’élément sur lequel porte le travail.',
    example: 'Procès-verbal d’inventaire de caisse',
  },
  {
    column: 'contrôle audit',
    content: 'Le contrôle que l’auditeur effectue.',
    example: 'Vérifier que les PV sont établis régulièrement et de façon exhaustive pour chaque caisse active.',
  },
  {
    column: 'objectif audit',
    content: 'Ce que le contrôle permet de conclure.',
    example: 'S’assurer de l’exhaustivité et de la réalité des soldes de caisse inventoriés.',
  },
];

export const TEN_GOOD_HABITS: HabitItem[] = [
  { number: 1, text: 'Commencez par le mode Normal puis passez à Avancé.' },
  { number: 2, text: 'Utilisez le menu Démarrer pour copier une commande qui marche.' },
  { number: 3, text: 'Donnez un [Processus] précis : « rapprochements bancaires » vaut mieux que « finance ».' },
  { number: 4, text: 'Respectez l’ordre des étapes et renseignez [Etape précédente].' },
  { number: 5, text: 'Ne demandez pas 100 lignes si 25 suffisent : relisez ce que vous obtenez.' },
  { number: 6, text: 'Utilisez [Modele] quand vous avez déjà vos colonnes habituelles.' },
  { number: 7, text: 'Servez-vous de [Directive] pour une règle propre à votre entreprise.' },
  { number: 8, text: 'Essayez [Demo] = Activate avant de former une équipe.' },
  { number: 9, text: 'Utilisez [Guide des commandes] : Activate quand une ligne n’est pas claire.' },
  { number: 10, text: 'Relisez toujours : le logiciel propose, l’auditeur décide.' },
];

export const SCREEN_TROUBLESHOOTING: TroubleshootingItem[] = [
  {
    problem: 'Le tableau n’a pas les colonnes voulues.',
    solution: 'Ajoutez la ligne [Modele] avec vos colonnes, séparées par des virgules.',
  },
  {
    problem: 'Le tableau est trop long ou trop court.',
    solution: 'Changez [Nb de lignes]. Sans cette ligne, le logiciel produit 30 lignes.',
  },
  {
    problem: 'Le tableau est coupé sur l’écran.',
    solution: 'Passez en Wide screen (bouton orange en haut) ou réduisez la barre latérale.',
  },
  {
    problem: 'Le résultat est trop général.',
    solution: 'Précisez [Processus] et ajoutez une [Directive].',
  },
  {
    problem: 'Les colonnes CTR ne sont pas numérotées comme prévu.',
    solution: 'Écrivez « CTR 5 » avec un espace, ou [CTR X] = contrôle pour reprendre le libellé des contrôles.',
  },
  {
    problem: 'Vous avez envoyé une commande par erreur.',
    solution: 'Cliquez sur le carré rouge pour arrêter, puis renvoyez la bonne commande.',
  },
];

export const INTERFACE_EXERCISES: InterfaceExerciseItem[] = [
  {
    number: 1,
    instruction: 'Créez votre compte et choisissez le mode Sombre. Revenez ensuite en mode Clair.',
    objective: 'Maîtriser l’accueil et le thème.',
    correction: 'Passez par la palette dans la barre du haut ou par Settings.',
  },
  {
    number: 2,
    instruction: 'Depuis Démarrer, générez le programme de travail de l’inventaire de caisse en mode Normal, avec 12 lignes.',
    objective: 'Utiliser le menu et [Nb de lignes].',
    correction: 'E-audit pro → Phase de préparation → Programme de travail → Normal, puis changez la dernière ligne en [Nb de lignes] = 12.',
  },
  {
    number: 3,
    instruction: 'Refaites la commande à la main, avec un [Modele] à 4 colonnes de votre choix.',
    objective: 'Personnaliser un tableau.',
    correction: 'Ajoutez par exemple : [Modele] : Point de controle, Risque, assertion, document.',
  },
  {
    number: 4,
    instruction: 'Générez une feuille de couverture AA200 Caisse en mode Demo, puis expliquez la conclusion de chaque ligne.',
    objective: 'Lire une feuille de test.',
    correction: 'E-revision → Programme de contrôle → Trésorerie → AA200 Caisse → Demo. Les lignes avec un écart non nul ont une assertion et une conclusion « Non-satisfaisant » ; les autres sont « Satisfaisant ».',
  },
  {
    number: 5,
    instruction: 'Écrivez un FRAP sur une signature manquante dans un procès-verbal d’inventaire de caisse.',
    objective: 'Rédiger [Assertion], [Anomalie], [Constat].',
    correction: '[Command] = /Frap ; [Processus] = inventaire de caisse ; [Assertion] = validité, formalisation ; [Anomalie] = le PV d’inventaire n’est pas signé par le superviseur ; [Constat] = 3 PV sur 15 sans seconde signature en mars 2025.',
  },
];

export const WHERE_TO_CLICK: QuickActionItem[] = [
  { want: 'Choisir une étape sans écrire', clickOn: 'Démarrer (sous la zone de saisie)' },
  { want: 'Envoyer ma commande', clickOn: 'Avion en papier rose' },
  { want: 'Arrêter une génération', clickOn: 'Carré rouge' },
  { want: 'Élargir les tableaux', clickOn: 'Bouton orange en haut, puis Wide screen' },
  { want: 'Changer de thème', clickOn: 'Palette en haut' },
  { want: 'Copier une réponse', clickOn: 'Icône « copier » au-dessus de la réponse' },
  { want: 'Refaire une réponse', clickOn: 'Icône circulaire au-dessus de la réponse' },
  { want: 'Revenir au dernier message', clickOn: 'Flèche vers le bas' },
  { want: 'Me déconnecter', clickOn: 'Flèche vers la porte, en haut à droite' },
];

export const INTERFACE_GLOSSARY: GlossaryItem[] = [
  { term: 'CRIPP', meaning: 'Cadre de référence international des pratiques professionnelles de l’audit interne (IIA).' },
  { term: 'FRAP', meaning: 'Feuille de révélation et d’analyse de problème.' },
  { term: 'Assertion', meaning: 'Affirmation sur les comptes que l’on cherche à vérifier : validité, exhaustivité, comptabilisation, séparation des exercices, évaluation.' },
  { term: 'Lead / leadsheet', meaning: 'Feuille maîtresse qui regroupe les comptes d’un cycle.' },
  { term: 'Écart', meaning: 'Différence entre deux montants qui devraient être égaux.' },
  { term: 'Pointage', meaning: 'Signe noté pour dire si un contrôle est satisfaisant ou non.' },
  { term: 'Cartographie des risques', meaning: 'Tableau qui liste et cote les risques d’un processus.' },
  { term: 'Criticité', meaning: 'Niveau de gravité d’un risque : probabilité multipliée par impact.' },
  { term: 'PV', meaning: 'Procès-verbal.' },
  { term: 'CUMP', meaning: 'Coût unitaire moyen pondéré.' },
];
