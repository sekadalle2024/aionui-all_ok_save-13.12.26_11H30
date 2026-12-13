import { MissionStepDataId } from './missionStepData';

export interface HeroExplorerStep {
  phase: string;
  title: string;
  norm?: string;
  description: string;
  gain: string;
  imagePath?: string;
  stepDataId?: MissionStepDataId;
  command?: string;
}

export interface HeroSlide {
  id: string;
  tag: string;
  headline: string;
  description: string;
  bullets: string[];
  statValue?: string;
  statLabel?: string;
  showStartCta?: boolean;
  imagePath: string;
  imageAlt: string;
  browseLabel: string;
  explorerTitle: string;
  explorerSteps: HeroExplorerStep[];
}

const PHASE_PREP = 'Phase de préparation';
const PHASE_REAL = 'Phase de réalisation';
const PHASE_CONCL = 'Phase de conclusion';

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'hero-eaudit-pro',
    tag: 'E-audit pro',
    headline: 'Vos missions d’audit bouclées en 3 jours, pas en 2 semaines.',
    description:
      'Fini les programmes de travail à reconstruire à chaque mission. Vous choisissez l’étape, E-audit pro prépare le tableau.',
    bullets: [
      '1000 contrôles classés par cycle, objectif et risque',
      '15 étapes de la méthode IIA, de la lettre de mission au rapport',
      'FRAP et rapports rédigés automatiquement',
    ],
    statValue: '+40 %',
    statLabel: 'de missions dans votre plan annuel',
    imagePath: '/assets/aistudio/ACCUEIL_2e530b9b.png',
    imageAlt: 'Directrice de l’audit souriante, bras croisés',
    browseLabel: 'Parcourir les 14 étapes de mission',
    explorerTitle: 'Les étapes de mission',
    explorerSteps: [
      {
        phase: PHASE_PREP,
        title: 'Collecte documentaire',
        description: 'Vous savez quels documents demander avant même d’arriver chez l’audité.',
        gain: 'Plus d’oublis, une liste prête en quelques secondes.',
        stepDataId: 'collecte-documentaire-caisse',
      },
      {
        phase: PHASE_PREP,
        title: 'Questionnaire de prise de connaissance',
        description:
          'Les bonnes questions pour comprendre le processus avant d’aller sur le terrain.',
        gain: 'Une prise de connaissance structurée, sans page blanche.',
        stepDataId: 'questionnaire-prise-connaissance-caisse',
      },
      {
        phase: PHASE_PREP,
        title: 'Cartographie des processus',
        description: 'Le processus vu de bout en bout : cycle, processus, sous-processus, opérations.',
        gain: 'Toute l’équipe parle du même processus.',
        stepDataId: 'cartographie-processus-caisse',
      },
      {
        phase: PHASE_PREP,
        title: 'Cartographie des risques',
        norm: 'Norme 13.2',
        description:
          'Les risques de la mission avec probabilité, impact et criticité en couleurs, du vert au rouge.',
        gain: 'Vous voyez en un coup d’œil où concentrer vos efforts.',
        stepDataId: 'cartographie-risques-caisse',
      },
      {
        phase: PHASE_PREP,
        title: 'Référentiel de contrôle interne',
        description: 'Pour chaque tâche clé : l’objectif, les risques et les contrôles clés attendus.',
        gain: 'Un référentiel complet, sans recherche.',
        stepDataId: 'referentiel-controle-interne-caisse',
      },
      {
        phase: PHASE_PREP,
        title: 'Rapport d’orientation',
        description: 'Les objectifs généraux et spécifiques de la mission, écrits noir sur blanc.',
        gain: 'Une mission bien cadrée avant de commencer.',
        stepDataId: 'rapport-orientation-caisse',
      },
      {
        phase: PHASE_PREP,
        title: 'Programme de travail',
        norm: 'Norme 13.6',
        description:
          'Chaque point de contrôle est relié à un risque, au contrôle à faire et au document à demander.',
        gain: 'Un programme prêt en quelques secondes, tourné vers les risques.',
        stepDataId: 'programme-travail-caisse',
      },
      {
        phase: PHASE_REAL,
        title: 'Feuille de couverture',
        norm: 'Norme 14.6',
        description:
          'Le test se calcule pour vous : écart, assertion, pointage (CTR 1, 2, 3), description et conclusion.',
        gain: 'Vous repérez tout de suite les lignes satisfaisantes et celles qui ne le sont pas.',
        stepDataId: 'feuille-couverture-caisse',
      },
      {
        phase: PHASE_CONCL,
        title: 'FRAP',
        norm: 'Norme 14.3',
        description:
          'L’intitulé, l’observation et le constat sont rédigés à partir de l’anomalie que vous avez relevée.',
        gain: 'Une FRAP rédigée en quelques secondes.',
        stepDataId: 'frap-caisse',
      },
      {
        phase: PHASE_CONCL,
        title: 'Synthèse des FRAP',
        norm: 'Norme 14.2',
        description: 'Toutes les FRAP de la mission réunies dans un seul tableau.',
        gain: 'Une vue d’ensemble avant d’écrire le rapport.',
        stepDataId: 'synthese-frap-caisse',
      },
      {
        phase: PHASE_CONCL,
        title: 'Rapport provisoire',
        norm: 'Norme 14.5',
        description:
          'Intitulé, observation, constat, risque, recommandation et une colonne pour le commentaire de l’audité.',
        gain: 'Un rapport complet, prêt à envoyer à l’audité.',
        stepDataId: 'rapport-provisoire-caisse',
      },
      {
        phase: PHASE_CONCL,
        title: 'Réunion de clôture',
        norm: 'Norme 11.3',
        description: 'Le support pour présenter vos résultats à l’audité.',
        gain: 'Une réunion mieux préparée.',
        stepDataId: 'reunion-cloture-caisse',
      },
      {
        phase: PHASE_CONCL,
        title: 'Rapport final',
        norm: 'Norme 15.1',
        description: 'Le rapport définitif, repris du rapport provisoire avec les recommandations.',
        gain: 'Pas de ressaisie entre le provisoire et le final.',
        stepDataId: 'rapport-final-caisse',
      },
      {
        phase: PHASE_CONCL,
        title: 'Suivi des recos',
        norm: 'Norme 15.2',
        description: 'Le tableau de suivi des recommandations, créé automatiquement.',
        gain: 'Aucune recommandation oubliée.',
        stepDataId: 'suivi-recos-caisse',
      },
    ],
  },
  {
    id: 'hero-ecartographie',
    tag: 'E-cartographie · E-audit plan',
    headline: 'Votre cartographie des risques et votre plan annuel en 1 minute.',
    description:
      'Évaluez vos risques, laissez le logiciel calculer la criticité, puis recevez un plan d’audit qui commence par ce qui compte vraiment.',
    bullets: [
      'Criticité = probabilité × impact, calculée pour vous',
      'Programme de travail généré à partir de la cartographie',
      'Plan annuel conforme à l’approche par les risques',
    ],
    statValue: '1 min',
    statLabel: 'au lieu d’un mois',
    imagePath: '/assets/aistudio/BRANF_b8ae42a6.png',
    imageAlt: 'Auditeur souriant devant son ordinateur',
    browseLabel: 'Parcourir les étapes',
    explorerTitle: 'Les étapes E-cartographie & E-audit plan',
    explorerSteps: [
      {
        phase: 'E-cartographie',
        title: 'Évaluer le dispositif de maîtrise des risques',
        description: 'Vous notez ce qui existe déjà pour maîtriser chaque risque.',
        gain: 'Un diagnostic clair, risque par risque.',
      },
      {
        phase: 'E-cartographie',
        title: 'Calculer la criticité',
        description: 'Probabilité × impact : le logiciel fait le calcul.',
        gain: 'Fini les calculs à la main.',
      },
      {
        phase: 'E-cartographie',
        title: 'Générer la cartographie et le plan d’action',
        description: 'La cartographie complète sort avec son plan d’action.',
        gain: 'Environ 1 minute.',
      },
      {
        phase: 'E-cartographie',
        title: 'Générer le programme de travail',
        description: 'Les contrôles à faire sont déduits des risques.',
        gain: 'Des contrôles tournés vers les zones à risque.',
      },
      {
        phase: 'E-audit plan',
        title: 'Importer votre cartographie Excel',
        description: 'Vous gardez votre fichier : il est simplement importé.',
        gain: 'Aucune ressaisie.',
      },
      {
        phase: 'E-audit plan',
        title: 'Coter et prioriser les risques',
        description: 'Chaque risque est coté puis classé par priorité.',
        gain: 'Un plan justifié par la criticité.',
      },
      {
        phase: 'E-audit plan',
        title: 'Formuler le plan annuel d’audit',
        description: 'Le plan suit l’approche par les risques des normes d’audit.',
        gain: '1 minute au lieu d’un mois.',
      },
      {
        phase: 'E-audit plan',
        title: 'Plan d’audit des risques critiques',
        description: 'Un plan dédié aux risques les plus graves.',
        gain: 'Les missions vont là où les anomalies sont les plus probables.',
      },
    ],
  },
  {
    id: 'hero-erevision',
    tag: 'E-revision',
    headline: 'Trouvez les anomalies avant le commissaire aux comptes.',
    description:
      'Des feuilles de test prêtes à l’emploi, des écarts calculés, et un manager qui voit l’avancement du dossier en temps réel.',
    bullets: [
      '25 cycles comptables couverts, banque, assurance et industrie',
      'Feuilles maîtresses générées à partir de la balance',
      'Revue manager directement dans l’application',
    ],
    statValue: '25',
    statLabel: 'cycles comptables',
    imagePath: '/assets/aistudio/Leadbalance_8a8f20ea.png',
    imageAlt: 'Responsable financier concentré sur son ordinateur',
    browseLabel: 'Parcourir les étapes de révision',
    explorerTitle: 'Les étapes de révision',
    explorerSteps: [
      {
        phase: 'Planification',
        title: 'Design',
        description: 'Vous évaluez si les contrôles sont bien conçus.',
        gain: 'Une conclusion claire par sous-processus.',
      },
      {
        phase: 'Planification',
        title: 'Implémentation',
        description: 'Vous testez si ces contrôles fonctionnent vraiment.',
        gain: 'Conclusions cohérentes avec le Design.',
      },
      {
        phase: 'Planification',
        title: 'Évaluation du risque',
        description: 'Les risques sont cotés sur une matrice à 4 niveaux.',
        gain: 'Vous ciblez les cycles à risque.',
      },
      {
        phase: 'Planification',
        title: 'Matrice de contrôle des comptes',
        description: 'Le programme change selon le niveau de risque (R1, R2, R3).',
        gain: 'Plus le risque est haut, plus il y a d’assertions testées.',
      },
      {
        phase: 'Revue analytique',
        title: 'Lead balance et leadsheet',
        description: 'Les feuilles maîtresses sont générées à partir de votre balance.',
        gain: 'Plus de tableaux faits à la main.',
      },
      {
        phase: 'Revue analytique',
        title: 'Revue analytique générale',
        description: 'Vous analysez les variations du cycle sur la période.',
        gain: 'Vous savez quels soldes tester.',
      },
      {
        phase: 'Programme de contrôle',
        title: 'Trésorerie, Ventes, Stocks, Immobilisations',
        description:
          'Des feuilles de test prêtes par cycle : rapprochements, caisse, séparation des exercices, valorisation…',
        gain: 'Feuilles prêtes à l’emploi, revue manager en temps réel.',
      },
    ],
  },
  {
    id: 'hero-econtrole',
    tag: 'E-contrôle',
    headline: 'Toute l’équipe contrôle, et vous gardez la vue d’ensemble.',
    description:
      'Pour la surveillance permanente : les contrôles de niveaux 1 et 2 sont suivis en continu, sans fichiers Excel qui circulent.',
    bullets: [
      '1200 contrôles prêts à utiliser',
      'Tableau de bord par mission et par auditeur',
      'Suivi des recommandations automatique',
    ],
    statValue: '1200',
    statLabel: 'contrôles',
    imagePath: '/assets/aistudio/FA_1_5d942965.png',
    imageAlt: 'Équipe de collaborateurs souriants',
    browseLabel: 'Parcourir les étapes',
    explorerTitle: 'Les étapes E-contrôle',
    explorerSteps: [
      {
        phase: 'Parcours type',
        title: 'Choisir le cycle et les risques',
        description: 'Vous partez d’une base de 1200 contrôles.',
        gain: 'Pas de page blanche.',
      },
      {
        phase: 'Parcours type',
        title: 'Exécuter les contrôles de niveaux 1 et 2',
        description: 'La surveillance permanente est menée dans un seul outil.',
        gain: 'Un suivi régulier.',
      },
      {
        phase: 'Parcours type',
        title: 'Rapport automatique',
        description: 'Le rapport est rédigé puis exporté en Word ou PDF.',
        gain: 'Du temps gagné à chaque cycle.',
      },
      {
        phase: 'Parcours type',
        title: 'Tableau de bord et recommandations',
        description: 'Les indicateurs par mission et par auditeur, et le suivi des recommandations.',
        gain: 'Vue d’ensemble en temps réel.',
      },
    ],
  },
  {
    id: 'hero-ecia',
    tag: 'E-CIA exam',
    headline: 'Réussissez le CIA dès le premier essai.',
    description:
      'Des cours synthétisés en français et un simulateur d’examen pour vous entraîner dans les conditions réelles.',
    bullets: [
      'Parties 1, 2 et 3',
      '1000 questions-réponses par partie',
      'Préparation rapide, à votre rythme',
    ],
    showStartCta: true,
    imagePath: '/assets/aistudio/DEMO_A_8d5eb393.png',
    imageAlt: 'Candidat souriant et confiant',
    browseLabel: 'Parcourir les 3 parties',
    explorerTitle: 'Les 3 parties CIA',
    explorerSteps: [
      {
        phase: 'Préparation',
        title: 'Partie 1',
        description: 'Un cours synthétisé en français et 1000 questions-réponses.',
        gain: 'Vous révisez vite et vous mesurez vos progrès.',
      },
      {
        phase: 'Préparation',
        title: 'Partie 2',
        description: 'Un cours synthétisé en français et 1000 questions-réponses.',
        gain: 'Vous vous entraînez dans les conditions de l’examen.',
      },
      {
        phase: 'Préparation',
        title: 'Partie 3',
        description: 'Un cours synthétisé en français et 1000 questions-réponses.',
        gain: 'L’objectif : réussir au premier essai.',
      },
    ],
  },
];
