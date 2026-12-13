export type ChapterId =
  | 'sommaire'
  | 'suite'
  | 'demarrer'
  | 'commandes'
  | 'parcours'
  | 'revision'
  | 'perfectionnement'
  | 'atelier';

export interface ChapterSectionItem {
  code: string;
  title: string;
  slideIndex: number;
}

export interface ChapterDefinition {
  id: ChapterId;
  number: string;
  manualRef: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  duration: string;
  targetAudience: string;
  keyTakeaways: string[];
  sections: ChapterSectionItem[];
}

export type SoftwareId =
  | 'e-audit-pro'
  | 'e-controle'
  | 'e-cartographie'
  | 'e-cia-exam'
  | 'e-audit-manager'
  | 'e-revision';

export interface SoftwareVideo {
  id: string;
  title: string;
  youtubeId: string;
  url: string;
}

export interface SuiteSoftware {
  id: SoftwareId;
  name: string;
  shortName: string;
  editionNote?: string;
  menuDemarrerLabel: string;
  tagline: string;
  objet: string;
  keyMetric: string;
  timeGain: string;
  normes: string;
  fonctionnalites: string[];
  benefices: string[];
  commandPrefix: string;
  sampleImage: string;
  videos: SoftwareVideo[];
}

export interface TargetRoleProfile {
  id: string;
  role: string;
  focus: string;
  recommendedModules: string[];
  concreteUseCase: string;
}

