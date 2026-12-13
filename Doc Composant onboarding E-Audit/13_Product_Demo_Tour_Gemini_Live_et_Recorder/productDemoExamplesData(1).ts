export type DemoTargetRole =
  | 'Responsable audit interne'
  | 'Chef de mission audit interne'
  | 'Auditeur interne senior'
  | 'Directeur de l’audit interne'
  | 'Manager audit groupe'
  | 'Responsable service inspection';

export interface DemoPracticalExample {
  role: DemoTargetRole;
  cityCountry: string;
  personaName: string;
  scenario: string;
  actionSteps: string[];
  expectedResult: string;
  commandSample?: string;
  imageUrl?: string;
  imageCaption?: string;
}

export const PRODUCT_DEMO_EXAMPLES_MAP: Record<string, DemoPracticalExample> = {
  // 1. PAGES
  'page-hero-presentation': {
    role: 'Directeur de l’audit interne',
    cityCountry: 'Abidjan Plateau, Côte d’Ivoire',
    personaName: 'Kouassi',
    scenario:
      'Kouassi prépare la réunion de rentrée de sa Direction d’Audit (14 auditeurs) pour un groupe agro-industriel ivoirien et veut montrer en 3 minutes comment les 5 modules couvrent l’audit interne, les risques et la révision comptable.',
    actionSteps: [
      'Ouvrez la Page Hero · Présentation et cliquez sur les flèches latérales pour défiler les 5 logiciels.',
      'Cliquez sur « Parcourir les étapes » sur la diapositive E-audit pro afin d’ouvrir l’aperçu structuré des 15 étapes.',
      'Basculez sur l’onglet Atelier Live en haut à gauche pour passer immédiatement à la démonstration interactive.',
    ],
    expectedResult:
      'Toute l’équipe visualise immédiatement le périmètre de la suite sans installation technique et identifie le module adapté à son pôle.',
    imageUrl: '/assets/aistudio/PAGE_HERO_0e80b304.png',
    imageCaption: 'Page Hero · Présentation générale des logiciels de la suite E-audit',
  },
  'page-hero-atelier-live': {
    role: 'Chef de mission audit interne',
    cityCountry: 'Abidjan Cocody, Côte d’Ivoire',
    personaName: 'Bénédicte',
    scenario:
      'Avant de partir en mission sur le cycle Achats à San-Pédro, Bénédicte veut entraîner ses deux auditeurs juniors à modifier des colonnes, pointer CTR 1..3 et exporter un livrable Word propre.',
    actionSteps: [
      'Sélectionnez « Feuille de couverture » dans les onglets d’écran en haut de l’Atelier Live.',
      'Modifiez directement une cellule de solde dans le tableau puis observez le recalcul instantané de l’Écart.',
      'Faites un clic droit sur la table pour ouvrir le menu contextuel et simuler un export Word ou Excel.',
    ],
    expectedResult:
      'Les juniors maîtrisent la logique d’audit tabulaire et les règles de pointage en moins de 10 minutes avant le départ sur le terrain.',
    imageUrl: '/assets/aistudio/COUVERTURE_A01_bdf834e7.png',
    imageCaption: 'Feuille de couverture interactive dans Atelier Live avec calcul d’écart',
  },
  'page-hero-atelier-pratique': {
    role: 'Auditeur interne senior',
    cityCountry: 'Dakar, Sénégal',
    personaName: 'Aïcha',
    scenario:
      'Aïcha doit produire en temps réel un tableau de tests sur le cumul de fonctions relevé au Design des rapprochements bancaires et ajuster les variables depuis le chat.',
    actionSteps: [
      'Cliquez sur « Démarrer » en bas à gauche du chat ou sur « Coller » dans la barre latérale des commandes.',
      'Adaptez les variables `[Processus]`, `[Contexte de base]` ou `[Nb de lignes]` dans la Zone de saisie.',
      'Cliquez sur Envoyer puis utilisez le Menu contextuel latéral pour analyser ou exporter la table obtenue.',
    ],
    expectedResult:
      'Aïcha obtient sa grille structurée prête pour le dossier de travail et vérifiée selon les normes IIA/CRIPP.',
    imageUrl: '/assets/aistudio/ATELIER_PRATIQUE_11caf276.png',
    imageCaption: 'Atelier pratique : chat d’exécution, menu Démarrer et tables générées',
  },
  'page-sommaire': {
    role: 'Manager audit groupe',
    cityCountry: 'Abidjan · Réseau UEMOA (CI / SN / TG / BF)',
    personaName: 'Sébastien',
    scenario:
      'Sébastien supervise 4 filiales en Afrique de l’Ouest et souhaite suivre l’avancement de l’auto-formation de ses nouveaux auditeurs sur les 9 chapitres méthodologiques.',
    actionSteps: [
      'Parcourez les cartes des 6 logiciels et des 9 chapitres directement depuis la vue Accueil & Sommaire.',
      'Cochez chaque module terminé pour suivre le pourcentage de complétion dans la barre supérieure.',
      'Consultez la colonne Informations clés à droite pour rappeler les 4 règles d’or à l’équipe.',
    ],
    expectedResult:
      'Montée en compétence homogène et traçable de l’ensemble des équipes d’audit du groupe.',
    imageUrl: '/assets/ressources/M1.png',
    imageCaption: 'Vue structurée du manuel de formation et des espaces de travail',
  },
  'page-interface': {
    role: 'Responsable service inspection',
    cityCountry: 'Bouaké, Côte d’Ivoire',
    personaName: 'Moussa',
    scenario:
      'Moussa intègre deux nouveaux inspecteurs bancaires de réseau d’agences qui découvrent l’application pour la première fois et hésitent sur le rôle des icônes de la barre supérieure.',
    actionSteps: [
      'Ouvrez Guide Interface puis parcourez les rubriques « Connexion » et « Boutons de la barre supérieure ».',
      'Cliquez sur « Ouvrir » sur la fiche Connexion pour lancer le diaporama commenté étape par étape.',
      'Utilisez les filtres de captures en bas de page pour comparer chaque écran réel.',
    ],
    expectedResult:
      'Les inspecteurs savent se connecter, basculer en écran large (Wide screen) et retrouver leurs dossiers dès le premier jour.',
    imageUrl: '/assets/ressources/W2.png',
    imageCaption: 'Écran d’accueil et guide visuel de prise en main interface',
  },
  'page-examen-cia': {
    role: 'Auditeur interne senior',
    cityCountry: 'Lomé, Togo',
    personaName: 'Koffi',
    scenario:
      'Koffi prépare la Partie 1 du diplôme CIA (Certified Internal Auditor) en français tout en assurant ses missions en banque à Lomé.',
    actionSteps: [
      'Ouvrez E-CIA EXAM en mode Statique et choisissez une section (ex : A1 Évolution des Trois Lignes) dans le sommaire gauche.',
      'Lisez la fiche de cours structurée puis cliquez sur « QCM Section D » ou sur le filtre « QCM » pour tester vos acquis.',
      'Activez E-learning dans le menu Outils si vous souhaitez écouter la révision audio dans les transports.',
    ],
    expectedResult:
      'Koffi révise les 105 fiches officielles CRIPP 2025 en français et valide immédiatement sa compréhension par les QCM corrigés.',
    imageUrl: '/assets/aistudio/CIA_05a50197.png',
    imageCaption: 'Interface E-CIA EXAM : cours intégral CRIPP 2025 et QCM corrigés',
  },
  'page-etude-cas': {
    role: 'Chef de mission audit interne',
    cityCountry: 'Ouagadougou, Burkina Faso',
    personaName: 'Aminata',
    scenario:
      'Aminata doit auditer les décaissements d’une société cotonnière sans partir d’une page blanche et cherche une commande éprouvée adaptée à la trésorerie.',
    actionSteps: [
      'Ouvrez Études de cas · Commandes et filtrez sur le logiciel E-audit pro ou E-révision.',
      'Repérez le scénario proche de votre besoin (Inventaire de caisse, Rapprochements, Immobilisations DD040).',
      'Copiez la commande affichée et collez-la dans la Zone de saisie de l’Atelier pratique.',
    ],
    expectedResult:
      'Aminata lance son programme de test en moins d’une minute en adaptant uniquement le nom du processus et la période.',
    imageUrl: '/assets/ressources/COUVERTURE_F.png',
    imageCaption: 'Cas pratique structuré de contrôle des inventaires et décaissements',
  },
  'page-faq': {
    role: 'Responsable audit interne',
    cityCountry: 'Cotonou, Bénin',
    personaName: 'Chantal',
    scenario:
      'Un collaborateur obtient une erreur parce qu’il a joint un classeur Excel de 450 lignes en Mode Document. Chantal veut retrouver instantanément la règle officielle.',
    actionSteps: [
      'Ouvrez Manuel FAQ (Top 100) et saisissez « Document » ou « 100 lignes » dans la barre de recherche.',
      'Activez le filtre « Avec commande » pour n’afficher que les réponses accompagnées d’une syntaxe prête à copier.',
      'Partagez la réponse exacte (bascule vers Mode Database) à l’équipe.',
    ],
    expectedResult:
      'Le blocage est résolu en 15 secondes : l’auditeur bascule son fichier volumineux vers Database RAG.',
    imageUrl: '/assets/ressources/M3.png',
    imageCaption: 'Base FAQ opérationnelle pour débloquer instantanément les missions',
  },
  'page-qcm': {
    role: 'Manager audit groupe',
    cityCountry: 'Abidjan, Côte d’Ivoire',
    personaName: 'Jean-Luc',
    scenario:
      'Avant de certifier le passage d’un auditeur junior au grade confirmé dans son cabinet à Abidjan, Jean-Luc lui fait passer les modules d’évaluation sur la syntaxe et les feuilles de couverture.',
    actionSteps: [
      'Sélectionnez le module thématique dans QCM & Évaluation.',
      'Répondez à chaque question et consultez immédiatement l’explication méthodologique en cas d’erreur.',
      'Relevez le score final obtenu en fin de série.',
    ],
    expectedResult:
      'Évaluation objective des connaissances opérationnelles (Mode Document vs Database, règles d’Écart et Assertion, FRAP).',
    imageUrl: '/assets/aistudio/CIA_CHART_f0019fc0.png',
    imageCaption: 'Évaluation interactive et suivi des scores par module',
  },

  // 2. COMPOSANTS PRINCIPAUX, SOUS-COMPOSANTS & BOUTONS
  'comp-header-nav': {
    role: 'Responsable audit interne',
    cityCountry: 'Abidjan Zone 4, Côte d’Ivoire',
    personaName: 'Mariam',
    scenario:
      'Mariam passe rapidement du référentiel théorique d’une étape à son test concret dans l’Atelier pratique lors d’un comité technique.',
    actionSteps: [
      'Repérez la barre d’onglets horizontale en haut à gauche sur n’importe quelle page ou fenêtre.',
      'Cliquez sur Présentation, Atelier Live ou Atelier pratique pour rester dans la fenêtre Hero.',
      'Utilisez l’onglet Navigation juste à droite pour sauter vers un autre module principal.',
    ],
    expectedResult:
      'Passage fluide d’une vue à l’autre en un clic sans jamais perdre le fil de la présentation.',
    imageUrl: '/assets/aistudio/Navigation_badb9bc3.png',
    imageCaption: 'Barre d’onglets unifiée avec onglet actif et bouton Navigation',
  },
  'sub-nav-tab-active': {
    role: 'Auditeur interne senior',
    cityCountry: 'Dakar Plateau, Sénégal',
    personaName: 'Oumar',
    scenario:
      'Oumar travaille simultanément avec 3 fenêtres de formation ouvertes (E-CIA EXAM, Guide Interface, Atelier) et veut identifier d’un coup d’œil la vue active.',
    actionSteps: [
      'Observez la pastille active rouge bordeaux ou rose en tête de la barre PageNavigationTabs.',
      'Lorsque vous ouvrez la fenêtre Hero, cliquez sur les onglets voisins pour basculer entre Présentation, Atelier Live et Atelier pratique.',
    ],
    expectedResult:
      'Repérage immédiat du contexte actif et zéro erreur de manipulation pendant une présentation client.',
    imageUrl: '/assets/aistudio/ATELIER_PRATIQUE_11caf276.png',
    imageCaption: 'Onglet actif mis en évidence devant le bouton Navigation',
  },
  'btn-nav-dropdown': {
    role: 'Chef de mission audit interne',
    cityCountry: 'San-Pédro, Côte d’Ivoire',
    personaName: 'Kouadio',
    scenario:
      'Au milieu d’une fiche FAQ sur la norme 13.6, Kouadio souhaite basculer directement vers E-CIA EXAM puis vers les Études de cas sans fermer et rouvrir de fenêtres.',
    actionSteps: [
      'Cliquez sur le bouton « Navigation v » accolé à l’onglet actif.',
      'Sélectionnez directement la page souhaitée dans la liste verticale à 1 colonne.',
      'Appuyez sur Échap ou cliquez à l’extérieur pour refermer la liste si besoin.',
    ],
    expectedResult:
      'Accès direct aux 10 pages principales de l’application en 2 clics depuis n’importe où.',
    imageUrl: '/assets/aistudio/NAV_751bba47.png',
    imageCaption: 'Liste déroulante Navigation à une colonne des pages principales',
  },
  'comp-tools-bar': {
    role: 'Directeur de l’audit interne',
    cityCountry: 'Abidjan Cocody, Côte d’Ivoire',
    personaName: 'Konan',
    scenario:
      'Konan anime une présentation devant le Comité d’Audit : il a besoin d’un espace épuré en plein écran tout en gardant ses réglages (Thèmes, E-learning, Gemini) regroupés proprement.',
    actionSteps: [
      'Cliquez sur « Outils » en haut à droite pour accéder aux réglages secondaires (Thèmes, Vidéos, E-learning).',
      'Utilisez directement le bouton « Plein écran » juste à côté sans même ouvrir le menu Outils.',
    ],
    expectedResult:
      'En-tête minimaliste et professionnel sur rétroprojecteur tout en gardant tous les outils accessibles.',
    imageUrl: '/assets/aistudio/OUTILSS_c331da5d.png',
    imageCaption: 'Menu Outils regroupant E-learning, Thèmes, Vidéos, Gemini Live et Paramètres',
  },
  'sub-tools-popover': {
    role: 'Manager audit groupe',
    cityCountry: 'Bamako, Mali',
    personaName: 'Salif',
    scenario:
      'Salif préfère travailler en thème Sombre tard le soir et enregistrer un court tutoriel vidéo pour expliquer la loi de Benford à ses auditeurs de Bamako et Niamey.',
    actionSteps: [
      'Ouvrez le menu « Outils » puis dépliez « Thèmes » pour sélectionner Sombre ou Gris foncé.',
      'Activez « Screen Recorder » dans le même menu et lancez l’enregistrement de l’atelier.',
      'Retrouvez ensuite la capsule enregistrée dans l’entrée « Vidéos ».',
    ],
    expectedResult:
      'Personnalisation complète de l’affichage et création de tutoriels internes prêts à être partagés.',
    imageUrl: '/assets/aistudio/parametre_cc942040.png',
    imageCaption: 'Paramétrage des commutateurs et thèmes accessibles via Outils',
  },
  'btn-fullscreen-normal': {
    role: 'Responsable service inspection',
    cityCountry: 'Abidjan Marcory, Côte d’Ivoire',
    personaName: 'Nadia',
    scenario:
      'Nadia analyse une large feuille de couverture comptant 12 colonnes (Soldes BG, PV, Écart, CTR 1..3, Conclusion) et manque de largeur horizontale.',
    actionSteps: [
      'Cliquez sur le bouton « Plein écran » situé directement à côté de Outils.',
      'Analysez l’ensemble des colonnes sans défilement horizontal excessif.',
      'Recliquez sur « Mode normal » au même emplacement pour retrouver les marges standard.',
    ],
    expectedResult:
      'Gain immédiat de lisibilité sur les tableaux larges d’audit et de révision comptable.',
    imageUrl: '/assets/aistudio/bouton_full_screen_d4871e00.png',
    imageCaption: 'Bascule directe Plein écran / Mode normal sans doublon',
  },
  'comp-hero-carousel': {
    role: 'Directeur de l’audit interne',
    cityCountry: 'Dakar, Sénégal',
    personaName: 'Cheikh',
    scenario:
      'Cheikh présente la digitalisation de la Direction Audit Interne au Conseil d’Administration et veut enchaîner les 5 slides clés avec leurs chiffres repères (1 000 contrôles, 25 cycles).',
    actionSteps: [
      'Naviguez sur les 5 diapositives avec les flèches droite/gauche ou la barre de progression supérieure.',
      'Cliquez sur le bouton d’action de la slide (ex : « Parcourir les étapes de révision ») pour zoomer sur les livrables.',
    ],
    expectedResult:
      'Argumentaire visuel clair et convaincant s’appuyant sur des indicateurs métiers vérifiables.',
    imageUrl: '/assets/aistudio/PAGE_HERO_0e80b304.png',
    imageCaption: 'Scène du carrousel Hero et indicateurs métiers par logiciel',
  },
  'sub-elearning-bar': {
    role: 'Auditeur interne senior',
    cityCountry: 'Yamoussoukro, Côte d’Ivoire',
    personaName: 'Gérard',
    scenario:
      'Pendant un déplacement entre Abidjan et Yamoussoukro, Gérard active l’audio guidé sur les chapitres de la Phase de conclusion (FRAP jusqu’au Suivi des recos).',
    actionSteps: [
      'Ouvrez Outils et activez l’interrupteur « E-learning » (et optionnellement « Auto » pour enchaîner les slides).',
      'Utilisez les contrôles Play / Pause / Transcript affichés dans le lecteur audio.',
    ],
    expectedResult:
      'Révision audio autonome sans fatigue visuelle avec défilement synchronisé des schémas.',
    imageUrl: '/assets/aistudio/ETAPE_27d70d91.png',
    imageCaption: 'Lecteur E-learning synchronisé avec les slides de cours',
  },
  'btn-fermer-fenetre': {
    role: 'Chef de mission audit interne',
    cityCountry: 'Abidjan, Côte d’Ivoire',
    personaName: 'Estelle',
    scenario:
      'Après avoir vérifié la structure d’une FRAP dans l’explorateur de diaporama, Estelle veut refermer immédiatement la fenêtre pour revenir au sommaire.',
    actionSteps: [
      'Cliquez sur le bouton « X Fermer » toujours visible à l’extrême droite de l’en-tête.',
      'Ou appuyez simplement sur la touche Échap de votre clavier.',
    ],
    expectedResult:
      'Fermeture propre avec restauration automatique du mode normal si l’écran était en plein écran.',
    imageUrl: '/assets/aistudio/Fenetr_ea691f69.png',
    imageCaption: 'En-tête de fenêtre avec bouton Fermer toujours directement accessible',
  },
  'comp-course-slide-window': {
    role: 'Responsable audit interne',
    cityCountry: 'Niamey, Niger',
    personaName: 'Ibrahim',
    scenario:
      'Ibrahim organise une séance hebdomadaire d’1 heure avec ses auditeurs sur le Chapitre 5 (Feuilles de couverture) et veut projeter les diapositives avec sommaire repliable.',
    actionSteps: [
      'Ouvrez la carte de présentation d’un chapitre puis cliquez sur « Lancer la présentation ».',
      'Repliez si besoin le sommaire gauche pour élargir l’espace d’affichage des tableaux.',
      'Naviguez avec les flèches latérales ou le clavier (Flèche gauche / droite).',
    ],
    expectedResult:
      'Support de formation animé clé en main pour les ateliers internes de service audit.',
    imageUrl: '/assets/aistudio/C1_8335b69b.png',
    imageCaption: 'Fenêtre coulissante de cours avec sommaire gauche et lecteur audio',
  },
  'comp-keyinfo-sidebar': {
    role: 'Auditeur interne senior',
    cityCountry: 'Abidjan, Côte d’Ivoire',
    personaName: 'Prisca',
    scenario:
      'Prisca doute en pleine rédaction d’une commande si son fichier PDF de 18 pages passe en Mode Document ou doit aller en Mode Database.',
    actionSteps: [
      'Jetez un œil à la colonne droite « Informations clés (tous les cours) ».',
      'Lisez le point n°2 : Mode Document limité à 2 documents et < 5 pages ; au-delà, utiliser Database.',
    ],
    expectedResult:
      'Aucune perte de temps ni troncature de données grâce au rappel permanent des 4 règles d’or.',
    imageUrl: '/assets/aistudio/K1_d6031f77.png',
    imageCaption: 'Panneau Informations clés permanent rappelant les 4 règles d’or',
  },

  // 3. COMPOSANTS SPÉCIAUX
  'spec-context-unifie': {
    role: 'Auditeur interne senior',
    cityCountry: 'Abidjan Plateau, Côte d’Ivoire',
    personaName: 'Éric',
    scenario:
      'Éric vient de générer sa cartographie des risques sur le cycle Paie. Il veut ajouter une colonne « Pilote / Responsable » puis exporter l’étape en Rapport Word complet avec le design bordeaux officiel.',
    actionSteps: [
      'Faites un clic droit directement sur le tableau généré dans Atelier Live ou Atelier pratique.',
      'Dans le Menu 1, ajoutez une ligne ou une colonne ; cliquez ensuite sur « Menu 2 (Templates) » en haut du popover.',
      'Choisissez « Exporter template -> Rapport Word complet (.doc) » ou « Classeur Multi-onglets ».',
    ],
    expectedResult:
      'Tableau enrichi sur mesure et exporté immédiatement au format Word/Excel du cabinet sans copier-coller manuel.',
    imageUrl: '/assets/ressources/WhatsApp_Image_2026-02-12_at_12_14_47_1.jpeg',
    imageCaption: 'Export Excel/Word structuré depuis le menu contextuel unifié sur clic droit',
  },
  'spec-context-sous-menu': {
    role: 'Manager audit groupe',
    cityCountry: 'Dakar, Sénégal',
    personaName: 'Mamadou',
    scenario:
      'Lors de la revue d’une feuille de caisse à Dakar, Mamadou veut vérifier la cohérence mathématique d’une colonne puis détecter d’éventuels montants suspects selon la loi de Benford.',
    actionSteps: [
      'Dépliez le panneau « Menu contextuel » à gauche du chat dans Atelier pratique.',
      'Cliquez sur « Arithmétique -> Validation / Rapprochement » puis sur « Risques & Fraude -> Loi de Benford ».',
      'Basculer vers l’onglet « Templates Doc & Modèles » pour préparer l’export multi-onglets du dossier.',
    ],
    expectedResult:
      'Revue analytique et contrôles anti-fraude appliqués directement sur la table active en deux clics.',
    imageUrl: '/assets/aistudio/COUVERTURE_X2_54f6f6e7.png',
    imageCaption: 'Opérations arithmétiques, totaux et revue manager pilotés par sous-menus',
  },
  'spec-zone-saisie': {
    role: 'Auditeur interne senior',
    cityCountry: 'Dakar, Sénégal',
    personaName: 'Aïcha',
    scenario:
      'Aïcha colle une trame de commande pour le test DD155 (25 lignes) dans la zone de saisie et veut vérifier avec Gemini Live qu’aucun paramètre obligatoire ne manque avant l’envoi.',
    actionSteps: [
      'Cliquez dans la zone de saisie du chat : elle s’agrandit automatiquement sur plusieurs lignes.',
      'Renseignez `[Processus]`, `[Nb de lignes]` ou cliquez sur « Rédiger avec Gemini Live » pour ajuster la syntaxe.',
      'Appuyez sur Entrée ou cliquez sur « Envoyer » pour générer le tableau.',
    ],
    expectedResult:
      'Saisie confortable et assistée garantissant une structure de commande valide du premier coup.',
    commandSample: `[Command] = Etape de mission
[Module] = E-revision
[Etape précédente] = Design du contrôle interne
[Etape de mission] = Implementation du contrôle interne
[Test] = DD155
[Contexte de base] = Cumul de fonctions constaté au Design : le comptable fournisseurs émet les paiements et prépare les rapprochements bancaires
[Methodo revision] = Activate
[Modele] : Objectif de contrôle, Travaux a effectuer, Resultat, Tableau de test, Document de test, Echantillon, Conclusion
[Nb de lignes] = 25`,
    imageUrl: '/assets/aistudio/Zone_de_commande_71687036.png',
    imageCaption: 'Zone de saisie multi-lignes avec bouton Démarrer et assistant Gemini Live',
  },
  'spec-menu-demarrer': {
    role: 'Responsable service inspection',
    cityCountry: 'Abidjan & Réseau intérieur, Côte d’Ivoire',
    personaName: 'Bakary',
    scenario:
      'En inspection inopinée dans une agence bancaire à Korhogo, Bakary veut lancer immédiatement une feuille de couverture caisse AA200 sans perdre de temps à taper les crochets au clavier.',
    actionSteps: [
      'Cliquez sur « Démarrer » juste à gauche ou sous la Zone de saisie.',
      'Sélectionnez `E-revision -> Programme de contrôle Trésorerie -> AA200 — Caisse -> Demo ou Normal`.',
      'Modifiez simplement le nom de l’agence dans la zone de saisie puis cliquez sur Envoyer.',
    ],
    expectedResult:
      'Livrable généré en moins de 30 secondes sur le terrain avec toutes les colonnes réglementaires et CTR.',
    imageUrl: '/assets/ressources/capture-page-20260429-173233.png',
    imageCaption: 'Cascade guidée à 4 niveaux du Menu Démarrer (Logiciel -> Phase -> Étape -> Mode)',
  },
  'spec-login': {
    role: 'Responsable audit interne',
    cityCountry: 'Lomé, Togo',
    personaName: 'Sylvie',
    scenario:
      'Sylvie déploie E-audit auprès de son équipe de 6 auditeurs et souhaite que chacun crée son compte isolé avec sa propre Database documentaire tout en gardant un accès Administrateur.',
    actionSteps: [
      'Depuis l’écran d’accueil « Bienvenue sur E-audit », cliquez sur Créer un compte pour suivre l’assistant en 4 étapes (Nom, Email, Mot de passe, Thème).',
      'Lors de la connexion quotidienne, vérifiez votre mot de passe via l’icône œil si besoin.',
      'Utilisez « Accès Administrateur » pour piloter les profils et accès du cabinet ou du service.',
    ],
    expectedResult:
      'Chaque auditeur dispose d’un espace cloisonné pour ses missions et ses pièces jointes sensibles.',
    imageUrl: '/assets/ressources/W2.png',
    imageCaption: 'Écran de connexion principal avec accès auditeur et Accès Administrateur',
  },

  // 4. COMPOSANTS WORKFLOW
  'wf-engine-core': {
    role: 'Chef de mission audit interne',
    cityCountry: 'Abidjan, Côte d’Ivoire',
    personaName: 'Yao',
    scenario:
      'Yao veut comprendre comment une commande texte saisie dans le chat se transforme automatiquement soit en cartouche+matrice (Type 1), soit en bloc de 9 tables (Type 2), soit en FRAP (Type 3).',
    actionSteps: [
      'Dans Atelier Live, basculez entre « Programme de travail », « Feuille de couverture » et « FRAP ».',
      'Observez comment chaque étape adapte le nombre de tables liées et la logique de calcul.',
      'Testez une action sur le tableau puis exportez le résultat.',
    ],
    expectedResult:
      'Compréhension claire du moteur de structuration évitant les erreurs de choix de commande.',
    imageUrl: '/assets/ressources/COUVERTURE_B.png',
    imageCaption: 'Workflow d’exécution produisant les structures normalisées Types 1 à 3',
  },
  'wf-database-rag': {
    role: 'Responsable audit interne',
    cityCountry: 'Abidjan Zone industrielle Vridi, Côte d’Ivoire',
    personaName: 'Hervé',
    scenario:
      'Hervé audite une entreprise industrielle disposant d’un manuel des procédures de 140 pages en PDF et d’une balance générale de 2 800 comptes.',
    actionSteps: [
      'Chargez les documents volumineux dans votre espace Database (et non en pièce jointe directe Mode Document).',
      'Dans la commande, activez `[Database] = activate` et `[Router] = Database`.',
      'Dans Atelier Live, consultez l’onglet « RAG & Aide » pour simuler une requête documentaire.',
    ],
    expectedResult:
      'Les contrôles générés citent fidèlement les règles réelles du manuel interne sans aucune limite de pages.',
    commandSample: `[Command] = Etape de mission
[Processus] = Procédures d'achats et appels d'offres
[Etape de mission] = Programme de travail
[Database] = activate
[Router] = Database
[Nb de lignes] = 30`,
    imageUrl: '/assets/aistudio/capture-page-20260513-145843_fe522c02.png',
    imageCaption: 'Exploitation des référentiels internes complets via le Workflow Database (RAG)',
  },
  'wf-mission-audit': {
    role: 'Chef de mission audit interne',
    cityCountry: 'Dakar & Abidjan, Afrique de l’Ouest',
    personaName: 'Fatoumata',
    scenario:
      'Fatoumata conduit une mission complète sur le cycle Ventes-Clients : elle veut que sa cartographie des risques alimente directement son programme de travail, puis ses tests et ses FRAP.',
    actionSteps: [
      'Suivez l’ordre des 3 phases : Préparation (4.1 à 4.7) -> Réalisation (5.1 à 5.4) -> Conclusion (6.1 à 6.6).',
      'Renseignez `[Etape précédente]` et `[Integration] = integration_min` pour conserver la continuité des risques.',
      'En phase finale, utilisez `Table_Template` pour enchaîner les livrables de clôture.',
    ],
    expectedResult:
      'Dossier de mission 100 % traçable du premier entretien jusqu’au rapport final conforme aux Normes IIA 2025.',
    imageUrl: '/assets/aistudio/PRG_A1_bc9763b8.png',
    imageCaption: 'Chaîne de mission audit pro reliant risques, programme, couverture et FRAP',
  },
  'wf-plan-audit': {
    role: 'Directeur de l’audit interne',
    cityCountry: 'Abidjan Plateau, Côte d’Ivoire',
    personaName: 'Souleymane',
    scenario:
      'En novembre, Souleymane doit présenter au Comité d’Audit le Plan d’audit annuel de l’année N+1 couvrant la banque et ses 3 filiales régionales (CI, Sénégal, Togo).',
    actionSteps: [
      'Ouvrez `Démarrer -> E-audit plan` et lancez successivement l’Univers d’audit et les entretiens management.',
      'Cotez les risques puis exécutez « Hiérarchisation des risques » et « Priorisation des risques ».',
      'Arbitrez la liste des missions selon la capacité en jours-hommes de votre équipe.',
    ],
    expectedResult:
      'Plan annuel d’audit chiffré, hiérarchisé par criticité (Norme 9.4) et immédiatement présentable au Comité d’Audit.',
    imageUrl: '/assets/aistudio/CARTO_A2_ded27494.png',
    imageCaption: 'Matrice de hiérarchisation et priorisation des risques du Plan annuel d’audit',
  },
  'wf-suivi-recos': {
    role: 'Manager audit groupe',
    cityCountry: 'Cotonou, Bénin',
    personaName: 'Armelle',
    scenario:
      'Armelle a validé 6 FRAP en réunion de clôture et souhaite générer automatiquement le Rapport provisoire, le Rapport final et le tableau de Suivi des recommandations avec synthèse des acteurs.',
    actionSteps: [
      'Après validation des FRAP, lancez `[Command] = Table_Template` avec `[Node] = Frap` puis `Synthèse`.',
      'Pour l’étape finale, activez `[Instruction recos]` afin d’obtenir le tableau synthétique des 5 opérations principales.',
      'Exportez le registre final en Excel pour suivre chaque échéance trimestrielle.',
    ],
    expectedResult:
      'Zéro ressaisie entre les constats validés et le tableau de pilotage des plans d’action par direction auditée.',
    commandSample: `[Command] = Table_Template
[Node] = Rapport final
[Instruction recos] = Activate`,
    imageUrl: '/assets/aistudio/Rapport_final_9d01edc1.png',
    imageCaption: 'Consolidation automatique Table_Template vers Rapport final et Suivi des recos',
  },
  'wf-risk-management': {
    role: 'Responsable audit interne',
    cityCountry: 'Ouagadougou, Burkina Faso',
    personaName: 'Boubacar',
    scenario:
      'La Direction Générale demande à Boubacar d’actualiser la cartographie des risques N-1 suite à l’ouverture de 4 nouvelles agences et au déploiement d’un nouveau logiciel de facturation.',
    actionSteps: [
      'Chargez la cartographie N-1 en Database ou en Excel structuré.',
      'Dans `Démarrer -> E-cartographie`, exécutez « Mise à jour cartographie N-1 » en mode Database.',
      'Générez le nouveau Plan d’action de couverture pour les risques passés en zone rouge.',
    ],
    expectedResult:
      'Cartographie réactualisée reflétant les nouveaux risques opérationnels et fraudes sans repartir de zéro.',
    imageUrl: '/assets/aistudio/CARTO_A_dde7b2be.png',
    imageCaption: 'Actualisation dynamique de la cartographie des risques et maîtrise nette',
  },

  // 5. ÉTAPES DE MISSION PAR LOGICIEL (Blocs 2–9 tables & Zones E-CIA)
  'step-eaudit-collecte': {
    role: 'Auditeur interne senior',
    cityCountry: 'Abidjan Marcory, Côte d’Ivoire',
    personaName: 'Clarisse',
    scenario:
      'Clarisse démarre une mission d’audit sur la gestion des stocks et doit envoyer dès lundi matin la liste officielle des documents à collecter et le questionnaire de prise de connaissance au Directeur Logistique.',
    actionSteps: [
      'Choisissez `E-audit pro -> Phase de préparation -> Collecte documentaire` puis `Questionnaire prise de connaissance`.',
      'Précisez `[Processus] = Gestion des stocks et inventaires` et gardez `[Nb de lignes] = 30`.',
      'Exportez le bloc de 2 tables en Word ou Excel pour diffusion aux opérationnels.',
    ],
    expectedResult:
      'Lettre de demande documentaire exhaustive (procédures, bons de sortie, PV d’inventaire) générée en 20 secondes.',
    imageUrl: '/assets/aistudio/Questionnaire_CI_66f07361.png',
    imageCaption: 'Bloc 2 tables : Cartouche d’identification & Tableau Collecte / Questionnaire',
  },
  'step-eaudit-carto': {
    role: 'Chef de mission audit interne',
    cityCountry: 'Dakar, Sénégal',
    personaName: 'Pape',
    scenario:
      'Pape veut modéliser la cartographie des risques d’une filiale de distribution avant l’envoi de l’équipe sur site, avec une matrice à 4 niveaux et les contrôles clés associés.',
    actionSteps: [
      'Sélectionnez `Cartographie des risques` dans E-audit pro avec `[Matrice de criticite] = Matrice numerique - 4 niveau`.',
      'Vérifiez le regroupement à 2 niveaux (table 1b Design) au-dessus des 40 lignes de risques.',
      'Utilisez les résultats criticité rouge/orange pour cadrer l’étape suivante.',
    ],
    expectedResult:
      'Bloc de 3 tables cohérent prêt pour la revue du Directeur d’Audit avant le démarrage des tests.',
    imageUrl: '/assets/ressources/B1.png',
    imageCaption: 'Bloc 3 tables : Cartouche, Design 2 niveaux et Matrice des risques',
  },
  'step-eaudit-prg': {
    role: 'Chef de mission audit interne',
    cityCountry: 'Abidjan Plateau, Côte d’Ivoire',
    personaName: 'Aline',
    scenario:
      'Aline veut concentrer les 20 contrôles prioritaires de son programme de travail sur la caisse principale et exiger une double signature sur chaque PV d’inventaire.',
    actionSteps: [
      'Lancez `Programme de travail` avec `[Integration] = integration_min`.',
      'Ajoutez `[Directive] = Cibler uniquement les opérations d’inventaire de caisse et la double signature` et `[Nb de lignes] = 20`.',
      'Répartissez ensuite les contrôles entre les auditeurs de la mission.',
    ],
    expectedResult:
      'Programme de travail ciblé (3 tables) directement relié aux risques identifiés et pièces probantes à demander.',
    imageUrl: '/assets/ressources/capture-page-20261203-140235.png',
    imageCaption: 'Programme de travail ciblé sur l’inventaire de caisse (Norme 13.6)',
  },
  'step-eaudit-couverture': {
    role: 'Responsable service inspection',
    cityCountry: 'San-Pédro, Côte d’Ivoire',
    personaName: 'Tidiane',
    scenario:
      'En mission d’inspection d’agence à San-Pédro, Tidiane rapproche le solde comptable de caisse (BG) et le solde des PV physiques d’inventaire sur 15 jours d’activité.',
    actionSteps: [
      'Lancez `Feuille couverture` en mode Normal ou Demo pour obtenir le bloc complet de 9 tables liées.',
      'Comparez les soldes dans la Table 5 : si Écart != 0, pointez le contrôle défaillant avec « - », renseignez l’Assertion et concluez « Non-satisfaisant ».',
      'Soumettez le dossier à la Table 8 (Revue manager).',
    ],
    expectedResult:
      'Feuille de travail complète à 9 tables (Signature, Objectifs, Travaux, Test détaillé, Cross-réf, Légendes, Revue manager).',
    imageUrl: '/assets/ressources/COUVERTURE_F.png',
    imageCaption: 'Feuille de couverture complète avec calcul d’écart et pointages CTR 1..3',
  },
  'step-eaudit-frap': {
    role: 'Auditeur interne senior',
    cityCountry: 'Abidjan, Côte d’Ivoire',
    personaName: 'Fanta',
    scenario:
      'Fanta a constaté que 4 PV d’inventaire de caisse sur 10 entre janvier et mars 2026 ne portent pas la signature du superviseur et veut rédiger une FRAP irréprochable.',
    actionSteps: [
      'Utilisez `/Frap` (ou Menu Démarrer -> Phase de conclusion -> FRAP).',
      'Renseignez `[Assertion] = validité, formalisation`, `[Anomalie]` et `[Constat]` chiffré avec dates.',
      'Consolidez ensuite toutes les FRAP en une seule table via `Synthèse des FRAP`.',
    ],
    expectedResult:
      'FRAP structurée en 5 rubriques (Intitulé, Observation, Constat, Risque, Recommandation) prête pour l’audité.',
    imageUrl: '/assets/ressources/FRAP_D.png',
    imageCaption: 'FRAP-AA02-001 générée selon la Norme 14.3 et prête pour la Synthèse',
  },
  'step-eaudit-cloture': {
    role: 'Responsable audit interne',
    cityCountry: 'Dakar, Sénégal',
    personaName: 'Ibrahima',
    scenario:
      'Ibrahima convoque la réunion de clôture avec la Direction Financière à Dakar pour valider 5 constats majeurs et fixer les échéances d’actions correctives.',
    actionSteps: [
      'Générez d’abord le Rapport provisoire (`[Node] = Synthèse`), puis ouvrez `Réunion de clôture`.',
      'Complétez les 8 tables liées (Fiche de séance, Participants, Synthèse arbitrages, Relevé des décisions).',
      'Faites valider les commentaires et engagements directement lors de la séance.',
    ],
    expectedResult:
      'Procès-verbal complet à 8 tables traçant chaque arbitrage contradictoire sans ambiguïté.',
    imageUrl: '/assets/aistudio/Rapport_provisoire_5762b048.png',
    imageCaption: 'Rapport provisoire & Réunion de clôture (8 tables d’arbitrage et validation)',
  },
  'step-eaudit-final-recos': {
    role: 'Directeur de l’audit interne',
    cityCountry: 'Abidjan Plateau, Côte d’Ivoire',
    personaName: 'Dominique',
    scenario:
      'Dominique publie le Rapport final au Conseil d’Administration et remet au Responsable Audit Interne un plan de suivi trimestriel des recommandations.',
    actionSteps: [
      'Exécutez `/Table rapport_final` puis `Table_Template` avec `[Node] = Rapport final`.',
      'Activez `[Instruction recos]` pour obtenir le tableau synthétique des 5 opérations et pilotes.',
      'Exportez en PDF figé pour diffusion officielle et en Excel pour le suivi périodique.',
    ],
    expectedResult:
      'Bloc de 4 tables clôturant la mission et armant le suivi opérationnel des recommandations (Norme 15.2).',
    imageUrl: '/assets/aistudio/Rapport_final_9d01edc1.png',
    imageCaption: 'Rapport final officiel & tableau opérationnel de suivi des recommandations',
  },

  // --- E-CARTOGRAPHIE ---
  'step-carto-ident': {
    role: 'Responsable audit interne',
    cityCountry: 'Lomé, Togo',
    personaName: 'Komlan',
    scenario:
      'Komlan cartographie pour la première fois le cycle Achats / Fournisseurs d’une société portuaire à Lomé et veut recenser tous les risques de collusion et de surfacturation.',
    actionSteps: [
      'Ouvrez `Démarrer -> E-cartographie -> Analyse des risques`.',
      'Lancez `Cartographie des processus`, puis `Question Identification` pour préparer les entretiens opérationnels.',
      'Générez le registre des risques identifiés puis complétez avec vos observations locales.',
    ],
    expectedResult:
      'Bloc de 3 tables complet reliant processus, questionnaires d’entretiens et registre des risques.',
    imageUrl: '/assets/aistudio/CARTO_A_dde7b2be.png',
    imageCaption: 'Bloc 3 tables : Processus, Questionnaires et Registre des risques',
  },
  'step-carto-eval': {
    role: 'Manager audit groupe',
    cityCountry: 'Abidjan, Côte d’Ivoire',
    personaName: 'Régis',
    scenario:
      'Régis consolide la matrice des risques 2026 sur 5 niveaux de criticité afin de comparer l’exposition brute et l’exposition nette après contrôles existants.',
    actionSteps: [
      'Sélectionnez `Évaluation des risques` avec `[Matrice de criticite] = Matrice numerique - 5 niveau`.',
      'Enchaînez avec `Plan d’action de couverture des risques` pour attribuer un pilote à chaque risque critique.',
      'Archivez en Database pour faciliter la future `Mise à jour N-1`.',
    ],
    expectedResult:
      'Bloc de 4 tables prêt pour présentation au Comité des Risques.',
    imageUrl: '/assets/aistudio/CARTO_A2_ded27494.png',
    imageCaption: 'Évaluation Probabilité × Impact 5 niveaux & Plan d’action de couverture',
  },

  // --- E-CONTRÔLE INTERNE ---
  'step-econtrole-tests': {
    role: 'Responsable service inspection',
    cityCountry: 'Bouaké & Korhogo, Côte d’Ivoire',
    personaName: 'Kader',
    scenario:
      'Kader pilote le contrôle permanent de Niveau 1 et Niveau 2 sur 18 agences de microfinance et veut déployer des grilles de vérification mensuelles homogènes.',
    actionSteps: [
      'Ouvrez `Démarrer -> E-contrôle interne`.',
      'Lancez `Grille de contrôle permanent` pour sélectionner les points applicables parmi les 1 200 contrôles permanents.',
      'Testez le workflow avec `Feuille de test contrôle permanent -> Demo (Cas 1)`.',
    ],
    expectedResult:
      'Bloc de 5 tables de surveillance continue détectant immédiatement les ruptures de séparation des tâches en agence.',
    imageUrl: '/assets/aistudio/Questionnaire_CI_66f07361.png',
    imageCaption: 'Grille de contrôle permanent Niveaux 1 & 2 et feuille de couverture associée',
  },

  // --- E-CIA EXAM ---
  'step-cia-zone-cours': {
    role: 'Auditeur interne senior',
    cityCountry: 'Cotonou, Bénin',
    personaName: 'Espérance',
    scenario:
      'Espérance révise le Modèle des Trois Lignes et l’indépendance de l’audit interne (Norme 7.1) avant son passage de la Partie 1 du CIA.',
    actionSteps: [
      'Ouvrez E-CIA EXAM puis dépliez le module souhaité dans la Zone de cours à gauche.',
      'Lisez la fiche structurée (Définition, Portée pratique, Lien avec les Normes 2025).',
      'Utilisez le champ de recherche pour retrouver instantanément n’importe quelle norme CRIPP.',
    ],
    expectedResult:
      'Maîtrise structurée de l’ensemble du programme officiel IIA sans barrière de langue.',
    imageUrl: '/assets/aistudio/CIA_05a50197.png',
    imageCaption: 'Zone de cours E-CIA EXAM : sommaire gauche par sections et fiche normative',
  },
  'step-cia-zones-qcm': {
    role: 'Chef de mission audit interne',
    cityCountry: 'Abidjan, Côte d’Ivoire',
    personaName: 'Rodrigue',
    scenario:
      'Rodrigue organise un challenge interne hebdomadaire avec 25 QCM chronométrés pour préparer ses 4 chefs de mission juniors à l’examen CIA.',
    actionSteps: [
      'Cliquez sur le filtre « QCM » dans E-CIA EXAM ou sur le bouton « QCM Section D » en haut.',
      'Répondez aux cas pratiques en conditions d’examen puis lisez la correction commentée.',
      'Visualisez le graphique de progression et les explications CRIPP associées.',
    ],
    expectedResult:
      'Entraînement intensif sur la banque certifiante (3 000 Q&R) avec correction immédiate.',
    imageUrl: '/assets/aistudio/CIA_CHART_f0019fc0.png',
    imageCaption: 'Zones de QCM E-CIA EXAM avec correction immédiate et modélisations',
  },

  // --- E-REVISION (INCLUT LE CAS EXACT D'AÏCHA À DAKAR !) ---
  'step-rev-planif-matrice': {
    role: 'Auditeur interne senior',
    cityCountry: 'Dakar, Sénégal',
    personaName: 'Aïcha',
    scenario:
      'Lors du Design des « rapprochements bancaires », Aïcha a découvert à Dakar que le comptable fournisseurs émet les paiements et prépare aussi les rapprochements bancaires (cumul de fonctions). Elle veut maintenant lancer l’étape « Implementation du contrôle interne » (test DD155, 25 lignes) en fournissant au logiciel ces résultats du Design, en exigeant l’aide méthodologique de révision et un modèle précis à 7 colonnes (Objectif de contrôle, Travaux a effectuer, Resultat, Tableau de test, Document de test, Echantillon, Conclusion).',
    actionSteps: [
      'Ouvrez `Démarrer -> E-revision -> Planification -> Implementation du contrôle interne` (ou utilisez la Zone de saisie).',
      'Injectez les constats du Design dans `[Contexte de base]` (cumul paiements fournisseurs / rapprochements bancaires à Dakar) et fixez `[Test] = DD155` avec `[Nb de lignes] = 25`.',
      'Activez `[Methodo revision] = Activate` pour obtenir le guide méthodologique en 4 étapes, et précisez les 7 colonnes exactes dans `[Modele]`.',
    ],
    expectedResult:
      'E-révision produit le bloc complet d’Implémentation DD155 (25 lignes sur les 7 colonnes demandées) accompagné de l’aide méthodologique de révision et ciblant le cumul de fonctions détecté au Design.',
    commandSample: `[Command] = Etape de mission
[Module] = E-revision
[Processus] = Rapprochements bancaires
[Etape précédente] = Design du contrôle interne
[Etape de mission] = Implementation du contrôle interne
[Test] = DD155
[Contexte de base] : Lors du Design des rapprochements bancaires à Dakar, le comptable fournisseurs émet les paiements et prépare aussi les rapprochements bancaires (cumul de fonctions).
[Methodo revision] = Activate
[Modele] : Objectif de contrôle, Travaux a effectuer, Resultat, Tableau de test, Document de test, Echantillon, Conclusion
[Nb de lignes] = 25`,
    imageUrl: '/assets/ressources/capture-page-20260429-174846.png',
    imageCaption: 'E-révision : liaison Design -> Implémentation [Contexte de base] et Matrice des comptes',
  },
  'step-rev-lead-analytique': {
    role: 'Manager audit groupe',
    cityCountry: 'Abidjan, Côte d’Ivoire',
    personaName: 'Hélène',
    scenario:
      'Hélène reçoit les balances SYSCOHADA Révisé N et N-1 (en FCFA) d’une filiale ivoirienne et doit isoler en quelques secondes les comptes de charges ayant varié de plus de 30 % ainsi que les nouveaux comptes créés en N.',
    actionSteps: [
      'Joignez les balances N et N-1 puis lancez `Lead_balance = Activate` (ou `[Command] = Leadsheet`).',
      'Consultez la table Lead Balance Bilan & Résultat avec variation en valeur (FCFA) et % en couleur.',
      'Ouvrez le tableau dédié aux comptes nouveaux apparus en N et cliquez sur les X-Ref vers AA040 / DD040.',
    ],
    expectedResult:
      'Revue analytique ISA 520 complète en 5 tables liées permettant de cibler les comptes à tester au détail.',
    commandSample: `Lead_balance = Activate
[Command] = Leadsheet
[Processus] = Trésorerie & Banques (SYSCOHADA)
[Données de base] = pièce jointe`,
    imageUrl: '/assets/aistudio/Leadsheet_A_078ad1aa.png',
    imageCaption: 'Leadsheet Trésorerie SYSCOHADA en FCFA avec variations N/N-1 et X-Ref',
  },
  'step-rev-cycles': {
    role: 'Chef de mission audit interne',
    cityCountry: 'Ouagadougou, Burkina Faso',
    personaName: 'Issa',
    scenario:
      'Issa audite le cycle Trésorerie (AA040 Rapprochements & AA145 Décaissements après la clôture) et les Immobilisations DD040 afin de vérifier les acquisitions et cessions de l’exercice.',
    actionSteps: [
      'Choisissez `E-revision -> Programme de contrôle -> AA040` (ou `DD040`) en mode `Papier de travail`.',
      'Activez le schéma de calcul `(A)+(B)-(C)=(D)` et la tolérance d’écart `(F)=(D)-(E)`.',
      'Reliez chaque ligne à son X-Ref dossier (`I10..I12`) et faites viser en Table 8 (Revue manager).',
    ],
    expectedResult:
      'Dossier complet à 9 tables normalisées prêt pour la signature de l’associé ou du Directeur d’Audit.',
    imageUrl: '/assets/aistudio/COUVERTURE_X2_54f6f6e7.png',
    imageCaption: 'Papier de travail DD040 avec schéma arithmétique (A)+(B)-(C), X-Ref et visa manager',
  },

  // --- E-AUDIT PLAN ---
  'step-plan-univers': {
    role: 'Directeur de l’audit interne',
    cityCountry: 'Abidjan, Côte d’Ivoire',
    personaName: 'Thierry',
    scenario:
      'Thierry recense l’ensemble des 28 processus de sa holding à Abidjan et envoie le questionnaire d’identification des risques stratégiques aux directeurs de pôles.',
    actionSteps: [
      'Ouvrez `Démarrer -> E-audit plan -> Analyse des risques & Plan d’audit`.',
      'Générez l’Univers des processus (`Cartographie des processus`) puis `Question Identification des risques`.',
      'Consolidez les cotations Probabilité × Impact sur l’échelle à 5 niveaux.',
    ],
    expectedResult:
      'Bloc de 4 tables couvrant 100 % de l’univers d’audit avant arbitrage budgétaire.',
    imageUrl: '/assets/aistudio/CARTO_A_dde7b2be.png',
    imageCaption: 'Recensement de l’univers d’audit et évaluation des risques à 5 niveaux',
  },
  'step-plan-priorisation': {
    role: 'Directeur de l’audit interne',
    cityCountry: 'Dakar, Sénégal & Abidjan, Côte d’Ivoire',
    personaName: 'Nathalie',
    scenario:
      'Nathalie dispose de 1 100 jours-hommes d’audit pour l’année et doit défendre devant le Comité d’Audit le choix des 12 missions retenues en priorité absolue.',
    actionSteps: [
      'Lancez `Hiérarchisation des risques` pour classer les processus du score le plus élevé au plus faible.',
      'Exécutez `Priorisation des risques` (`[Command Manuel] = Plan annuel d’audit`).',
      'Exportez la synthèse arbitrée pour la présentation en Comité d’Audit.',
    ],
    expectedResult:
      'Bloc décisionnel de 3 tables alignant ressources d’audit, criticités majeures et conformité Norme 9.4.',
    imageUrl: '/assets/aistudio/Synthese_B_cfd6a548.png',
    imageCaption: 'Hiérarchisation et matrice de priorisation du Plan annuel d’audit',
  },
};
