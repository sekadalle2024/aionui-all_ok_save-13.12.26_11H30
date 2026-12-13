import type { HeroTab } from '../components/PageHeroOverlay';
import type { ChapterId, SoftwareId } from './suiteData';
import {
  DemoPracticalExample,
  DemoTargetRole,
  PRODUCT_DEMO_EXAMPLES_MAP,
} from './productDemoExamplesData';

export type { DemoPracticalExample, DemoTargetRole };

export type ProductDemoCategoryId =
  | 'pages'
  | 'composants-principaux'
  | 'composants-speciaux'
  | 'workflow'
  | 'etapes-mission';

export type ProductDemoKind =
  | 'page'
  | 'component'
  | 'subcomponent'
  | 'button'
  | 'special'
  | 'workflow'
  | 'mission-step';

export type DemoNavigationTarget =
  | { type: 'hero'; tab: HeroTab; explorer?: boolean }
  | { type: 'chapter'; chapterId: ChapterId; slideIndex?: number }
  | { type: 'software'; softwareId: SoftwareId }
  | { type: 'interface'; slideIndex?: number }
  | { type: 'examen-cia'; subMode: 'statique' | 'dynamique'; openSlides?: boolean }
  | { type: 'etude-cas'; openSlides?: boolean }
  | { type: 'faq'; openSlides?: boolean }
  | { type: 'qcm'; openSlides?: boolean };

export interface DemoAccordionSection {
  id: string;
  title: string;
  kind:
    | 'nom'
    | 'description'
    | 'pourquoi'
    | 'fonctionnement'
    | 'exemple'
    | 'correlation'
    | 'tables'
    | 'workflow'
    | 'details';
  content?: string;
  bullets?: string[];
  codeSnippet?: string;
  tableCountLabel?: string;
  correlatedIds?: string[];
  example?: DemoPracticalExample;
}

export interface ProductDemoItem {
  id: string;
  categoryId: ProductDemoCategoryId;
  subGroupLabel: string;
  kind: ProductDemoKind;
  isPage: boolean;
  title: string;
  subtitle: string;
  hierarchyPath: string;
  softwareBadge?: string;
  parentId?: string;
  demoSelectorId: string;
  navigationTarget?: DemoNavigationTarget;
  accordionSections: DemoAccordionSection[];
  practicalExample?: DemoPracticalExample;
}

export interface ProductDemoCategoryMeta {
  id: ProductDemoCategoryId;
  title: string;
  shortTitle: string;
  description: string;
}

export const PRODUCT_DEMO_CATEGORIES: ProductDemoCategoryMeta[] = [
  {
    id: 'pages',
    title: 'Les pages principales',
    shortTitle: 'Pages',
    description: 'Présentation globale de chaque page sans flou d’arrière-plan.',
  },
  {
    id: 'composants-principaux',
    title: 'Composants principaux, sous-composants & boutons',
    shortTitle: 'Composants UI',
    description: 'Barres de navigation, menu Outils, lecteurs audio, fenêtres coulissantes et fiches clés.',
  },
  {
    id: 'composants-speciaux',
    title: 'Composants spéciaux',
    shortTitle: 'Spéciaux',
    description: 'Menus contextuels unifiés et par sous-menus, Zone de saisie, Menu Démarrer et Login.',
  },
  {
    id: 'workflow',
    title: 'Composants Workflow & Database',
    shortTitle: 'Workflow',
    description: 'Workflow, Workflow Database (RAG), Mission audit, Plan audit, Suivi des recos et Risk management.',
  },
  {
    id: 'etapes-mission',
    title: 'Étapes de mission par logiciel',
    shortTitle: 'Étapes & Tables',
    description: 'Blocs de 2 à 9 tables par étape pour les 6 logiciels + Zones Cours/QCM E-CIA EXAM.',
  },
];