export const CHAPTERS: ChapterDefinition[] = [
  {
    id: 'sommaire',
    number: '00',
    manualRef: 'Manuels complets · Parties 1 à 9 & Guide Menu Démarrer',
    title: 'Sommaire Détaillé du Manuel de Formation',
    shortTitle: 'Sommaire',
    subtitle:
      'Table des matières intégrale des 3 manuels officiels (Parties 1 à 6, Parties 7 à 9 et Guide complet du menu Démarrer). Cliquez sur n’importe quel titre de section pour ouvrir le cours correspondant.',
    duration: 'Sommaire général',
    targetAudience: 'DAI, Chefs de mission, Auditeurs seniors, Managers & Inspection',
    keyTakeaways: [
      'Accès direct aux 50+ sections et sous-chapitres issus des manuels officiels',
      'Comprendre les 6 logiciels de la suite selon la méthode unique CRIPP (Préparer, Réaliser, Conclure)',
      'Naviguer entre le bouton Démarrer (> 900 modes), les commandes écrites, E-révision et les cas terrain',
    ],
    sections: [
      { code: '0.1', title: 'Comment lire ce manuel & double approche (Démarrer vs Commandes)', slideIndex: 0 },
      { code: '0.2', title: 'Parcours recommandé selon votre profil métier', slideIndex: 1 },
      { code: '0.3', title: 'Accompagnement, Support WhatsApp, Webinaires & Guide PDF', slideIndex: 2 },
    ],
  },
  {
    id: 'suite',
    number: '01',
    manualRef: 'Partie 1 (1.1 à 1.4)',
    title: 'Partie 1 — Bienvenue dans la suite E-audit (6 logiciels, 1 méthode)',
    shortTitle: '1. Suite E-audit',
    subtitle:
      'Public visé, lecture [Variable] = contenu, choix parmi les 6 logiciels selon votre besoin, gains opérationnels et correspondance avec les normes du CRIPP.',
    duration: '12 min · 4 sections',
    targetAudience: 'Directeurs d’Audit, Responsables Inspection, Managers',
    keyTakeaways: [
      'Choisir le bon logiciel parmi les 6 outils de la suite selon l’objectif de votre travail',
      'Passer d’une mission de 2 semaines à 3 jours (+40 % de missions au plan annuel)',
      'Relier les 3 phases et 15 étapes du logiciel aux normes CRIPP (11.3 à 15.2)',
    ],
    sections: [
      { code: '1.1', title: 'À qui s’adresse ce manuel, objectifs & lecture [Variable] = contenu', slideIndex: 0 },
      { code: '1.2', title: 'Présentation de la suite : 6 logiciels, 1 méthode & tableau de choix', slideIndex: 1 },
      { code: '1.3', title: 'Ce que le logiciel change au quotidien & cas caisse (Lundi → Vendredi)', slideIndex: 2 },
      { code: '1.4', title: 'Comment la méthodologie (3 phases, 15 étapes) suit les normes du CRIPP', slideIndex: 3 },
    ],
  },
  {
    id: 'demarrer',
    number: '02',
    manualRef: 'Partie 2 & Guide Menu Démarrer (Sec. 1–3, 5–10)',
    title: 'Partie 2 & Guide — Bouton Démarrer, Arborescence & Tous les Modes',
    shortTitle: '2. Bouton Démarrer',
    subtitle:
      'Parcours en 4 niveaux (> 900 modes), règle des 30 secondes, cartes complètes E-audit pro & E-revision, et explication détaillée de chaque mode (Normal à Papier de travail).',
    duration: '20 min · 7 sections',
    targetAudience: 'Nouveaux utilisateurs, Juniors & Chefs de mission',
    keyTakeaways: [
      'Suivre le chemin Logiciel → Phase / Cycle → Étape / Test → Mode en moins de 30 secondes',
      'Maîtriser les 9 modes en détail avec leurs exemples concrets (Normal, Avancé, Document, Database, Demo Cas 1 & 2, Methodo, Guide, Manuel, Papier de travail)',
      'Éviter les 7 pièges classiques (CTR3 vs CTR 3, valeurs d’exemple ohada/workspace_02, limites Document)',
    ],
    sections: [
      { code: '2.0', title: 'L’essentiel en 2 minutes & visite réelle de l’interface E-audit', slideIndex: 0 },
      { code: '2.1', title: 'Parcours en 4 niveaux (> 900 modes), méthode 30s & simulateur interactif', slideIndex: 1 },
      { code: '2.2a', title: 'Modes Normal & Avancé : vitesse standard vs [Variable 1/2]', slideIndex: 2 },
      { code: '2.2b', title: 'Modes Document (< 3-5 pages) & Database ([User_id] / [Database])', slideIndex: 3 },
      { code: '2.2c', title: 'Modes Demo (Cas 1 & Cas 2), Methodo audit/revision & Guide des commandes', slideIndex: 4 },
      { code: '2.2d', title: 'Modes spéciaux (Papier de travail, Manuel), Deux façons de générer & Aide au choix', slideIndex: 5 },
      { code: '2.3', title: 'Premiers pas en 8 étapes, 7 erreurs fréquentes & Questions fréquentes (FAQ)', slideIndex: 6 },
    ],
  },
  {
    id: 'commandes',
    number: '03',
    manualRef: 'Partie 3 & Guide Sec. 4 (4.1 à 4.5)',
    title: 'Partie 3 & Guide — Écrire une commande : Variables, Rubriques & Erreurs',
    shortTitle: '3. Commandes & Syntaxe',
    subtitle:
      'Anatomie ligne par ligne, catalogue intégral des variables du Guide (4.1 Base, 4.2 Personnalisation, 4.3 Couverture, 4.4 FRAP, 4.5 Modes spéciaux), rubriques, erreurs et exercice.',
    duration: '22 min · 6 sections',
    targetAudience: 'Auditeurs seniors & Chefs de mission',
    keyTakeaways: [
      'Comprendre chaque variable officielle du Guide (sections 4.1 à 4.5) et ses corrélations',
      'Arbitrer [Modele] (colonnes strictes) vs [Extension] (colonnes ajoutées) et les 5 Natures de test',
      'Corriger les 5 erreurs de syntaxe et réussir l’exercice Encaissement des recettes en agences',
    ],
    sections: [
      { code: '3.1', title: 'Anatomie d’une commande, exemple commenté & règle [Modele] vs [Extension]', slideIndex: 0 },
      { code: '3.2a', title: 'Variables de base (4.1) & variables qui personnalisent le tableau (4.2)', slideIndex: 1 },
      { code: '3.2b', title: 'Variables des feuilles de couverture (4.3), FRAP (4.4) & modes spéciaux (4.5)', slideIndex: 2 },
      { code: '3.2c', title: 'Explorateur interactif des 16 variables & Règles Document / Database + 5 Natures de test', slideIndex: 3 },
      { code: '3.3', title: 'Répertoire des rubriques d’audit par famille & 3 modèles prêts à copier', slideIndex: 4 },
      { code: '3.4', title: 'Les 5 erreurs fréquentes de rédaction & Exercice pratique Encaissement recettes', slideIndex: 5 },
    ],
  },
  {
    id: 'parcours',
    number: '04',
    manualRef: 'Parties 4, 5 & 6 (17 étapes complètes)',
    title: 'Parties 4, 5 & 6 — Mission Complète avec E-audit pro (17 étapes)',
    shortTitle: '4–6. Mission E-audit pro',
    subtitle:
      'Parcours exhaustif en 3 phases : Préparation (4.1 à 4.7), Réalisation (5.1 à 5.4 : Feuille de couverture, 4 blocs, 5 Natures, [Echantillon] & [Revue]) et Conclusion (6.1 à 6.6 : FRAP jusqu’au Suivi des recos).',
    duration: '35 min · 17 sections',
    targetAudience: 'Équipes de mission Audit Interne & Contrôle Interne',
    keyTakeaways: [
      'Enchaîner les 7 étapes de préparation grâce à [Etape précédente] et aux matrices 4 ou 5 niveaux',
      'Maîtriser les 4 blocs de la feuille de couverture, [CTR X], [Echantillon], [Demo] et [Revue] = Activate',
      'Distinguer Anomalie et Constat (FRAP) puis automatiser Synthèse, Provisoire, Clôture, Final et Suivi',
    ],
    sections: [
      { code: '4.1', title: 'Collecte documentaire — lister les pièces avant l’ouverture', slideIndex: 0 },
      { code: '4.2', title: 'Questionnaire de prise de connaissance (QPC) + Exercice petite caisse', slideIndex: 1 },
      { code: '4.3', title: 'Cartographie des processus (Cycle → Sous-processus → Opérations)', slideIndex: 2 },
      { code: '4.4', title: 'Cartographie des risques & Matrice de criticité (4 ou 5 niveaux)', slideIndex: 3 },
      { code: '4.5', title: 'Référentiel de contrôle interne (RCI-001)', slideIndex: 4 },
      { code: '4.6', title: 'Rapport d’orientation (Objectifs généraux & spécifiques)', slideIndex: 5 },
      { code: '4.7', title: 'Programme de travail (Norme 13.6) + Exercice Avances au personnel', slideIndex: 6 },
      { code: '5.1', title: 'Feuille de couverture (Norme 14.6), colonnes [CTR X] & [Demo] = Activate', slideIndex: 7 },
      { code: '5.2', title: 'Lire & compléter une feuille de test en 4 blocs + Règle de cohérence', slideIndex: 8 },
      { code: '5.3', title: 'Les 5 Natures de test et leurs calculs automatiques d’écart', slideIndex: 9 },
      { code: '5.4', title: 'Fournir vos données ([Echantillon]) & compléter avant revue ([Revue])', slideIndex: 10 },
      { code: '6.1', title: 'Rédiger une FRAP (Norme 14.3) — Anomalie vs Constat chiffré', slideIndex: 11 },
      { code: '6.2', title: 'Synthèse des FRAP (Norme 14.2) — Normal Table_Template & Avancé', slideIndex: 12 },
      { code: '6.3', title: 'Rapport provisoire (Norme 14.5) — Recueillir les commentaires audités', slideIndex: 13 },
      { code: '6.4', title: 'Réunion de clôture (Norme 11.3) — Ordre du jour & objections', slideIndex: 14 },
      { code: '6.5', title: 'Rapport final (Norme 15.1) — Consolider plans d’action et réponses', slideIndex: 15 },
      { code: '6.6', title: 'Suivi des recommandations (Norme 15.2) + Exercice complet Partie 6', slideIndex: 16 },
    ],
  },
  {
    id: 'revision',
    number: '05',
    manualRef: 'Partie 7 (7.1 à 7.5)',
    title: 'Partie 7 — E-révision : Révision des Comptes & Audit Comptable',
    shortTitle: '7. E-Révision comptable',
    subtitle:
      '25 cycles et 253 feuilles (Banque, Assurance, Industrie/Services). Planification (Design DD155, Implémentation), Matrice R=1/2/3, Revue analytique (Lead Balance, SYSCOHADA), cycles AA/BB/CC/DD et Papier de travail.',
    duration: '25 min · 6 sections',
    targetAudience: 'Auditeurs comptables, Financiers & Commissaires aux Comptes',
    keyTakeaways: [
      'Structurer Dossier de mission vs Dossier permanent et activer la revue manager en temps réel',
      'Enchaîner Design (DD155) → Implémentation → Évaluation risques → Couverture d’implémentation',
      'Calibrer la Matrice R=1/2/3, exploiter Lead Balance / Leadsheet et les tests AA, BB, CC, DD',
    ],
    sections: [
      { code: '7.1', title: 'Organisation de E-révision (3 blocs), Dossier mission/permanent & Revue manager', slideIndex: 0 },
      { code: '7.2a', title: 'Planification Partie 1 : Design (DD155) & Implémentation ([Contexte de base])', slideIndex: 1 },
      { code: '7.2b', title: 'Planification Partie 2 : Évaluation des risques, Feuille couverture & Exercice', slideIndex: 2 },
      { code: '7.3', title: 'Matrice de contrôle des comptes : R = 1, 2 ou 3 & 10 processus couverts', slideIndex: 3 },
      { code: '7.4', title: 'Revue analytique : SYSCOHADA révisé, Lead Balance, Leadsheet & Revue générale', slideIndex: 4 },
      { code: '7.5', title: 'Programme de contrôle par cycle (AA, BB, CC, DD), Mode Papier de travail & CC145', slideIndex: 5 },
    ],
  },
  {
    id: 'perfectionnement',
    number: '06',
    manualRef: 'Parties 8 & 9 + Exemple de bout en bout',
    title: 'Parties 8 & 9 — Autres Logiciels, Export, Pilotage & Formation Juniors',
    shortTitle: '8–9. Suite & Perfectionnement',
    subtitle:
      'Maîtrise complète de E-cartographie, E-audit manager/plan (Normes 2010/9.4), E-surveillance permanente (N1/N2), E-CIA exam, Modes Document/Database, Word vs PDF, Tableaux de bord, Parcours junior 4 semaines & Cas complet caisse.',
    duration: '25 min · 9 sections',
    targetAudience: 'Managers, Directeurs d’Audit, Inspection & Formateurs',
    keyTakeaways: [
      'Produire la cartographie et le plan annuel (Normes 2010 & 9.4) en 1 min et superviser N1/N2',
      'Connecter vos procédures (Document/Database), importer vos programmes et arbitrer Word vs PDF',
      'Piloter la performance hebdo/mensuelle et déployer la formation des juniors en 4 semaines',
    ],
    sections: [
      { code: '8.1', title: 'E-cartographie : de l’évaluation du dispositif à la cartographie en 1 min', slideIndex: 0 },
      { code: '8.2', title: 'E-audit manager (E-audit plan) : le plan annuel d’audit (Normes 2010 & 9.4)', slideIndex: 1 },
      { code: '8.3', title: 'E-surveillance permanente : contrôles de niveaux 1 & 2 (1 200 contrôles)', slideIndex: 2 },
      { code: '8.4', title: 'E-CIA exam : réussir l’examen CIA en français (Parties 1–3 & 3 000 Q&R)', slideIndex: 3 },
      { code: '9.1', title: 'Travailler avec vos documents : Document, Database ([User_id]) & Import', slideIndex: 4 },
      { code: '9.2', title: 'Exporter et partager : Word modifiable (édition) vs PDF figé daté (preuve)', slideIndex: 5 },
      { code: '9.3', title: 'Tableaux de bord, indicateurs et suivi hebdo / mensuel des recommandations', slideIndex: 6 },
      { code: '9.4', title: 'Former vos juniors en 4 semaines (Guide → Methodo → Demo → Mission) & 3 Exercices', slideIndex: 7 },
      { code: 'Cas', title: 'Exemple complet de bout en bout : « Sécurité de la trésorerie caisse » (8 étapes)', slideIndex: 8 },
    ],
  },
  {
    id: 'atelier',
    number: '07',
    manualRef: 'Exercices guidés des Parties 3 à 7',
    title: 'Atelier Pratique — Constructeur de Commandes & Exercices du Manuel',
    shortTitle: 'Atelier Pratique',
    subtitle:
      'Simulateur interactif et 11 scénarios officiels du manuel : encaissement recettes (P3), inventaire caisse (P4), 5 PV en couverture (P5), FRAP caisse 600k & sans plafond (P6), Design DD155, DD040 & CC145 CUMP (P7).',
    duration: 'Pratique libre',
    targetAudience: 'Tous les auditeurs en prise en main',
    keyTakeaways: [
      'Charger en un clic les exercices corrigés des Parties 3, 4, 5, 6 et 7',
      'Comprendre instantanément chaque ligne grâce à la traduction en clair',
      'Exécuter vos commandes dans la Page intégrale Chat (Menu Démarrer, n8n, Menu Table & Gemini Live)',
    ],
    sections: [
      { code: '01', title: 'Constructeur de commandes & 11 exercices officiels du manuel', slideIndex: 0 },
      { code: '02', title: 'Page intégrale Chat — Atelier pratique & exécution n8n', slideIndex: 1 },
    ],
  },
];

export const SUITE_SOFTWARES: SuiteSoftware[] = [
  {
    id: 'e-audit-pro',
    name: 'E-audit Pro',
    shortName: 'E-audit Pro',
    menuDemarrerLabel: 'Menu Démarrer : E-audit pro',
    tagline: 'Conduire vos missions d’audit interne et de contrôle interne du début à la fin',
    objet:
      'C’est le logiciel principal pour exécuter les missions d’audit ou de contrôle interne avec sa base de 1 000 contrôles classés par cycles, objectifs et risques, et une automatisation intégrale des FRAP et rapports conformément à la méthodologie IIA (préparation, réalisation, conclusion).',
    keyMetric: '1 000 contrôles · 3 phases · 15 étapes',
    timeGain: 'Missions ramenées de 2 semaines à 3 jours (+40 % de missions/an)',
    normes: 'Conforme méthodologie IIA & CRIPP',
    fonctionnalites: [
      '1 000 contrôles répartis par cycles, objectifs et risques',
      'Missions d’audit interne thématiques, évaluation du contrôle interne et missions spécifiques (fraude, environnement de contrôle, management des risques, etc.)',
      'Algorithme d’automatisation intégrale et de rédaction des FRAP et rapports',
      'Exportation des rapports automatisés ou modifiés en format Word ou PDF',
      'Méthodologie d’audit intégrée conforme aux normes IIA : 3 phases (préparation, réalisation, conclusion) et 15 étapes',
      'Importation et intégration des programmes de travail que vous utilisez déjà',
      'Tableau de bord avec indicateurs de performance par mission et par auditeur',
      'Tableau de suivi des recommandations automatisé pour chaque mission',
    ],
    benefices: [
      'Exécuter facilement et rapidement les missions d’audit de deux semaines à 3 jours',
      'Augmenter de 40 % le nombre de missions du plan annuel d’audit avec un contrôle plus complet des anomalies et risques',
      'Traiter des thématiques complexes à construire (fraude, environnement de contrôle, management des risques)',
      'Méthodologie conforme aux normes du CRIPP et réduction du temps de formation des juniors',
      'Suivi en temps réel des travaux en cours et mesure de la performance par mission et auditeur',
    ],
    commandPrefix: '[Command] = Etape de mission',
    sampleImage: '/assets/ressources/capture-page-20261203-140235.png',
    videos: [
      {
        id: 'eap-v1',
        title: 'Présentation & conduite de mission E-audit Pro',
        youtubeId: '1FCSs4JZ2d0',
        url: 'https://youtu.be/1FCSs4JZ2d0',
      },
      {
        id: 'eap-v2',
        title: 'Automatisation des étapes & programmes de travail',
        youtubeId: 'A1JSYxAy4uA',
        url: 'https://youtu.be/A1JSYxAy4uA',
      },
      {
        id: 'eap-v3',
        title: 'Rédaction des FRAP, rapports & suivi des recommandations',
        youtubeId: '9EjVUYJ_F5s',
        url: 'https://youtu.be/9EjVUYJ_F5s',
      },
    ],
  },
  {
    id: 'e-controle',
    name: 'E-Surveillance Permanente (contrôles niveaux 1 & 2)',
    shortName: 'E-Contrôle',
    editionNote: 'Version standard ou personnalisée',
    menuDemarrerLabel: 'Menu Démarrer : E-contrôle interne',
    tagline: 'Surveillance permanente niveaux 1 & 2 et évaluation du contrôle interne',
    objet:
      'Il permet d’exécuter les missions de surveillance permanente sur les niveaux de contrôle 1 (opérationnels) & 2 (contrôle permanent indépendant), et les missions thématiques d’évaluation du contrôle interne avec sa base de 1 200 contrôles.',
    keyMetric: '1 200 contrôles · Niveaux 1 & 2',
    timeGain: 'Exécution rapide des campagnes mensuelles/quotidiennes avec preuves archivées',
    normes: 'Contrôles permanents Niveaux 1 & 2 · CRIPP',
    fonctionnalites: [
      '1 200 contrôles répartis par cycles, objectifs et risques',
      'Algorithme d’automatisation intégrale et de rédaction des rapports exportables en Word ou PDF',
      'Importation et intégration des programmes de travail déjà utilisés',
      'Tableau de bord avec indicateurs de performance par mission et par contrôleur',
      'Tableau de suivi des recommandations automatisé pour chaque mission',
    ],
    benefices: [
      'Distinguer clairement les contrôles de niveau 1 (opérationnels) du niveau 2 (contrôle permanent indépendant) et alimenter le plan d’audit interne (niveau 3)',
      'Repérer sur le tableau de bord les agences ou services qui reviennent souvent avec les mêmes anomalies',
    ],
    commandPrefix: '[Command] = Etape de mission',
    sampleImage: '/assets/aistudio/Questionnaire_CI_66f07361.png',
    videos: [],
  },
  {
    id: 'e-cartographie',
    name: 'E-Cartographie',
    shortName: 'E-Cartographie',
    menuDemarrerLabel: 'Menu Démarrer : E-cartographie',
    tagline: 'Cartographie des risques, plan d’action et programme de travail en 1 minute',
    objet:
      'À partir de l’évaluation du dispositif de maîtrise des risques, le logiciel calcule la criticité (probabilité × impact), produit la cartographie avec le plan d’action, identifie jusqu’à 1 000 risques par cycle et génère le programme de travail.',
    keyMetric: '1 000 risques · Génération en 1 min',
    timeGain: 'Cartographie complète et programme de travail générés en 1 minute au lieu de 2 semaines',
    normes: 'Approche par les risques · Norme 13.2',
    fonctionnalites: [
      'Évaluation du dispositif de maîtrise des risques en place',
      'Calcul automatique de la criticité : probabilité de survenance × impact',
      'Génération de la cartographie couleur avec le plan d’action',
      'Capacité d’identification de 1 000 risques par cycles opérationnels et processus',
      'Génération automatique du programme de travail avec les contrôles à effectuer',
    ],
    benefices: [
      'Gain de temps majeur dans l’élaboration de la cartographie des risques',
      'Respect de la méthodologie d’audit avec l’approche par les risques',
      'Un risque critique sans contrôle clé devient systématiquement une ligne du programme de travail',
    ],
    commandPrefix: '[Command] = /Cartographie des risques',
    sampleImage: '/assets/ressources/capture-page-20260429-175856.png',
    videos: [
      {
        id: 'ecarto-v1',
        title: 'Démonstration E-Cartographie des risques en 1 minute',
        youtubeId: 'gfAUUL2f4lA',
        url: 'https://youtu.be/gfAUUL2f4lA?si=3i8fUhHde6qeP6yO',
      },
    ],
  },
  {
    id: 'e-cia-exam',
    name: 'E-CIA Exam',
    shortName: 'E-CIA Exam',
    menuDemarrerLabel: 'Menu Démarrer : E-CIA exam part 1 / 2 / 3',
    tagline: 'Préparation complète à l’examen CIA en français',
    objet:
      'Il permet de se préparer efficacement à l’examen CIA et de réussir au premier essai, avec des cours synthétisés en français sur les parties 1, 2 et 3 et un simulateur de 1 000 questions-réponses par partie.',
    keyMetric: '1 000 Q&R / partie · Parties 1, 2 & 3',
    timeGain: 'Préparation structurée en français sans devoir lire des centaines de pages en anglais',
    normes: 'Programme officiel IIA (Parties 1, 2 & 3)',
    fonctionnalites: [
      'Cours en français, synthétisés et ciblés pour les parties 1, 2 et 3 de l’examen CIA',
      'Simulateur pratique de 1 000 questions-réponses commentées pour chacune des 3 parties',
      'Explications détaillées des réponses fausses pour progresser jusqu’à la réussite régulière',
    ],
    benefices: [
      'Préparer facilement et rapidement l’examen CIA (conseil : passer les 3 parties sur des mois différents)',
      'Réussir l’examen CIA au premier essai',
    ],
    commandPrefix: '[Command] = Module formation CIA',
    sampleImage: '/assets/ressources/W10.png',
    videos: [
      {
        id: 'ecia-v1',
        title: 'Présentation E-CIA Exam : cours en français et simulateur Q&R',
        youtubeId: 'YQmT0Y3Vs3A',
        url: 'https://youtu.be/YQmT0Y3Vs3A?si=2Z-6Qw0CIQlacQ5e',
      },
    ],
  },
  {
    id: 'e-audit-manager',
    name: 'E-Audit Plan (E-Audit Manager)',
    shortName: 'E-Audit Plan',
    menuDemarrerLabel: 'Menu Démarrer : E-audit plan',
    tagline: 'Plan annuel d’audit interne par les risques en 1 minute',
    objet:
      'Le logiciel importe vos cartographies Excel, cote, priorise et hiérarchise les risques, puis formule le plan annuel d’audit selon la criticité en respectant les normes 2010 / MPA 2010-1 et 9.4 Plan d’audit interne du CRIPP.',
    keyMetric: 'Plan annuel en 1 min · Normes 2010 & 9.4',
    timeGain: 'Élaboration du plan annuel en 1 minute au lieu d’un à deux mois de réflexion',
    normes: 'Norme 2010, MPA 2010-1 & Norme 9.4 CRIPP',
    fonctionnalites: [
      'Importation des cartographies Excel, cotation, priorisation et hiérarchisation des risques',
      'Formulation du plan annuel d’audit et du plan d’audit par risques critiques',
      'Génération du référentiel d’audit et des programmes de travail à partir du plan priorisé',
      'Conformité native aux exigences de l’approche par les risques (2010 / 9.4 CRIPP)',
    ],
    benefices: [
      'Un plan annuel solide, justifié mission par mission devant le Comité d’Audit (avec liste des risques critiques non couverts assumés)',
      'Missions ciblées là où les anomalies sont les plus probables plutôt que par habitude',
    ],
    commandPrefix: '[Command] = Priorisation des risques',
    sampleImage: '/assets/aistudio/Synthese_B_cfd6a548.png',
    videos: [
      {
        id: 'eplan-v1',
        title: 'Génération automatique du Plan Annuel d’Audit (E-Audit Plan)',
        youtubeId: 'JbNmjt0wzds',
        url: 'https://youtu.be/JbNmjt0wzds',
      },
    ],
  },
  {
    id: 'e-revision',
    name: 'E-Audit Révision',
    shortName: 'E-Audit Révision',
    menuDemarrerLabel: 'Menu Démarrer : E-revision',
    tagline: 'Révision des comptes, audit comptable & contrôle interne comptable (25 cycles)',
    objet:
      'Conçu pour les auditeurs comptables, financiers (avant le passage du CAC) et commissaires aux comptes : 123 feuilles de base (480 contrôles), 64 banque (260 contrôles) et 66 assurance (226 contrôles), Lead Balance, dossier permanent et revue manager en direct.',
    keyMetric: '25 cycles · 253 feuilles · 966 contrôles',
    timeGain: 'Feuilles de test prêtes à l’emploi et revue du manager instantanée en temps réel',
    normes: 'SYSCOHADA révisé · Méthodologie Cabinet Audit Financier',
    fonctionnalites: [
      '25 cycles comptables et 3 secteurs : 123 feuilles tout secteur (480 contrôles), 64 banque (260 contrôles), 66 assurance (226 contrôles)',
      'Planification (Design DD155, Implémentation, Évaluation des risques, Matrice R1/R2/R3), Revue analytique et Programme de contrôle (AA, BB, CC, DD)',
      'Génération des Lead Balance et Leadsheet par importation des balances N / N-1',
      'Mode Papier de travail : schéma de calcul, renvois X-Ref verticaux/horizontaux/libres, signature, totalisation, revue manager et légendes',
      'Dossier de mission (exercice en cours) + Dossier permanent (données durables) dans chaque dossier',
    ],
    benefices: [
      'Corriger les anomalies comptables avant l’arrivée du commissaire aux comptes ou accélérer les missions de commissariat aux comptes',
      'Revue manager en temps réel pour détecter immédiatement les blocages des juniors sans attendre la fin de mission',
      'Suivi automatisé des recommandations de contrôle interne comptable et export Word/PDF modifiable',
    ],
    commandPrefix: '[Command] = /feuille couverture',
    sampleImage: '/assets/ressources/Lead_balance_C.png',
    videos: [
      {
        id: 'erev-v1',
        title: 'Présentation E-Audit Révision : contrôle des comptes — Vidéo 1',
        youtubeId: 'oav_-rvSEK4',
        url: 'https://youtu.be/oav_-rvSEK4',
      },
      {
        id: 'erev-v2',
        title: 'Génération des Lead Balance & feuilles de test — Vidéo 2',
        youtubeId: 'FIlSymobvPw',
        url: 'https://youtu.be/FIlSymobvPw',
      },
      {
        id: 'erev-v3',
        title: 'Revue analytique & revue manager en temps réel — Vidéo 3',
        youtubeId: 'DnlBiFQ426Q',
        url: 'https://youtu.be/DnlBiFQ426Q',
      },
      {
        id: 'erev-v4',
        title: 'Rapports automatisés Word/PDF & suivi des recommandations — Vidéo 4',
        youtubeId: '1FCSs4JZ2d0',
        url: 'https://youtu.be/1FCSs4JZ2d0',
      },
    ],
  },
];