const RAW_PRODUCT_DEMO_ITEMS: ProductDemoItem[] = [
  // =========================================================================
  // 1. LES PAGES (isPage: true -> Aucun flou d'arrière-plan)
  // =========================================================================
  {
    id: 'page-hero-presentation',
    categoryId: 'pages',
    subGroupLabel: 'Fenêtre Hero',
    kind: 'page',
    isPage: true,
    title: 'Page Hero · Présentation',
    subtitle: 'Carrousel de découverte des 5 logiciels et bénéfices métier',
    hierarchyPath: 'Pages > Fenêtre Hero > Présentation',
    demoSelectorId: 'page-hero-presentation',
    navigationTarget: { type: 'hero', tab: 'presentation' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Page Hero · Présentation (Onglet Présentation de la fenêtre d’accueil E-audit Suite).',
        bullets: [
          'Niveau hiérarchique : Page principale (niveau 1)',
          'Comportement d’arrière-plan : Sans flou (page complète présentée directement)',
        ],
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Écran vitrine en 5 diapositives présentant E-audit pro, E-cartographie, E-révision, E-contrôle interne et E-CIA EXAM, avec un explorateur d’étapes intégré et la barre audio E-learning.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Permettre à tout auditeur, manager ou commissaire aux comptes de comprendre la proposition de valeur et le flux de travail de la suite en moins de 2 minutes avant d’ouvrir les exercices.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Utilisez les flèches latérales ou le bouton Suivant pour parcourir les 5 logiciels.',
          'Cliquez sur « Parcourir les étapes » sur une slide pour ouvrir le tiroir d’étapes et ses aperçus.',
          'Basculer vers Atelier Live ou Atelier pratique depuis les onglets en haut à gauche.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        content: 'Éléments directement orchestrés dans cette page :',
        correlatedIds: [
          'comp-header-nav',
          'comp-hero-carousel',
          'sub-elearning-bar',
          'comp-tools-bar',
        ],
      },
    ],
  },
  {
    id: 'page-hero-atelier-live',
    categoryId: 'pages',
    subGroupLabel: 'Fenêtre Hero',
    kind: 'page',
    isPage: true,
    title: 'Atelier Live',
    subtitle: 'Espace interactif de simulation des tables, formules et menus contextuels',
    hierarchyPath: 'Pages > Fenêtre Hero > Atelier Live',
    demoSelectorId: 'page-hero-atelier-live',
    navigationTarget: { type: 'hero', tab: 'atelier-live' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Atelier Live (`HeroAtelierWorkspace`) — Bac à sable interactif à tables vivantes.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Simulateur fidèle du workspace E-audit permettant de choisir entre 4 écrans (Programme de travail, Feuille de couverture, FRAP, Commande libre), d’éditer les cellules et d’ouvrir le menu contextuel au clic droit.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Donner une maîtrise immédiate des manipulations de tables (ajout de colonnes, calcul d’écart, pointage CTR, export Word/Excel, interrogation RAG) sans attendre un serveur externe.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Sélectionnez un écran type ou composez une commande via l’onglet Démarrer.',
          'Faites un clic droit sur n’importe quelle table générée pour basculer entre Menu 1 et Menu 2 (Templates).',
          'Interrogez l’onglet Database RAG ou sollicitez Gemini Live pour générer une commande.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        content: 'Composants actifs dans Atelier Live :',
        correlatedIds: [
          'spec-context-unifie',
          'spec-zone-saisie',
          'wf-database-rag',
          'page-hero-atelier-pratique',
        ],
      },
    ],
  },
  {
    id: 'page-hero-atelier-pratique',
    categoryId: 'pages',
    subGroupLabel: 'Fenêtre Hero',
    kind: 'page',
    isPage: true,
    title: 'Atelier pratique',
    subtitle: 'Terminal Chat & exécution en direct avec Menu Démarrer et sous-menus contextuels',
    hierarchyPath: 'Pages > Fenêtre Hero > Atelier pratique',
    demoSelectorId: 'page-hero-atelier-pratique',
    navigationTarget: { type: 'hero', tab: 'atelier-pratique' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Atelier pratique (`CommandExecutionView`) — Poste complet d’exécution des commandes n8n.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Interface combinant le panneau des commandes préparées, la barre latérale du Menu Contextuel par sous-menu, le bouton Démarrer complet à 4 niveaux et la zone de chat temps réel.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Permettre à l’utilisateur de passer de la théorie aux vrais livrables d’audit en exécutant des commandes structurées et en manipulant les tableaux générés.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Cliquez sur « Coller » dans la liste de gauche ou choisissez une étape dans « Démarrer ».',
          'Ajustez les paramètres dans la zone de saisie ou demandez une suggestion à Gemini.',
          'Cliquez sur Envoyer puis exploitez les menus contextuels sur les tables produites.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        content: 'Composants spéciaux hébergés dans Atelier pratique :',
        correlatedIds: [
          'spec-menu-demarrer',
          'spec-zone-saisie',
          'spec-context-sous-menu',
          'spec-context-unifie',
        ],
      },
    ],
  },
  {
    id: 'page-sommaire',
    categoryId: 'pages',
    subGroupLabel: 'Manuel principal',
    kind: 'page',
    isPage: true,
    title: 'Accueil & Sommaire',
    subtitle: 'Hub central des 9 chapitres de formation et des 6 logiciels de la suite',
    hierarchyPath: 'Pages > Accueil & Sommaire',
    demoSelectorId: 'page-sommaire',
    navigationTarget: { type: 'chapter', chapterId: 'sommaire' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Accueil & Sommaire (`SommaireView` dans le layout principal à 3 colonnes).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Vue d’ensemble structurée autour de la barre latérale des chapitres à gauche, la carte maîtresse au centre (Progression, 6 fiches logiciels et 9 chapitres) et les Informations clés à droite.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Offrir un point d’ancrage clair permettant de reprendre un chapitre, suivre sa progression et accéder en un clic à chaque outil ou fiche logiciel.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Sélectionnez un chapitre dans la barre latérale ou dans les cartes du sommaire.',
          'Marquez chaque chapitre terminé pour actualiser la barre de progression locale.',
          'Utilisez l’onglet Navigation du header pour basculer vers les modules spécialisés.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        content: 'Composants structurants de cette vue :',
        correlatedIds: [
          'comp-header-nav',
          'comp-keyinfo-sidebar',
          'comp-course-slide-window',
        ],
      },
    ],
  },
  {
    id: 'page-interface',
    categoryId: 'pages',
    subGroupLabel: 'Guides & Référentiels',
    kind: 'page',
    isPage: true,
    title: 'Guide Interface',
    subtitle: 'Présentation visuelle de la connexion, du chat, des boutons et de l’espace de travail',
    hierarchyPath: 'Pages > Guide Interface',
    demoSelectorId: 'page-interface',
    navigationTarget: { type: 'interface' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Guide Interface (`InterfaceView`) — Documentation illustrée de l’ergonomie E-audit.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Page dédiée aux composants de l’application cible : écran de connexion / création de compte en 4 étapes, barre supérieure, historique des chats et modes Document / Database.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Familiariser l’utilisateur avec chaque icône et zone d’interaction de la suite avant sa première session réelle.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Parcourez les rubriques (Connexion, Espace de travail, Boutons, Modes).',
          'Ouvrez les captures en haute définition ou lancez la présentation coulissante guidée.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        content: 'Inclut notamment la documentation du composant Login :',
        correlatedIds: ['spec-login', 'comp-course-slide-window', 'comp-tools-bar'],
      },
    ],
  },
  {
    id: 'page-examen-cia',
    categoryId: 'pages',
    subGroupLabel: 'Certification IIA',
    kind: 'page',
    isPage: true,
    title: 'E-CIA EXAM (Statique & Dynamique)',
    subtitle: 'Module certifiant CIA : 105 fiches de cours, QCM intégrés et flux API n8n',
    hierarchyPath: 'Pages > E-CIA EXAM',
    demoSelectorId: 'page-examen-cia',
    navigationTarget: { type: 'examen-cia', subMode: 'statique', openSlides: true },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-CIA EXAM (`ExamenCiaView` & `ExamenCiaHeroOverlay`) — Mode Statique et Mode Dynamique.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Préparation complète à l’examen Certified Internal Auditor en français, structurée en fiches théoriques (Sections A à E), entraînement QCM interactif et mode Dynamique connecté.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Aligner la pratique opérationnelle sur les logiciels E-audit avec la maîtrise académique et normative exigée par l’IIA (Normes CRIPP 2025).',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Basculez entre le mode Statique (cours + QCM intégrés) et le mode Dynamique.',
          'Filtrez par section (A1 à E) via le sommaire latéral gauche ou le champ de recherche.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        content: 'Zones pédagogiques spécialisées de E-CIA EXAM :',
        correlatedIds: ['step-cia-zone-cours', 'step-cia-zones-qcm', 'comp-tools-bar'],
      },
    ],
  },
  {
    id: 'page-etude-cas',
    categoryId: 'pages',
    subGroupLabel: 'Cas pratiques',
    kind: 'page',
    isPage: true,
    title: 'Études de cas · Commandes',
    subtitle: 'Scénarios d’audit réels classés par logiciel avec commandes prêtes à copier',
    hierarchyPath: 'Pages > Études de cas · Commandes',
    demoSelectorId: 'page-etude-cas',
    navigationTarget: { type: 'etude-cas', openSlides: false },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Études de cas · Commandes (`EtudeCasView` & `EtudeCasHeroOverlay`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bibliothèque de cas pratiques réels couvrant chaque logiciel de la suite avec contexte métier, commande exacte, variables appliquées et résultats attendus.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Donner des modèles éprouvés immédiatement réutilisables dans l’Atelier pratique pour produire des livrables conformes.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Filtrez par logiciel cible ou recherchez un thème métier (Trésorerie, Achats, Paie).',
          'Copiez la commande ou ouvrez le lecteur diaporama en plein écran.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        content: 'Se prolonge naturellement vers :',
        correlatedIds: ['page-hero-atelier-pratique', 'spec-zone-saisie', 'comp-header-nav'],
      },
    ],
  },
  {
    id: 'page-faq',
    categoryId: 'pages',
    subGroupLabel: 'Assistance & Méthode',
    kind: 'page',
    isPage: true,
    title: 'Manuel FAQ (Top 100)',
    subtitle: '100 questions/réponses classées en 10 domaines opérationnels et normatifs',
    hierarchyPath: 'Pages > Manuel FAQ (Top 100)',
    demoSelectorId: 'page-faq',
    navigationTarget: { type: 'faq', openSlides: false },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Manuel FAQ Top 100 (`FaqView` & `FaqHeroOverlay`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Base de connaissances structurée en 10 domaines couvrant la prise en main, la syntaxe des variables, les 3 phases de mission, E-révision SYSCOHADA et le dépannage.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Résoudre instantanément les interrogations fréquentes des auditeurs avec une réponse méthodologique et, lorsque pertinent, la commande associée.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Choisissez l’un des 10 domaines dans la grille ou filtrez uniquement les questions contenant une commande.',
          'Lancez le diaporama FAQ pour naviguer question par question avec lecture E-learning.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        content: 'Partage les composants globaux :',
        correlatedIds: ['comp-header-nav', 'comp-tools-bar', 'sub-elearning-bar'],
      },
    ],
  },
  {
    id: 'page-qcm',
    categoryId: 'pages',
    subGroupLabel: 'Évaluation',
    kind: 'page',
    isPage: true,
    title: 'QCM & Évaluation',
    subtitle: 'Modules de validation des acquis par thématique avec correction commentée',
    hierarchyPath: 'Pages > QCM & Évaluation',
    demoSelectorId: 'page-qcm',
    navigationTarget: { type: 'qcm', openSlides: false },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'QCM & Évaluation (`QcmView` & `QcmHeroOverlay`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Batterie de questionnaires à choix multiples par module de formation permettant de vérifier l’assimilation des règles d’or, des formules d’écart et des normes d’audit.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Valider concrètement la maîtrise opérationnelle après l’étude des chapitres et des études de cas.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Sélectionnez un module dans le sélecteur ou ouvrez le simulateur QCM plein écran.',
          'Validez chaque réponse pour afficher le corrigé détaillé et votre score.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        content: 'Lié directement aux composants de navigation et de test :',
        correlatedIds: ['step-cia-zones-qcm', 'comp-header-nav', 'comp-tools-bar'],
      },
    ],
  },

  // =========================================================================
  // 2. COMPOSANTS PRINCIPAUX, SOUS-COMPOSANTS & BOUTONS
  // =========================================================================
  {
    id: 'comp-header-nav',
    categoryId: 'composants-principaux',
    subGroupLabel: 'Navigation globale',
    kind: 'component',
    isPage: false,
    title: 'Barre de navigation par onglets',
    subtitle: 'Composant unifié PageNavigationTabs présent sur toutes les pages et fenêtres',
    hierarchyPath: 'Composants principaux > Navigation > PageNavigationTabs',
    demoSelectorId: 'comp-header-nav',
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'PageNavigationTabs (Composant principal d’orientation transversale).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bandeau compact d’onglets regroupant les vues de la fenêtre courante (ex : Présentation / Atelier Live / Atelier pratique) suivi immédiatement de l’onglet Navigation.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Éviter la multiplication de boutons isolés dispersés sur les pages et garantir une navigation homogène vers toutes les pages principales de l’application.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'S’adapte automatiquement au thème clair (header principal) ou sombre (fenêtres overlay).',
          'Met en évidence la page ou le sous-onglet actif en rose/bordeaux.',
          'Fournit un accès direct à l’onglet Navigation sur sa droite.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        content: 'Sous-composants et boutons contenus dans cette barre :',
        correlatedIds: ['sub-nav-tab-active', 'btn-nav-dropdown', 'comp-tools-bar'],
      },
    ],
  },
  {
    id: 'sub-nav-tab-active',
    categoryId: 'composants-principaux',
    subGroupLabel: 'Navigation globale > Sous-composant',
    kind: 'subcomponent',
    isPage: false,
    parentId: 'comp-header-nav',
    title: 'Onglet Page / Mode actif',
    subtitle: 'Indicateur contextuel de la vue courante et commutateur d’onglets locaux',
    hierarchyPath: 'Composants principaux > PageNavigationTabs > Onglet actif',
    demoSelectorId: 'sub-nav-tab-active',
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Onglet actif / commutateur contextuel (`role="tab"`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Sous-composant affichant le libellé et l’icône de la page active (ex : Sommaire, Guide Interface, E-CIA EXAM) ou les onglets de travail locaux de la fenêtre courante.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Ancrer visuellement l’utilisateur dans sa position actuelle avant d’ouvrir le menu déroulant Navigation.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Reçoit la propriété `active` qui applique la couleur d’accentuation principale (`#ec4899` en mode overlay, `#8B0000` en mode standard).',
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['comp-header-nav', 'btn-nav-dropdown'],
      },
    ],
  },
  {
    id: 'btn-nav-dropdown',
    categoryId: 'composants-principaux',
    subGroupLabel: 'Navigation globale > Bouton',
    kind: 'button',
    isPage: false,
    parentId: 'comp-header-nav',
    title: 'Bouton & Liste Navigation (1 colonne)',
    subtitle: 'Menu déroulant vertical recensant uniquement les pages principales',
    hierarchyPath: 'Composants principaux > PageNavigationTabs > Bouton Navigation',
    demoSelectorId: 'btn-nav-dropdown',
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Bouton Navigation (`Navigation v`) + Menu déroulant une colonne.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bouton placé juste après l’onglet actif ouvrant une liste déroulante claire en 1 colonne vers les 10 destinations principales de l’application.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Remplacer les anciens boutons isolés et offrir un saut direct d’une page majeure à une autre sans repasser par l’accueil.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Un clic ouvre la liste déroulante sous l’onglet et signale l’élément courant par une coche.',
          'Équipé d’une fermeture automatique au clic extérieur ou via la touche Échap.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['comp-header-nav', 'sub-nav-tab-active', 'page-sommaire'],
      },
    ],
  },
  {
    id: 'comp-tools-bar',
    categoryId: 'composants-principaux',
    subGroupLabel: 'Outils & Paramètres',
    kind: 'component',
    isPage: false,
    title: 'Barre Outils & Contrôles rapides',
    subtitle: 'Groupe ToolsMenuButton unifié dans toutes les fenêtres et en-têtes',
    hierarchyPath: 'Composants principaux > Barre Outils (`ToolsMenuButton`)',
    demoSelectorId: 'comp-tools-bar',
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'ToolsMenuButton — Barre unifiée Outils & Plein écran.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bloc de commande présent à droite de chaque en-tête (page principale et fenêtres overlay) regroupant les réglages avancés sous « Outils » tout en gardant Plein écran accessible.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Désencombrer les barres supérieures en regroupant Live Gemini, Thèmes, Vidéos, E-learning et Screen Recorder dans un tiroir propre, tout en évitant tout doublon Plein écran / Mode normal.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Centralise les préférences via `ScreenRecorderContext` et `ThemeContext`.',
          'Affiche un témoin actif sur « Outils » lorsqu’un switch ou enregistrement est en cours.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['sub-tools-popover', 'btn-fullscreen-normal', 'sub-elearning-bar'],
      },
    ],
  },
  {
    id: 'sub-tools-popover',
    categoryId: 'composants-principaux',
    subGroupLabel: 'Outils & Paramètres > Sous-composant',
    kind: 'subcomponent',
    isPage: false,
    parentId: 'comp-tools-bar',
    title: 'Menu déroulant Outils',
    subtitle: 'Regroupement des options E-learning, Thèmes, Vidéos, Live Gemini, Product Demo et Paramètres',
    hierarchyPath: 'Composants principaux > Barre Outils > Menu déroulant Outils',
    demoSelectorId: 'sub-tools-popover',
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Popover du bouton Outils (`Outils · v`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Liste structurée donnant accès aux commutateurs globaux (E-learning, Auto, Plein écran Auto, Thèmes Sombre/Clair, Screen Recorder), à la Vidéothèque, à Live Gemini, au Product Demo Tour et aux Paramètres.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Mettre à disposition l’ensemble des utilitaires transversaux sans jamais surcharger la barre de titre des fenêtres.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Chaque switch reflète immédiatement l’état global mémorisé dans le navigateur.',
          'Les options masquées par l’utilisateur restent configurables depuis l’entrée « Paramètres ».',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['comp-tools-bar', 'btn-fullscreen-normal', 'sub-elearning-bar'],
      },
    ],
  },
  {
    id: 'btn-fullscreen-normal',
    categoryId: 'composants-principaux',
    subGroupLabel: 'Outils & Paramètres > Bouton',
    kind: 'button',
    isPage: false,
    parentId: 'comp-tools-bar',
    title: 'Bouton Plein écran / Mode normal',
    subtitle: 'Bascule directe sans doublon, synchronisée avec l’API Fullscreen',
    hierarchyPath: 'Composants principaux > Barre Outils > Bouton Plein écran / Mode normal',
    demoSelectorId: 'btn-fullscreen-normal',
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Bouton direct `Plein écran` / `Mode normal` (`toggleFullscreenManual`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bouton unique situé immédiatement à côté de « Outils » (toujours visible même lorsque les autres switches sont repliés dans Outils), basculant dynamiquement entre Plein écran et Mode normal.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Garantir un accès instantané au confort plein écran lors des démonstrations et enregistrements vidéo, sans jamais créer de doublons sur une même page.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Met à jour l’état `isFullscreen` dans `ScreenRecorderContext`, élargit le conteneur hôte et gère proprement `requestFullscreen` / `exitFullscreen`.',
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['comp-tools-bar', 'sub-tools-popover', 'btn-fermer-fenetre'],
      },
    ],
  },
  {
    id: 'comp-hero-carousel',
    categoryId: 'composants-principaux',
    subGroupLabel: 'Fenêtre Hero',
    kind: 'component',
    isPage: false,
    title: 'Carrousel Hero & Bandeau E-learning',
    subtitle: 'Composant central des 5 slides de présentation et de l’explorateur d’étapes',
    hierarchyPath: 'Composants principaux > Carrousel Hero',
    demoSelectorId: 'comp-hero-carousel',
    navigationTarget: { type: 'hero', tab: 'presentation' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Carrousel Hero & Explorateur (`PageHeroOverlay` mode Présentation).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Carte visuelle grand format couplant illustration métier, indicateurs clés (1 000 contrôles, 15 étapes, 25 cycles), boutons d’action et progression en 5 segments.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Présenter chaque logiciel de manière rythmée et interactive, compatible avec le guidage audio automatique et la navigation tactile/clavier.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Les boutons Précédent/Suivant, la barre de progression et les flèches clavier changent de slide.',
          'Le bouton « Parcourir les étapes » ouvre le tiroir dédié sans quitter la fenêtre.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['page-hero-presentation', 'sub-elearning-bar', 'btn-fermer-fenetre'],
      },
    ],
  },
  {
    id: 'sub-elearning-bar',
    categoryId: 'composants-principaux',
    subGroupLabel: 'Audio & E-learning > Sous-composant',
    kind: 'subcomponent',
    isPage: false,
    parentId: 'comp-hero-carousel',
    title: 'Barre audio E-learning (`ElearningAudioBar`)',
    subtitle: 'Lecteur de synthèse vocale / MP3 synchronisé aux slides avec avancement automatique',
    hierarchyPath: 'Composants principaux > ElearningAudioBar',
    demoSelectorId: 'sub-elearning-bar',
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'ElearningAudioBar (`useSlideAudioPlayer`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Sous-composant audio intégré aux présentations permettant d’activer la narration guidée, lire le transcript écrit, suivre le minutage et enchaîner les diapositives automatiquement.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Transformer chaque diaporama du manuel (Hero, Chapitres, Interface, FAQ, E-CIA EXAM) en formation audio autonome ou en support de capture vidéo.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Active la piste audio pré-générée (ou la synthèse vocale de secours) à la demande.',
          'Déclenche `onEnded` lorsque `Auto` est actif pour passer à la slide suivante.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['comp-tools-bar', 'comp-hero-carousel', 'comp-course-slide-window'],
      },
    ],
  },
  {
    id: 'btn-fermer-fenetre',
    categoryId: 'composants-principaux',
    subGroupLabel: 'Fenêtres overlay > Bouton',
    kind: 'button',
    isPage: false,
    parentId: 'comp-tools-bar',
    title: 'Bouton Fermer fenêtre (`X Fermer`)',
    subtitle: 'Fermeture directe des fenêtres modales et diaporamas sans détour par Outils',
    hierarchyPath: 'Composants principaux > En-tête Overlay > Bouton Fermer',
    demoSelectorId: 'btn-fermer-fenetre',
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Bouton Fermer (`Fermer` / icône `X`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bouton d’action primaire placé à l’extrême droite des en-têtes de fenêtres (Page Hero, E-CIA EXAM, Études de cas, FAQ, QCM, Slides de cours).',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Assurer que l’utilisateur puisse toujours quitter une fenêtre plein écran ou overlay en un clic ou via Échap, indépendamment du repli des paramètres dans Outils.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Ferme proprement l’overlay courant, libère l’éventuel mode fullscreen navigateur et restaure le focus sur la vue parente.',
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['btn-fullscreen-normal', 'comp-tools-bar', 'comp-course-slide-window'],
      },
    ],
  },
  {
    id: 'comp-course-slide-window',
    categoryId: 'composants-principaux',
    subGroupLabel: 'Lecteur de chapitres',
    kind: 'component',
    isPage: false,
    title: 'Fenêtre coulissante de cours (`CourseSlideWindow`)',
    subtitle: 'Diaporama pédagogique à sommaire gauche, slides structurées et barre E-learning',
    hierarchyPath: 'Composants principaux > CourseSlideWindow',
    demoSelectorId: 'comp-course-slide-window',
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'CourseSlideWindow — Fenêtre modale/coulissante de cours pas à pas.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Conteneur de présentation des chapitres et captures haute résolution avec barre d’outils unifiée, sommaire interne et navigation Précédent / Suivant.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Isoler chaque leçon dans un format de présentation concentré, sans distraction, prêt pour la lecture audio ou l’enregistrement vidéo.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Se déclenche depuis la carte CourseOverviewCard de n’importe quel chapitre.',
          'Intègre PageNavigationTabs, ToolsMenuButton et ElearningAudioBar.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['sub-elearning-bar', 'comp-tools-bar', 'btn-fermer-fenetre'],
      },
    ],
  },
  {
    id: 'comp-keyinfo-sidebar',
    categoryId: 'composants-principaux',
    subGroupLabel: 'Colonne droite globale',
    kind: 'component',
    isPage: false,
    title: 'Panneau Informations clés (`KeyInfoSidebar`)',
    subtitle: 'Mémo permanent des 4 règles d’or et liens rapides (tous les cours)',
    hierarchyPath: 'Composants principaux > KeyInfoSidebar',
    demoSelectorId: 'comp-keyinfo-sidebar',
    navigationTarget: { type: 'chapter', chapterId: 'sommaire' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'KeyInfoSidebar — Colonne droite persistante « Informations clés (tous les cours) ».',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Panneau latéral fixe rappelant la règle des 30 secondes (Démarrer), la limite Mode Document vs Database, la règle de syntaxe `[Nb de lignes] = 30`, la cohérence Feuille de couverture et les guides officiels.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Garder les principes critiques toujours sous les yeux de l’auditeur quel que soit le chapitre consulté dans le corps principal.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Reste collé (sticky) sur grand écran à droite du contenu principal.',
          'Permet d’accéder au guide officiel et aux ressources complémentaires.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['page-sommaire', 'spec-menu-demarrer', 'wf-database-rag'],
      },
    ],
  },

  // =========================================================================
  // 3. COMPOSANTS SPÉCIAUX
  // =========================================================================
  {
    id: 'spec-context-unifie',
    categoryId: 'composants-speciaux',
    subGroupLabel: 'Dossier Menu contextuel',
    kind: 'special',
    isPage: false,
    title: 'Menu contextuel (unifié)',
    subtitle: 'Menu contextuel flottant sur clic droit (Menu 1 Actions Base ↔ Menu 2 Templates Doc & Onglets)',
    hierarchyPath: 'Composants spéciaux > Dossier menu contextuel > Menu contextuel (unifié)',
    demoSelectorId: 'spec-context-unifie',
    navigationTarget: { type: 'hero', tab: 'atelier-live' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Menu contextuel unifié (`AtelierTemplateContextMenu` + gestionnaire contextuel flottant sur tables).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Menu flottant déclenché par un clic droit directement sur n’importe quelle table générée dans Atelier Live ou Atelier pratique, combinant les actions de cellule/tableau (Menu 1) et les Templates Doc/Excel multi-onglets (Menu 2).',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Offrir à l’auditeur un contrôle bureautique immédiat (insérer une ligne, recalculer un écart, exporter un rapport Word complet ou un classeur multi-onglets) à l’endroit exact du curseur.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Menu 1 (Actions Base) : sélection ligne/colonne, ajout/suppression CRUD, calcul arithmétique, analyse Risques & Fraude.',
          'Menu 2 (Templates Doc & Onglets) : import/export Word tables, Rapport Word complet avec design, Feuille Excel/CSV, Classeur Multi-onglets.',
          'Le bouton « Menu 1 / Templates » en haut du popover permet d’alterner instantanément sans perdre sa sélection.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: [
          'spec-context-sous-menu',
          'page-hero-atelier-live',
          'page-hero-atelier-pratique',
        ],
      },
    ],
  },
  {
    id: 'spec-context-sous-menu',
    categoryId: 'composants-speciaux',
    subGroupLabel: 'Dossier Menu contextuel',
    kind: 'special',
    isPage: false,
    title: 'Menu contextuel (par sous-menu)',
    subtitle: 'Barre latérale organisée en groupes thématiques : Base, Lignes, Colonnes, Arithmétique, Risques, Templates',
    hierarchyPath: 'Composants spéciaux > Dossier menu contextuel > Menu contextuel (par sous-menu)',
    demoSelectorId: 'spec-context-sous-menu',
    navigationTarget: { type: 'hero', tab: 'atelier-pratique' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Menu contextuel par sous-menus (`ContextMenuSidebar` dans Atelier pratique).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Panneau structuré regroupant par familles l’ensemble des opérations applicables sur la table DOM active : Édition & Sélection, Lignes CRUD, Colonnes, Arithmétique, Risques & Fraude, Échantillon & Papier de travail, Templates & Modèles.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Visualiser en un seul coup d’œil l’intégralité des capacités du menu contextuel, repérer les actions compatibles avec la table active et exécuter ou piloter des actions en formation.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Bascule entre les onglets `Actions Base` et `Templates Doc & Modèles`.',
          'Inspecte automatiquement le DOM de la dernière table générée (nombre de lignes, colonnes, présence d’Écart) et met en évidence l’action exécutée.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['spec-context-unifie', 'page-hero-atelier-pratique', 'spec-zone-saisie'],
      },
    ],
  },
  {
    id: 'spec-zone-saisie',
    categoryId: 'composants-speciaux',
    subGroupLabel: 'Composant Zone de saisie',
    kind: 'special',
    isPage: false,
    title: 'Zone de saisie (Composer Commandes & Chat)',
    subtitle: 'Champ multi-lignes de paramètres structurés + boutons Démarrer, Gemini et Envoyer',
    hierarchyPath: 'Composants spéciaux > Composant zone de saisie > Zone de saisie',
    demoSelectorId: 'spec-zone-saisie',
    navigationTarget: { type: 'hero', tab: 'atelier-live' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Zone de saisie des commandes (`HeroAtelierWorkspace` & `CommandExecutionView` Composer).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Boîte de composition multi-lignes conçue pour éditer des variables `[Command]`, `[Processus]`, `[Modele]`, `[Directive]` ou coller des modèles préparés avant exécution.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Permettre à la fois l’édition manuelle fine des paramètres et le pré-remplissage instantané via le Menu Démarrer ou l’assistant Gemini Live.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Saisissez directement ou cliquez sur « Coller » / « Démarrer » pour injecter la syntaxe exacte.',
          'Utilisez le bouton « Gemini » pour générer un brouillon de commande guidé par le contexte métier.',
          'Appuyez sur « Envoyer » (ou Ctrl+Entrée) pour produire la table structurée correspondante.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['spec-menu-demarrer', 'wf-engine-core', 'page-hero-atelier-pratique'],
      },
    ],
  },
  {
    id: 'spec-menu-demarrer',
    categoryId: 'composants-speciaux',
    subGroupLabel: 'Composant Menu Démarrer',
    kind: 'special',
    isPage: false,
    title: 'Menu démarrer (`DemarrerMenu`)',
    subtitle: 'Menu en cascade à 4 niveaux : Logiciel -> Phase/Cycle -> Étape -> Mode d’exécution',
    hierarchyPath: 'Composants spéciaux > Composant menu démarrer > Menu démarrer',
    demoSelectorId: 'spec-menu-demarrer',
    navigationTarget: { type: 'hero', tab: 'atelier-pratique' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Menu démarrer (`DemarrerMenu` + sélecteur multi-niveaux de `DEMARRER_TREE`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Menu arborescent à 4 niveaux permettant de produire n’importe quel livrable en moins de 30 secondes sans retenir la syntaxe par cœur : Logiciel, Phase ou Cycle comptable, Étape, puis Mode (`Normal`, `Avancé`, `Document`, `Database`, `Methodo`, `Guide`).',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Supprimer la barrière de mémorisation des commandes et standardiser les livrables de toute une direction d’audit.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Niveau 1 : Choisissez le logiciel (`E-audit pro`, `E-revision`, `E-cartographie`, `E-audit plan`, `E-contrôle interne`, `E-CIA exam`).',
          'Niveau 2 : Choisissez la phase de mission ou le cycle SYSCOHADA.',
          'Niveau 3 & 4 : Choisissez l’étape puis le mode désiré ; la commande s’injecte automatiquement dans la Zone de saisie.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['spec-zone-saisie', 'wf-mission-audit', 'step-eaudit-collecte'],
      },
    ],
  },
  {
    id: 'spec-login',
    categoryId: 'composants-speciaux',
    subGroupLabel: 'Composant Login',
    kind: 'special',
    isPage: false,
    title: 'Composant login (« Bienvenue sur E-audit »)',
    subtitle: 'Écran de connexion, bouton œil mot de passe, accès Administrateur et inscription en 4 étapes',
    hierarchyPath: 'Composants spéciaux > Composant login > Composant login',
    demoSelectorId: 'spec-login',
    navigationTarget: { type: 'interface', slideIndex: 0 },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Composant Login & Assistant d’inscription (Rubrique Connexion du Guide Interface).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Composant d’entrée sécurisée de la suite E-audit comprenant les champs Email & Mot de passe (avec icône œil de vérification), le bouton « Se connecter », l’Accès Administrateur et le parcours d’inscription en 4 étapes (nom, email, mot de passe, thème).',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Cloisonner les dossiers de mission, le historique de conversations et la Database documentaire propre à chaque auditeur ou cabinet.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Documenté et illustré dans la rubrique « Connexion & Inscription » du Guide Interface.',
          'Saisissez Email et Mot de passe ou lancez la création de profil guidée en 4 étapes avant de choisir votre logiciel.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['page-interface', 'comp-course-slide-window', 'wf-database-rag'],
      },
    ],
  },

  // =========================================================================
  // 4. COMPOSANTS WORKFLOW (Uniquement ceux réellement présents dans le projet)
  // =========================================================================
  {
    id: 'wf-engine-core',
    categoryId: 'workflow',
    subGroupLabel: 'Catégorie : workflow · Nature : workflow',
    kind: 'workflow',
    isPage: false,
    title: 'Workflow d’exécution des commandes (`workflow`)',
    subtitle: 'Chaîne : Menu Démarrer / Saisie -> Moteur Type 1 / Type 2 / Type 3 -> Table & Exports',
    hierarchyPath: 'Composants Workflow > workflow > Workflow d’exécution',
    demoSelectorId: 'wf-engine-core',
    navigationTarget: { type: 'hero', tab: 'atelier-live' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Workflow central d’exécution (`Catégorie : workflow · Nature : workflow`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Pipeline complet transformant une instruction structurée en tableaux normalisés : Type 1 (Cartouche + Design 2 niveaux + Lignes), Type 2 (Feuille de test jusqu’à 9 tables liées) ou Type 3 (FRAP structurée).',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Garantir une structuration constante et exploitable instantanément en Word ou Excel quelle que soit l’étape demandée.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          '1. Choix de la commande via Menu Démarrer ou saisie directe.',
          '2. Analyse des variables `[Command]`, `[Modele]`, `[Nature de test]`, `[Nb de lignes]`.',
          '3. Rendu des tables interactives avec édition en ligne, calcul d’écart et menus contextuels.',
        ],
      },
      {
        id: 'workflow',
        title: 'Catégories & Nature du workflow',
        kind: 'workflow',
        bullets: [
          'Catégories : workflow · workflow database',
          'Nature : workflow (cycle générique de génération & export)',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['wf-database-rag', 'spec-zone-saisie', 'spec-context-unifie'],
      },
    ],
  },
  {
    id: 'wf-database-rag',
    categoryId: 'workflow',
    subGroupLabel: 'Catégorie : workflow database · Nature : workflow database',
    kind: 'workflow',
    isPage: false,
    title: 'Workflow Database RAG (`workflow database`)',
    subtitle: 'Indexation et interrogation documentaire multi-fichiers pour manuels, balances et N-1',
    hierarchyPath: 'Composants Workflow > workflow database > Mode Database & RAG',
    demoSelectorId: 'wf-database-rag',
    navigationTarget: { type: 'hero', tab: 'atelier-live' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Workflow Database / RAG (`Catégorie : workflow database · Nature : workflow database`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Circuit de traitement basé sur l’espace documentaire persistant (technique RAG) permettant d’exploiter des corpus dépassant les limites du Mode Document (< 2 docs, < 100 lignes Excel, < 5 pages).',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Permettre à E-audit d’extraire procédures internes, historiques d’incidents, balances complètes et cartographies N-1 sans troncature.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Activez `[Database] = activate` ou `[Router] = Database` dans la commande.',
          'Dans Atelier Live, l’onglet `Database RAG` illustre la recherche sémantique sur les pièces du dossier.',
        ],
      },
      {
        id: 'workflow',
        title: 'Catégories & Nature du workflow',
        kind: 'workflow',
        bullets: [
          'Catégories : workflow · workflow database',
          'Nature : workflow database (Routage [Router] = Database / Document)',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['wf-engine-core', 'comp-keyinfo-sidebar', 'wf-mission-audit'],
      },
    ],
  },
  {
    id: 'wf-mission-audit',
    categoryId: 'workflow',
    subGroupLabel: 'Catégorie : workflow & workflow database · Nature : mission audit',
    kind: 'workflow',
    isPage: false,
    title: 'Workflow Mission d’audit (E-audit pro · 15 étapes)',
    subtitle: 'Enchaînement complet : Préparation (4.1–4.7) -> Réalisation (5.1–5.4) -> Conclusion (6.1–6.6)',
    hierarchyPath: 'Composants Workflow > Nature : mission audit',
    demoSelectorId: 'wf-mission-audit',
    navigationTarget: { type: 'software', softwareId: 'e-audit-pro' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Workflow Mission d’audit (`Catégories : workflow, workflow database · Nature : mission audit`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Orchestration séquentielle des 15 étapes de la méthodologie IIA/CRIPP 2025 dans E-audit pro, reliant chaque étape à sa précédente via `[Etape précédente]` et `[Integration]`.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Assurer la traçabilité intégrale du dossier de travail : aucun risque identifié en préparation n’est perdu lors des tests ou des FRAP.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Phase de préparation : Collecte documentaire -> Questionnaire -> Processus -> Risques -> RCI -> Orientation -> Programme de travail.',
          'Phase de réalisation : Feuilles de couverture avec formules d’écart et pointage CTR.',
          'Phase de conclusion : FRAP -> Synthèse -> Rapport provisoire -> Clôture -> Rapport final -> Suivi des recos.',
        ],
      },
      {
        id: 'workflow',
        title: 'Catégories & Nature du workflow',
        kind: 'workflow',
        bullets: [
          'Catégories : workflow · workflow database',
          'Nature : mission audit',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: [
          'step-eaudit-collecte',
          'step-eaudit-couverture',
          'wf-suivi-recos',
        ],
      },
    ],
  },
  {
    id: 'wf-plan-audit',
    categoryId: 'workflow',
    subGroupLabel: 'Catégorie : workflow · Nature : plan audit',
    kind: 'workflow',
    isPage: false,
    title: 'Workflow Plan d’audit annuel (`E-audit plan`)',
    subtitle: 'Chaîne à 8 étapes : Univers d’audit -> Cotation des risques -> Hiérarchisation -> Plan priorisé',
    hierarchyPath: 'Composants Workflow > Nature : plan audit',
    demoSelectorId: 'wf-plan-audit',
    navigationTarget: { type: 'software', softwareId: 'e-audit-manager' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Workflow Plan d’audit (`Catégorie : workflow · Nature : plan audit`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Flux décisionnel conforme à la Norme 9.4 permettant de transformer l’univers des processus et la cartographie des risques en plan annuel d’audit arbitré pour le Comité d’Audit.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Objectiver la programmation annuelle des missions d’audit selon les risques critiques et la capacité en jours-hommes de l’équipe.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Recense les processus puis interroge le management.',
          'Cote les risques (ou met à jour N-1), hiérarchise puis produit la matrice de priorisation.',
        ],
      },
      {
        id: 'workflow',
        title: 'Catégories & Nature du workflow',
        kind: 'workflow',
        bullets: [
          'Catégories : workflow · workflow database',
          'Nature : plan audit',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-plan-univers', 'step-plan-priorisation', 'wf-risk-management'],
      },
    ],
  },
  {
    id: 'wf-suivi-recos',
    categoryId: 'workflow',
    subGroupLabel: 'Catégorie : workflow & workflow database · Nature : suivi des recos',
    kind: 'workflow',
    isPage: false,
    title: 'Workflow Suivi des recommandations (`Table_Template`)',
    subtitle: 'Chaîne automatisée : FRAP -> Synthèse -> Rapport provisoire -> Rapport final -> Suivi des recos',
    hierarchyPath: 'Composants Workflow > Nature : suivi des recos',
    demoSelectorId: 'wf-suivi-recos',
    navigationTarget: { type: 'chapter', chapterId: 'parcours' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Workflow Suivi des recommandations (`Catégories : workflow, workflow database · Nature : suivi des recos`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Chaîne aval déclenchée via `[Command] = Table_Template` + `[Node]`, transformant automatiquement les FRAP en synthèse, rapports provisoire/final puis registre de suivi opérationnel des recommandations (Norme 15.2).',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Éliminer toute ressaisie entre les constats de terrain et le tableau de pilotage des échéances et preuves attendues.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Prend en entrée le nœud précédent (`[Node] = Frap`, `Synthèse`, `Rapport final`).',
          'Avec l’option `[Instruction recos]`, insère un tableau synthétique complémentaire des 5 opérations principales et acteurs avant l’export.',
        ],
      },
      {
        id: 'workflow',
        title: 'Catégories & Nature du workflow',
        kind: 'workflow',
        bullets: [
          'Catégories : workflow · workflow database',
          'Nature : suivi des recos',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-eaudit-frap', 'step-eaudit-final-recos', 'wf-mission-audit'],
      },
    ],
  },
  {
    id: 'wf-risk-management',
    categoryId: 'workflow',
    subGroupLabel: 'Catégorie : workflow & workflow database · Nature : Risk management',
    kind: 'workflow',
    isPage: false,
    title: 'Workflow Risk management (`E-cartographie`)',
    subtitle: 'Chaîne : Processus -> Questionnement -> Identification -> Évaluation -> Plan de couverture -> MàJ N-1',
    hierarchyPath: 'Composants Workflow > Nature : Risk management',
    demoSelectorId: 'wf-risk-management',
    navigationTarget: { type: 'software', softwareId: 'e-cartographie' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'Workflow Risk management (`Catégories : workflow, workflow database · Nature : Risk management`).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Processus méthodologique complet de cartographie et d’actualisation des risques s’appuyant sur 1 000 risques de référence et les grilles d’évaluation à 4 ou 5 niveaux.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Permettre aux directions des risques et auditeurs de mesurer la criticité brute puis nette après dispositifs de maîtrise.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Enchaîne découpage des processus, entretiens opérationnels et cotation Probabilité × Impact.',
          'Le mode Database permet l’actualisation annuelle directe de la cartographie N-1.',
        ],
      },
      {
        id: 'workflow',
        title: 'Catégories & Nature du workflow',
        kind: 'workflow',
        bullets: [
          'Catégories : workflow · workflow database',
          'Nature : Risk management',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-carto-ident', 'step-carto-eval', 'wf-plan-audit'],
      },
    ],
  },

  // =========================================================================
  // 5. ÉTAPES DE MISSION PAR LOGICIEL (Blocs de 2 à 9 tables + Zones E-CIA)
  // =========================================================================

  // --- E-AUDIT PRO ---
  {
    id: 'step-eaudit-collecte',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-audit pro',
    softwareBadge: 'E-audit pro',
    kind: 'mission-step',
    isPage: false,
    title: 'Collecte documentaire & Prise de connaissance',
    subtitle: 'Bloc de 2 tables · Phase de préparation (Normes 13.1 & 13.2)',
    hierarchyPath: 'Étapes de mission > E-audit pro > Collecte & Prise de connaissance',
    demoSelectorId: 'step-eaudit-collecte',
    navigationTarget: { type: 'chapter', chapterId: 'parcours' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-audit pro — Étapes Collecte documentaire & Questionnaire de prise de connaissance.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bloc de démarrage de mission combinant la liste structurée des pièces justificatives à obtenir et les questions d’entretien auprès des responsables opérationnels.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Sécuriser la compréhension du processus dès les premières heures et formaliser les demandes documentaires avec destinataires.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Génère en Type 1 un cartouche d’identification suivi du tableau détaillé de 30 lignes personnalisable via `[Modele]`.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (2 tables)',
        kind: 'tables',
        tableCountLabel: '2 tables',
        bullets: [
          'Table 1 — Cartouche d’identification : Étape, Processus, Référence & Nombre de lignes',
          'Table 2 — Tableau principal : Processus, Sous-processus, Document / Questionnaire, Direction & Opérationnel',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-eaudit-carto', 'wf-mission-audit', 'spec-menu-demarrer'],
      },
    ],
  },
  {
    id: 'step-eaudit-carto',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-audit pro',
    softwareBadge: 'E-audit pro',
    kind: 'mission-step',
    isPage: false,
    title: 'Cartographie processus, Risques & RCI',
    subtitle: 'Bloc de 3 tables · Design 2 niveaux, matrice Probabilité×Impact & contrôles clés',
    hierarchyPath: 'Étapes de mission > E-audit pro > Cartographie & RCI',
    demoSelectorId: 'step-eaudit-carto',
    navigationTarget: { type: 'hero', tab: 'presentation', explorer: true },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-audit pro — Cartographie des processus, Cartographie des risques & Référentiel de contrôle interne.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bloc analytique central de la phase de préparation reliant les sous-processus, causes racines, probabilités/impacts, criticités brute/nette et dispositifs de maîtrise.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Hiérarchiser objectivement les risques de la mission afin de concentrer les travaux de terrain sur les zones critiques.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'La table `table 1b - Modélisation design` regroupe les colonnes sous des en-têtes de niveau 1 (ex : Analyse du risque, Dispositif de maîtrise) au-dessus des 40 lignes détaillées.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (3 tables)',
        kind: 'tables',
        tableCountLabel: '3 tables',
        bullets: [
          'Table 1 — Cartouche Mission, Cycle & Matrice de criticité (4 ou 5 niveaux)',
          'Table 1b — Modélisation design (regroupement hiérarchique Niveau 1 / Niveau 2)',
          'Table 2 — Matrice détaillée des risques & contrôles clés (30 à 40 lignes)',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-eaudit-prg', 'step-eaudit-collecte', 'wf-mission-audit'],
      },
    ],
  },
  {
    id: 'step-eaudit-prg',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-audit pro',
    softwareBadge: 'E-audit pro',
    kind: 'mission-step',
    isPage: false,
    title: 'Rapport d’orientation & Programme de travail',
    subtitle: 'Bloc de 3 tables · Cadrage des objectifs & 40 contrôles reliés aux risques',
    hierarchyPath: 'Étapes de mission > E-audit pro > Orientation & Programme de travail',
    demoSelectorId: 'step-eaudit-prg',
    navigationTarget: { type: 'hero', tab: 'atelier-live' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-audit pro — Rapport d’orientation & Programme de travail (Norme 13.6).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bloc de transition vers l’exécution traduisant la cartographie des risques en points de contrôle précis, assertions associées, techniques d’audit et pièces probantes demandées.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Donner à l’équipe d’audit une feuille de route exploitable immédiatement sur le terrain avec référence à chaque risque couvert.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Accepte `[Integration] = integration_min` pour absorber les risques prioritaires et `[Directive]` pour orienter les vérifications.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (3 tables)',
        kind: 'tables',
        tableCountLabel: '3 tables',
        bullets: [
          'Table 1 — Cartouche Étape, Méthode (« Contrôles clés par les risques ») & Réf. Cartographie',
          'Table 1b — Architecture Design (Identification -> Risque -> Travaux d’audit)',
          'Table 2 — Programme de travail détaillé (Sous-processus, Point de contrôle, Assertion, Document)',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-eaudit-carto', 'step-eaudit-couverture', 'page-hero-atelier-live'],
      },
    ],
  },
  {
    id: 'step-eaudit-couverture',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-audit pro',
    softwareBadge: 'E-audit pro',
    kind: 'mission-step',
    isPage: false,
    title: 'Feuille de couverture (Feuille de test)',
    subtitle: 'Bloc complet de 9 tables · Signature, Objectifs, Tests arithmétiques, Pointage CTR 1..3 & Revue',
    hierarchyPath: 'Étapes de mission > E-audit pro > Feuille de couverture',
    demoSelectorId: 'step-eaudit-couverture',
    navigationTarget: { type: 'hero', tab: 'atelier-live' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-audit pro — Feuille de couverture / Feuille de test complète (Norme 14.6).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Dossier de travail Type 2 structuré en un bloc unifié de 9 tables liées, allant de la signature du préparateur jusqu’à la revue finale du manager et aux calculs d’écarts.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Assurer une piste d’audit irréprochable conformant chaque test aux formules comptables et aux pointages `+ / - / N/A`.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Calcule automatiquement l’Écart selon `[Nature de test]`, valide les assertions dès qu’un contrôle est « - », et propose les modes `[Demo]` et `[Revue]`.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (9 tables)',
        kind: 'tables',
        tableCountLabel: '9 tables',
        bullets: [
          'Table 0 — Signature worksheet (Préparateur, Date, Référentiel)',
          'Table 1 — Identification de la feuille (Test, Référence AA050, Processus)',
          'Table 2 — Objectifs de contrôle',
          'Table 3 — Travaux à effectuer',
          'Table 4 — Synthèse et résultats des tests',
          'Table 5 — Feuille de test détaillée (Données, Écart, Assertion, CTR 1..3, Conclusion)',
          'Table 6 — Cross-références documentaires',
          'Table 7 — Légende des symboles de pointage',
          'Table 8 — Revue manager / Supervision',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-eaudit-prg', 'step-eaudit-frap', 'spec-context-unifie'],
      },
    ],
  },
  {
    id: 'step-eaudit-frap',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-audit pro',
    softwareBadge: 'E-audit pro',
    kind: 'mission-step',
    isPage: false,
    title: 'FRAP & Synthèse des FRAP',
    subtitle: 'Bloc de 3 tables · Fiche 5 rubriques (Norme 14.3) et tableau de consolidation',
    hierarchyPath: 'Étapes de mission > E-audit pro > FRAP & Synthèse',
    demoSelectorId: 'step-eaudit-frap',
    navigationTarget: { type: 'hero', tab: 'atelier-live' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-audit pro — FRAP (Feuille de Révélation et d’Analyse de Problème) & Synthèse des FRAP.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bloc de conclusion transformant les anomalies relevées sur les feuilles de couverture en fiches normalisées à 5 sections puis en tableau synoptique multi-FRAP.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Formaliser rigoureusement les faits, leurs causes, risques associés et recommandations exploitables avant la rédaction du rapport.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Rédigé en Type 3 (`Intitulé / Observation / Constat / Risque / Recommandation`) puis consolidé via `[Command] = Table_Template` + `[Node] = Frap`.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (3 tables)',
        kind: 'tables',
        tableCountLabel: '3 tables',
        bullets: [
          'Table 1 — Cartouche Étape, Norme 14.3 & Assertion touchée',
          'Table 2 — Corps structuré de la FRAP (5 rubriques : Intitulé, Observation, Constat, Risque, Recommandation)',
          'Table 3 — Tableau consolidé Synthèse des FRAP (ensemble des anomalies de la mission)',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-eaudit-couverture', 'step-eaudit-cloture', 'wf-suivi-recos'],
      },
    ],
  },
  {
    id: 'step-eaudit-cloture',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-audit pro',
    softwareBadge: 'E-audit pro',
    kind: 'mission-step',
    isPage: false,
    title: 'Rapport provisoire & Réunion de clôture',
    subtitle: 'Bloc de 8 tables · Synthèse contradictoire, participants, arbitrages et validation',
    hierarchyPath: 'Étapes de mission > E-audit pro > Rapport provisoire & Réunion de clôture',
    demoSelectorId: 'step-eaudit-cloture',
    navigationTarget: { type: 'chapter', chapterId: 'parcours' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-audit pro — Rapport provisoire & Réunion de clôture (Normes 11.3 & 14.5).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Ensemble documentaire préparant la présentation contradictoire aux audités et consignant les commentaires, arbitrages et délais convenus lors de la réunion de clôture.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Assurer l’adhésion du management avant diffusion du rapport final en traçant chaque point discuté et décision arrêtée.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Produit successivement le tableau Rapport provisoire (`[Node] = Synthèse`) et le dossier complet à 8 tables de la Réunion de clôture.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (8 tables)',
        kind: 'tables',
        tableCountLabel: '8 tables',
        bullets: [
          'Table 0 — Fiche de séance & Validation',
          'Table 1 — Identification de la réunion',
          'Table 2 — Objectifs de la réunion de clôture',
          'Table 3 — Participants (Direction auditée & Équipe d’audit)',
          'Table 4 — Synthèse générale des arbitrages',
          'Table 5 — Relevé détaillé des constats débattus et décisions arrêtées',
          'Table 6 — Documents de référence associés',
          'Table 8 — Suites et validation finale',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-eaudit-frap', 'step-eaudit-final-recos', 'wf-suivi-recos'],
      },
    ],
  },
  {
    id: 'step-eaudit-final-recos',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-audit pro',
    softwareBadge: 'E-audit pro',
    kind: 'mission-step',
    isPage: false,
    title: 'Rapport final & Suivi des recommandations',
    subtitle: 'Bloc de 4 tables · Rapport définitif, plan d’action et tableau Instruction recos',
    hierarchyPath: 'Étapes de mission > E-audit pro > Rapport final & Suivi recos',
    demoSelectorId: 'step-eaudit-final-recos',
    navigationTarget: { type: 'chapter', chapterId: 'parcours' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-audit pro — Rapport final (Norme 15.1) & Suivi des recos (Norme 15.2).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bloc final de la mission regroupant le Rapport final consolidé avec réponses auditées et le tableau opérationnel de suivi des recommandations (responsables, échéances, état d’avancement, preuves).',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Clôturer formellement la mission tout en armant la direction d’audit pour le suivi périodique des plans d’action.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Se déclenche par `Table_Template` (`[Node] = Rapport final`) ou `/Table rapport_final`, avec insertion du tableau synthétique de 5 lignes si `[Instruction recos]` est activé.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (4 tables)',
        kind: 'tables',
        tableCountLabel: '4 tables',
        bullets: [
          'Table 1 — Cartouche Rapport final / Suivi des recommandations',
          'Table 2 — Matrice du Rapport final consolidé (avec réponses du management)',
          'Table 3 — Synthèse opérationnelle `[Instruction recos]` (5 actions clés & pilotes)',
          'Table 4 — Tableau de suivi des recommandations (Échéance, Statut, Preuve attendue)',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['wf-suivi-recos', 'step-eaudit-cloture', 'spec-context-unifie'],
      },
    ],
  },

  // --- E-CARTOGRAPHIE ---
  {
    id: 'step-carto-ident',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-cartographie',
    softwareBadge: 'E-cartographie',
    kind: 'mission-step',
    isPage: false,
    title: 'Processus, Questionnaire & Identification des risques',
    subtitle: 'Bloc de 3 tables · Découpage des cycles, entretiens et base des 1 000 risques',
    hierarchyPath: 'Étapes de mission > E-cartographie > Processus & Identification',
    demoSelectorId: 'step-carto-ident',
    navigationTarget: { type: 'software', softwareId: 'e-cartographie' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-cartographie — Cartographie des processus, Questionnaires & Identification des risques.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Premier bloc de `E-cartographie` permettant de structurer les processus auditables, préparer les questionnaires de recensement et lister les risques de fraude ou opérationnels.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Construire un référentiel des risques exhaustif avant toute phase de cotation.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Accessible via `Démarrer -> E-cartographie -> Analyse des risques` en mode Normal, Avancé, Document ou Database.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (3 tables)',
        kind: 'tables',
        tableCountLabel: '3 tables',
        bullets: [
          'Table 1 — Structure des Processus, Sous-processus et Opérations',
          'Table 2 — Questionnaire d’identification des risques auprès des opérationnels',
          'Table 3 — Registre d’identification des risques (Causes, Risques, Impact potentiel)',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-carto-eval', 'wf-risk-management', 'spec-menu-demarrer'],
      },
    ],
  },
  {
    id: 'step-carto-eval',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-cartographie',
    softwareBadge: 'E-cartographie',
    kind: 'mission-step',
    isPage: false,
    title: 'Évaluation, Plan de couverture & MàJ N-1',
    subtitle: 'Bloc de 4 tables · Criticité 5 niveaux, couverture des risques et réactualisation N-1',
    hierarchyPath: 'Étapes de mission > E-cartographie > Évaluation & Couverture',
    demoSelectorId: 'step-carto-eval',
    navigationTarget: { type: 'software', softwareId: 'e-cartographie' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-cartographie — Évaluation des risques, Plan d’action de couverture & Mise à jour N-1.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Second bloc de `E-cartographie` dédié au scoring Probabilité × Impact, à l’évaluation de la criticité nette, aux plans de couverture et à la mise à jour annuelle depuis la cartographie N-1.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Suivre dans le temps l’évolution de l’exposition aux risques et piloter les plans d’action de réduction des risques majeurs.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Applique `[Matrice de criticite]` (4 ou 5 niveaux) et exploite le Mode Database pour comparer N vs N-1.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (4 tables)',
        kind: 'tables',
        tableCountLabel: '4 tables',
        bullets: [
          'Table 1 — Grille de cotation Probabilité × Impact (Matrice 4 ou 5 niveaux)',
          'Table 2 — Matrice Criticité brute, Dispositifs de maîtrise & Criticité nette',
          'Table 3 — Plan d’action de couverture des risques critiques',
          'Table 4 — Tableau comparatif de Mise à jour cartographie N-1 -> N',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-carto-ident', 'wf-risk-management', 'wf-plan-audit'],
      },
    ],
  },

  // --- E-CONTRÔLE INTERNE ---
  {
    id: 'step-econtrole-tests',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-contrôle interne',
    softwareBadge: 'E-contrôle interne',
    kind: 'mission-step',
    isPage: false,
    title: 'Grille de contrôle permanent & Feuille de test',
    subtitle: 'Bloc de 5 tables · Contrôles de Niveaux 1 & 2 (1 200 contrôles permanents)',
    hierarchyPath: 'Étapes de mission > E-contrôle interne > Surveillance permanente N1/N2',
    demoSelectorId: 'step-econtrole-tests',
    navigationTarget: { type: 'software', softwareId: 'e-controle' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-contrôle interne — Grille de contrôle permanent & Feuille de test Niveaux 1 & 2.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Ensemble opérationnel pour la 1re et la 2e ligne de défense permettant de déployer les contrôles quotidiens/mensuels sur caisses, agences et opérations comptables et d’en documenter les tests.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Détecter les anomalies de conformité en continu avant le passage de l’audit interne ou des régulateurs.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Accessible dans `Démarrer -> E-contrôle interne` avec mode Normal (grille 1 200 contrôles) et Cas 1 du Mode Démo sur feuille de test.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (5 tables)',
        kind: 'tables',
        tableCountLabel: '5 tables',
        bullets: [
          'Table 1 — Identification du périmètre de contrôle permanent (Agences / Caisses)',
          'Table 2 — Grille des contrôles permanents de Niveau 1 & Niveau 2',
          'Table 3 — Feuille de couverture contrôle permanent (Cas 1)',
          'Table 4 — Calcul arithmétique des écarts & pointage CTR',
          'Table 5 — Relevé de non-conformités & Actions correctives immédiates',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-eaudit-couverture', 'spec-menu-demarrer', 'wf-engine-core'],
      },
    ],
  },

  // --- E-CIA EXAM (Zone de cours + Zones de QCM) ---
  {
    id: 'step-cia-zone-cours',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-CIA EXAM',
    softwareBadge: 'E-CIA EXAM',
    kind: 'mission-step',
    isPage: false,
    title: 'Zone de cours E-CIA EXAM',
    subtitle: '105 fiches structurées (Sections A à E), sommaire latéral & audio E-learning',
    hierarchyPath: 'Étapes de mission > E-CIA EXAM > Zone de cours',
    demoSelectorId: 'step-cia-zone-cours',
    navigationTarget: { type: 'examen-cia', subMode: 'statique', openSlides: true },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-CIA EXAM — Zone de cours (Statique 105 fiches & Dynamique API n8n).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Espace de lecture académique organisant tout le programme officiel CIA en modules accordéon à gauche et contenu détaillé à droite (Définition, Principes clés, Application et Lien avec les Normes CRIPP 2025).',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Permettre une révision progressive et structurée du programme officiel IIA directement en français.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Choisissez une section dans l’arbre gauche (A1 Évolution 3 Lignes, A2 Les 6 Principes, etc.) ou filtrez par mot-clé.',
          'Naviguez fiche par fiche avec les boutons inférieurs `<- Fiche précédente` et `Fiche suivante ->`.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-cia-zones-qcm', 'page-examen-cia', 'sub-elearning-bar'],
      },
    ],
  },
  {
    id: 'step-cia-zones-qcm',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-CIA EXAM',
    softwareBadge: 'E-CIA EXAM',
    kind: 'mission-step',
    isPage: false,
    title: 'Zones de QCM E-CIA EXAM',
    subtitle: 'Banque interactive (3 000 Q&R), choix multiples, justification CRIPP & score live',
    hierarchyPath: 'Étapes de mission > E-CIA EXAM > Zones de QCM',
    demoSelectorId: 'step-cia-zones-qcm',
    navigationTarget: { type: 'examen-cia', subMode: 'statique', openSlides: true },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-CIA EXAM — Zones de QCM (Commutateur Cours / QCM & Simulateur d’examen).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Zone d’entraînement interactive basculable à tout moment depuis l’onglet `QCM` ou les boutons `QCM Section` en haut de la fenêtre E-CIA EXAM.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Ancrer les notions théoriques lues dans la Zone de cours grâce à une mise en situation immédiate de type examen blanc.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        bullets: [
          'Cliquez sur une proposition de réponse pour déclencher le retour visuel immédiat (correct / erroné).',
          'Consultez l’explication argumentée et suivez le score cumulé de la série.',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-cia-zone-cours', 'page-examen-cia', 'page-qcm'],
      },
    ],
  },

  // --- E-RÉVISION ---
  {
    id: 'step-rev-planif-matrice',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-REVISION',
    softwareBadge: 'E-REVISION',
    kind: 'mission-step',
    isPage: false,
    title: 'Design contrôle interne & Matrice des comptes',
    subtitle: 'Bloc de 4 tables · Design vs Implémentation [Contexte de base] & Risques Ventes/Trésorerie',
    hierarchyPath: 'Étapes de mission > E-REVISION > Planification & Matrice comptes',
    demoSelectorId: 'step-rev-planif-matrice',
    navigationTarget: { type: 'chapter', chapterId: 'revision' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-REVISION — Planification : Design du contrôle interne & Matrice de contrôle des comptes.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bloc de planification comptable et financière vérifiant la conception des contrôles (`Design`), leur mise en œuvre (`Implémentation`) et le ciblage des risques R2/R3 par cycle.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Ajuster l’étendue des tests substantifs sur les comptes selon la fiabilité réelle du contrôle interne comptable.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Utilise `[Contexte de base]` pour transférer automatiquement les faiblesses identifiées lors du test de Design vers le test d’Implémentation.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (4 tables)',
        kind: 'tables',
        tableCountLabel: '4 tables',
        bullets: [
          'Table 1 — Questionnaire & Grille de test de Design du contrôle interne comptable',
          'Table 2 — Test d’Implémentation relié au `[Contexte de base]`',
          'Table 3 — Matrice de contrôle des comptes (Trésorerie Risque 3, Ventes Risque 2)',
          'Table 4 — Synthèse des contrôles clés compensatoires & orientation substantielle',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-rev-lead-analytique', 'step-rev-cycles', 'spec-menu-demarrer'],
      },
    ],
  },
  {
    id: 'step-rev-lead-analytique',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-REVISION',
    softwareBadge: 'E-REVISION',
    kind: 'mission-step',
    isPage: false,
    title: 'Revue analytique, Lead balance & Leadsheet SYSCOHADA',
    subtitle: 'Bloc de 5 tables · Bilan/Résultat N vs N-1, Leadsheet, variations % & comptes nouveaux',
    hierarchyPath: 'Étapes de mission > E-REVISION > Revue analytique & Leadsheet',
    demoSelectorId: 'step-rev-lead-analytique',
    navigationTarget: { type: 'chapter', chapterId: 'revision' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-REVISION — Revue analytique SYSCOHADA Révisé (Lead balance, Leadsheet & Variations).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bloc de révision des états financiers générant automatiquement à partir des balances N et N-1 les feuilles maîtresses, calculs d’écarts en valeur et %, X-Ref et isolement des nouveaux comptes.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Accélérer la revue analytique préliminaire (ISA 520) et repérer immédiatement les variations anormales ou nouveaux comptes apparus en N.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Se lance via `Lead_balance = Activate` ou `[Command] = Leadsheet` + `[Données de base] = pièce jointe`.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (5 tables)',
        kind: 'tables',
        tableCountLabel: '5 tables',
        bullets: [
          'Table 1 — Checklist des Règles et méthodes comptables SYSCOHADA Révisé',
          'Table 2 — Lead Balance (Bilan Actif/Passif & Compte de Résultat N vs N-1)',
          'Table 3 — Leadsheet / Feuille maîtresse avec colonnes Variation valeur, % et X-Ref',
          'Table 4 — Tableau dédié aux Comptes nouveaux apparus en N sans solde N-1',
          'Table 5 — Analyse détaillée et commentaires explicatifs des variations significatives',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-rev-planif-matrice', 'step-rev-cycles', 'spec-context-unifie'],
      },
    ],
  },
  {
    id: 'step-rev-cycles',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-REVISION',
    softwareBadge: 'E-REVISION',
    kind: 'mission-step',
    isPage: false,
    title: 'Feuilles de test par cycle (Trésorerie AA040–AA200)',
    subtitle: 'Bloc de 9 tables · Rapprochements, cut-off décaissements avant/après clôture & Caisse',
    hierarchyPath: 'Étapes de mission > E-REVISION > Programme de contrôle cycles comptables',
    demoSelectorId: 'step-rev-cycles',
    navigationTarget: { type: 'software', softwareId: 'e-revision' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-REVISION — Cycle Trésorerie & 25 cycles comptables (Références AA040, AA145, AA160, AA200…).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Feuilles de travail normalisées à 9 tables pour chaque référence de révision : rapprochements bancaires (AA040), cut-off des décaissements après/avant clôture (AA145/AA160) et inventaire de caisse (AA200).',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Fournir aux experts-comptables et commissaires aux comptes des dossiers prêts pour la revue manager avec papier de travail structuré.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Propose dans Démarrer les modes `Normal`, `Papier de travail`, `Demo`, `Avancé`, `Methodo revision` et `Guide des commandes`.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (9 tables)',
        kind: 'tables',
        tableCountLabel: '9 tables',
        bullets: [
          'Table 0 — Signature worksheet réviseur',
          'Table 1 — Identification référence cycle (`AA040`, `AA145`, `AA160`, `AA200`)',
          'Table 2 — Objectifs de contrôle & assertions visées',
          'Table 3 — Programme de vérifications à effectuer',
          'Table 4 — Synthèse et résultats chiffrés des sondages',
          'Table 5 — Feuille de test détaillée (Balance vs Pièces justificatives & Écart)',
          'Table 6 — Cross-références dossier de révision',
          'Table 7 — Légendes des symboles de révision',
          'Table 8 — Supervision & Visa Manager / Associé',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-rev-lead-analytique', 'step-rev-planif-matrice', 'spec-menu-demarrer'],
      },
    ],
  },

  // --- E-AUDIT PLAN ---
  {
    id: 'step-plan-univers',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-audit plan',
    softwareBadge: 'E-audit plan',
    kind: 'mission-step',
    isPage: false,
    title: 'Univers d’audit & Cartographie plan annuel',
    subtitle: 'Bloc de 4 tables · Univers entreprise, questionnaires management & cotation 5 niveaux',
    hierarchyPath: 'Étapes de mission > E-audit plan > Univers & Évaluation plan',
    demoSelectorId: 'step-plan-univers',
    navigationTarget: { type: 'software', softwareId: 'e-audit-manager' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-audit plan — Univers des processus, Entretiens management & Cotation annuelle.',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bloc initial de préparation du plan d’audit annuel couvrant le recensement global de l’entreprise, les entretiens direction et la mise à jour des scores N-1.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Couvrir 100 % de l’univers auditable avant de sélectionner les missions prioritaires de l’exercice.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Enchaîne les commandes `Cartographie des processus`, `Question Identification`, `Identification` et `Évaluation des risques` avec `[Univers audit] = Entreprise`.',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (4 tables)',
        kind: 'tables',
        tableCountLabel: '4 tables',
        bullets: [
          'Table 1 — Univers complet des processus & entités auditables',
          'Table 2 — Questionnaire stratégique auprès du management',
          'Table 3 — Registre consolidé & Évaluation Probabilité × Impact (5 niveaux)',
          'Table 4 — Tableau d’actualisation par rapport au plan et risques N-1',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-plan-priorisation', 'wf-plan-audit', 'wf-risk-management'],
      },
    ],
  },
  {
    id: 'step-plan-priorisation',
    categoryId: 'etapes-mission',
    subGroupLabel: 'E-audit plan',
    softwareBadge: 'E-audit plan',
    kind: 'mission-step',
    isPage: false,
    title: 'Hiérarchisation & Priorisation du Plan annuel',
    subtitle: 'Bloc de 3 tables · Classement des criticités, allocation jours-hommes & arbitrage Comité',
    hierarchyPath: 'Étapes de mission > E-audit plan > Hiérarchisation & Priorisation',
    demoSelectorId: 'step-plan-priorisation',
    navigationTarget: { type: 'software', softwareId: 'e-audit-manager' },
    accordionSections: [
      {
        id: 'nom',
        title: 'Nom',
        kind: 'nom',
        content: 'E-audit plan — Couverture, Hiérarchisation & Priorisation des risques (Norme 9.4).',
      },
      {
        id: 'description',
        title: 'Description',
        kind: 'description',
        content:
          'Bloc de décision final classant les processus par criticité décroissante, allouant les ressources d’audit disponibles et justifiant les choix présentés au Comité d’Audit.',
      },
      {
        id: 'pourquoi',
        title: 'Pourquoi',
        kind: 'pourquoi',
        content:
          'Produire un plan d’audit annuel défendable et aligné sur les enjeux majeurs de gouvernance en quelques minutes.',
      },
      {
        id: 'fonctionnement',
        title: 'Fonctionnement',
        kind: 'fonctionnement',
        content:
          'Utilise les commandes `Plan d’action de couverture`, `Hiérarchisation des risques` et `Priorisation des risques` (`[Command Manuel] = Plan annuel d’audit`).',
      },
      {
        id: 'tables',
        title: 'Bloc de tables composantes (3 tables)',
        kind: 'tables',
        tableCountLabel: '3 tables',
        bullets: [
          'Table 1 — Classement décroissant des processus par score de risque',
          'Table 2 — Plan de couverture et allocation des équipes / trimestres',
          'Table 3 — Synthèse arbitrée du Plan annuel d’audit pour Comité d’Audit',
        ],
      },
      {
        id: 'correlation',
        title: 'Composants en corrélation',
        kind: 'correlation',
        correlatedIds: ['step-plan-univers', 'wf-plan-audit', 'wf-mission-audit'],
      },
    ],
  },
];

function attachPracticalExample(item: ProductDemoItem): ProductDemoItem {
  const example = PRODUCT_DEMO_EXAMPLES_MAP[item.id];
  if (!example) return item;

  const exampleSection: DemoAccordionSection = {
    id: 'exemple',
    title: 'Cas pratique & Illustration',
    kind: 'exemple',
    example,
  };

  const corrIndex = item.accordionSections.findIndex((s) => s.kind === 'correlation');
  const nextSections = [...item.accordionSections];
  if (corrIndex >= 0) {
    nextSections.splice(corrIndex, 0, exampleSection);
  } else {
    nextSections.push(exampleSection);
  }

  return {
    ...item,
    practicalExample: example,
    accordionSections: nextSections,
  };
}

export const PRODUCT_DEMO_ITEMS: ProductDemoItem[] = RAW_PRODUCT_DEMO_ITEMS.map(
  attachPracticalExample
);

export const PRODUCT_DEMO_MAP: Record<string, ProductDemoItem> = Object.fromEntries(
  PRODUCT_DEMO_ITEMS.map((item) => [item.id, item])
);