export const TARGET_ROLES: TargetRoleProfile[] = [
  {
    id: 'dai',
    role: 'Directeur de l’audit interne (DAI)',
    focus: 'Plan annuel par les risques (Norme 9.4), couverture CRIPP et pilotage par tableaux de bord',
    recommendedModules: ['E-Audit Plan', 'E-Cartographie', 'E-audit Pro'],
    concreteUseCase:
      'Importer la cartographie Excel, produire le plan annuel en 1 minute et présenter au Comité d’Audit les indicateurs de mise en œuvre des recommandations.',
  },
  {
    id: 'manager',
    role: 'Manager audit groupe / Chef de mission',
    focus: 'Supervision en temps réel, revue des feuilles de test et formation rapide des juniors',
    recommendedModules: ['E-audit Pro', 'E-Audit Révision'],
    concreteUseCase:
      'Ouvrir le dossier de mission chaque matin, utiliser [Revue] = Activate et le parcours 4 semaines (Guide → Methodo → Demo → Mission réelle).',
  },
  {
    id: 'senior',
    role: 'Auditeur interne senior / Financier',
    focus: 'Exécution des tests terrain (caisse, rapprochements, stocks CC145), rédaction des FRAP et révision',
    recommendedModules: ['E-audit Pro', 'E-Audit Révision', 'E-CIA Exam'],
    concreteUseCase:
      'Recevoir une demande d’audit caisse lundi matin, obtenir cartographie + programme en quelques minutes, vérifier les PV sur le terrain et livrer vendredi.',
  },
  {
    id: 'inspection',
    role: 'Responsable service inspection / Contrôle permanent',
    focus: 'Surveillance permanente niveaux 1 & 2 en agences et missions thématiques ciblées',
    recommendedModules: ['E-Surveillance Permanente', 'E-audit Pro'],
    concreteUseCase:
      'Suivre les contrôles quotidiens (niveau 1) et mensuels (niveau 2) sur 1 200 points de contrôle et repérer les agences récurrentes sur le tableau de bord.',
  },
];
