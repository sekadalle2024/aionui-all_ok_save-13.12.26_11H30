/* Complete typed datasets replacing external relative folders not bundled in repo */

export const RAW_HERO_LOGICIELS_ELEARNING = {
  titre: 'Module E-learning — Présentation Suite E-audit',
  version: '1.0',
  section: 'page_hero',
  section_label: 'Page Hero · Suite E-audit',
  description: 'Scripts de narration E-learning pour les 5 logiciels de la suite E-audit.',
  dossier_scripts: 'scripts',
  dossier_audio: 'audio',
  dossier_public_web: '/assets/audio/hero',
  audio_config: {
    model_prefere: 'gemini-2.5-flash',
    model_fallback: ['speechSynthesis'],
    voice_name: 'fr-FR-Neural',
    style: 'pédagogique professionnel',
    format: 'wav',
    sample_rate_hz: 24000,
    channels: 1,
    bits_per_sample: 16,
  },
  total_slides: 5,
  slides: [
    {
      numero: 1,
      id: 'hero-eaudit-pro',
      code: 'SL-01',
      page_titre: 'E-audit Pro — 15 étapes normées IIA',
      headline: 'Vos missions d’audit bouclées en 3 jours, pas en 2 semaines.',
      categorie: 'Audit interne',
      duree_cible_secondes: 35,
      audio_nom_fichier: 'hero-eaudit-pro.wav',
      script_audio:
        'Bienvenue dans E-audit Pro. Fini les programmes de travail à reconstruire manuellement à chaque mission. Vous choisissez votre étape parmi les 15 étapes normées IIA, joignez vos pièces ou saisissez votre commande, et E-audit génère instantanément votre matrice structurée prête pour les tests terrain, les FRAP et le rapport final.',
      points_cles_demo: [
        '1000 contrôles classés par cycle, objectif et risque',
        '15 étapes IIA de la lettre de mission au suivi des recommandations',
        'FRAP et rapports rédigés automatiquement',
      ],
    },
    {
      numero: 2,
      id: 'hero-erevision',
      code: 'SL-02',
      page_titre: 'E-revision — Révision comptable & CAC',
      headline: 'Feuilles maîtresses, cut-off et revue analytique automatisés.',
      categorie: 'Révision & CAC',
      duree_cible_secondes: 30,
      audio_nom_fichier: 'hero-erevision.wav',
      script_audio:
        'E-revision accélère les travaux du commissaire aux comptes et de l’auditeur financier. À partir de la balance N et N-1, générez automatiquement vos lead schedules, tests de cut-off, calculs de seuil de signification et circularisations tiers selon SYSCOHADA et IFRS.',
      points_cles_demo: ['Lead schedules automatisées', 'Contrôle de cohérence N/N-1', 'Dossiers de révision exportables'],
    },
    {
      numero: 3,
      id: 'hero-ecartographie',
      code: 'SL-03',
      page_titre: 'E-cartographie — Risques bruts, résiduels & Heatmap',
      headline: 'Pilotez vos risques majeurs avec un référentiel vivant.',
      categorie: 'Risques & ERM',
      duree_cible_secondes: 30,
      audio_nom_fichier: 'hero-ecartographie.wav',
      script_audio:
        'Avec E-cartographie, consolidez l’identification des risques par processus, cotez fréquence et impact, évaluez la maîtrise du contrôle interne et obtenez immédiatement votre matrice des risques résiduels classée par criticité.',
      points_cles_demo: ['Cotation impact x probabilité', 'Matrice de criticité colorée', 'Lien direct vers le plan annuel'],
    },
    {
      numero: 4,
      id: 'hero-econtrole',
      code: 'SL-04',
      page_titre: 'E-controle — Contrôle interne permanent & KCI',
      headline: 'Surveillance permanente de niveau 1 et niveau 2 sans effort.',
      categorie: 'Contrôle interne',
      duree_cible_secondes: 28,
      audio_nom_fichier: 'hero-econtrole.wav',
      script_audio:
        'E-controle industrialise les vérifications récurrentes de caisse, rapprochements bancaires, factures en doublon et alertes de séparation des tâches pour prévenir les anomalies avant la mission d’audit.',
      points_cles_demo: ['Tests KCI automatisés', 'Traçabilité des revues', 'Plan de remédiation intégré'],
    },
    {
      numero: 5,
      id: 'hero-acia',
      code: 'SL-05',
      page_titre: 'E-CIA Exam — Préparation certification CIA & Normes 2025',
      headline: 'Maîtrisez le Modèle des Trois Lignes, les Normes IIA 2025 et les QCM.',
      categorie: 'Formation & Certification',
      duree_cible_secondes: 30,
      audio_nom_fichier: 'hero-acia.wav',
      script_audio:
        'Le module E-CIA Exam combine fiches de cours complètes, modélisations interactives 2D et 3D, QCM commentés sur le triangle de la fraude et un simulateur d’examen blanc chronométré fidèle aux 125 questions officielles de la Partie 1.',
      points_cles_demo: ['Cours structuré Section A', 'Simulateur Examen Blanc 125 Q', 'Dashboard de progression temps réel'],
    },
  ],
};

const MISSION_STEP_TITLES_FOR_ELEARNING = [
  'Collecte documentaire',
  'Questionnaire de prise de connaissance',
  'Cartographie des processus',
  'Cartographie des risques',
  'Référentiel de contrôle interne',
  'Rapport d’orientation',
  'Programme de travail',
  'Feuille de couverture',
  'FRAP',
  'Synthèse des FRAP',
  'Rapport provisoire',
  'Réunion de clôture',
  'Rapport final',
  'Suivi des recos',
];

export const RAW_HERO_ETAPES_ELEARNING = {
  titre: 'Module E-learning — Étapes de mission E-audit Pro',
  version: '1.0',
  section: 'hero_steps',
  section_label: 'Étapes de mission E-audit Pro',
  description: 'Narration audio de chacune des 14 étapes opérationnelles de mission.',
  dossier_scripts: 'scripts',
  dossier_audio: 'audio',
  dossier_public_web: '/assets/audio/steps',
  audio_config: RAW_HERO_LOGICIELS_ELEARNING.audio_config,
  total_slides: MISSION_STEP_TITLES_FOR_ELEARNING.length,
  slides: MISSION_STEP_TITLES_FOR_ELEARNING.map((title, idx) => ({
    numero: idx + 1,
    id: `step-eaudit-${idx + 1}`,
    code: `ET-${String(idx + 1).padStart(2, '0')}`,
    parent_slide_id: 'hero-eaudit-pro',
    parent_page_titre: 'E-audit Pro',
    phase: idx < 7 ? 'Préparation' : idx === 7 ? 'Réalisation' : 'Conclusion',
    norme: idx < 7 ? 'Norme IIA 13.2 – 13.6' : idx === 7 ? 'Norme IIA 14.1 – 14.2' : 'Norme IIA 14.3 – 15.2',
    page_titre: title,
    duree_cible_secondes: 25,
    audio_nom_fichier: `step-${idx + 1}.wav`,
    script_audio: `Étape ${idx + 1} sur 14 : ${title}. Dans cette étape de la méthodologie IIA, E-audit transforme vos pièces justificatives et le contexte de l’entité auditée en livrable normalisé directement exploitable dans l’Atelier pratique et exportable en Word ou Excel.`,
    points_cles_demo: [
      `Structuration automatique de l’étape « ${title} »`,
      'Contrôle de cohérence méthodologique IIA 2025',
      'Copie directe de la commande vers le chat ou l’atelier n8n',
    ],
  })),
};

export const RAW_SUITE_LOGICIELS_ELEARNING = {
  titre: 'Module E-learning — Logiciels de la Suite E-audit',
  version: '1.0',
  section: 'suite_logiciels',
  section_label: 'Catalogue Logiciels Suite E-audit',
  description: 'Présentation vocale de chaque logiciel de la suite.',
  dossier_scripts: 'scripts',
  dossier_audio: 'audio',
  dossier_public_web: '/assets/audio/suite',
  audio_config: RAW_HERO_LOGICIELS_ELEARNING.audio_config,
  total_slides: 6,
  slides: [
    { id: 'eaudit-pro', page_titre: 'E-audit Pro', code: 'SW-01', numero: 1, duree_cible_secondes: 28, audio_nom_fichier: 'eaudit-pro.wav', script_audio: 'E-audit Pro couvre tout le cycle d’une mission d’audit interne en 15 étapes normalisées IIA, de la lettre de mission jusqu’au suivi des recommandations.' },
    { id: 'e-revision', page_titre: 'E-revision', code: 'SW-02', numero: 2, duree_cible_secondes: 28, audio_nom_fichier: 'e-revision.wav', script_audio: 'E-revision automatise les feuilles maîtresses comptables, l’analyse des écarts de balance et les tests substantifs de révision et commissariat aux comptes.' },
    { id: 'e-cartographie', page_titre: 'E-cartographie', code: 'SW-03', numero: 3, duree_cible_secondes: 26, audio_nom_fichier: 'e-cartographie.wav', script_audio: 'E-cartographie permet d’identifier, coter et prioriser les risques bruts et résiduels à l’échelle de l’organisation.' },
    { id: 'e-controle', page_titre: 'E-controle', code: 'SW-04', numero: 4, duree_cible_secondes: 26, audio_nom_fichier: 'e-controle.wav', script_audio: 'E-controle automatise les programmes de contrôle permanent sur les opérations sensibles de trésorerie, achats, ventes et paie.' },
    { id: 'e-comptable', page_titre: 'E-comptable', code: 'SW-05', numero: 5, duree_cible_secondes: 25, audio_nom_fichier: 'e-comptable.wav', script_audio: 'E-comptable accélère les analyses financières, contrôles d’écritures manuelles, et revues de conformité SYSCOHADA.' },
    { id: 'e-acia', page_titre: 'E-CIA', code: 'SW-06', numero: 6, duree_cible_secondes: 28, audio_nom_fichier: 'e-acia.wav', script_audio: 'E-CIA accompagne la montée en compétence et la préparation complète à la certification internationale Certified Internal Auditor.' },
  ],
};

/* ============================================================================
   COURS SECTION A — MODÈLE DES TROIS LIGNES (A1..A15)
   ============================================================================ */
const GROUP_TOPICS: Array<[string, string, Array<{ code: string; title: string; rubrique: string; contenu: string }>]> = [
  ['A1', 'Évolution des Trois Lignes de défense vers le Modèle des Trois Lignes (IIA)', [
    { code: 'A1.1', title: 'Pourquoi la révision du modèle des Trois Lignes', rubrique: 'quoi', contenu: 'Le Modèle des Trois Lignes de l’IIA met l’accent sur la création et la protection de la valeur par une gouvernance proactive, dépassant une vision purement défensive des contrôles.' },
    { code: 'A1.2', title: 'Objectif de création et protection de valeur', rubrique: 'pourquoi', contenu: 'La gouvernance combine la délégation claire des responsabilités vers la direction et une assurance objective fournie par l’audit interne.' },
    { code: 'A1.3', title: 'Alignement avec les Normes mondiales IIA 2025', rubrique: 'norme', contenu: 'Les Normes mondiales d’audit interne 2025 rappellent que l’organe de gouvernance et le top management s’appuient sur des rôles distincts mais coordonnés.' },
  ]],
  ['A2', 'Les 6 Principes du Modèle des Trois Lignes', [
    { code: 'A2.1', title: 'Principe 1 & 2 — Gouvernance et rôles de l’organe dirigeant', rubrique: 'principe', contenu: 'L’organe de gouvernance veille à l’existence de structures et processus appropriés pour rendre compte aux parties prenantes et fixe l’appétit pour le risque.' },
    { code: 'A2.2', title: 'Principe 3 & 4 — Rôles de la direction (1re et 2e lignes) et Audit (3e ligne)', rubrique: 'exigence norme', contenu: 'La 1re ligne gère directement les risques opérationnels ; la 2e ligne fournit expertise et suivi ; la 3e ligne fournit une assurance et des conseils indépendants et objectifs.' },
    { code: 'A2.3', title: 'Principe 5 & 6 — Indépendance de la 3e ligne et coordination valeur', rubrique: 'à retenir', contenu: 'L’indépendance vis-à-vis de la direction distingue la 3e ligne des fonctions de contrôle interne de 2e ligne.' },
  ]],
  ['A3', 'Rôle de l’Organe de gouvernance (Conseil & Comité d’Audit)', [
    { code: 'A3.1', title: 'Responsabilité fiduciaire et reddition de comptes', rubrique: 'acteurs clés', contenu: 'Le Conseil assume la responsabilité ultime devant les actionnaires et parties prenantes de la surveillance du dispositif de gouvernance et de gestion des risques.' },
    { code: 'A3.2', title: 'Rattachement fonctionnel du Responsable d’Audit Interne', rubrique: 'exigence norme', contenu: 'Le Conseil approuve la charte d’audit interne, le plan d’audit fondé sur les risques, les ressources et la rémunération/nomination du RAI.' },
  ]],
  ['A4', 'Rôle de la 1re Ligne (Opérations et management direct)', [
    { code: 'A4.1', title: 'Propriété directe des risques et contrôles quotidiens', rubrique: 'quoi', contenu: 'Les responsables opérationnels assument la responsabilité principale de la maîtrise des risques liés aux produits, services, caisses et processus.' },
    { code: 'A4.2', title: 'Erreur fréquente à éviter à l’examen CIA', rubrique: 'erreur', contenu: 'La 1re ligne ne se résume pas au service client : elle inclut toutes les fonctions support opérationnelles lorsqu’elles exécutent un processus métier.' },
  ]],
  ['A5', 'Rôle de la 2e Ligne (Risques, Conformité, Qualité, Contrôle interne)', [
    { code: 'A5.1', title: 'Assistance méthodologique et surveillance permanente', rubrique: 'quoi', contenu: 'La 2e ligne conçoit les politiques de gestion des risques, contrôle la conformité réglementaire (LCB-FT, sécurité IT, DPO) et challenge la 1re ligne.' },
    { code: 'A5.2', title: 'Absence d’indépendance complète par rapport au management', rubrique: 'point clé', contenu: 'Bien que spécialisée, la 2e ligne rend compte à la direction générale et fait partie intégrante du management.' },
  ]],
  ['A6', 'Rôle de la 3e Ligne (Fonction d’Audit Interne)', [
    { code: 'A6.1', title: 'Assurance indépendante et conseil objectif au Conseil', rubrique: 'norme', contenu: 'L’audit interne évalue l’efficacité de la gouvernance, du management des risques et du contrôle interne sans exercer de responsabilités opérationnelles.' },
    { code: 'A6.2', title: 'Accès libre aux documents, biens et personnes', rubrique: 'exigence norme', contenu: 'La 3e ligne doit bénéficier d’un accès sans restriction et d’un dialogue direct avec l’organe de gouvernance.' },
  ]],
  ['A7', 'Distinction critique : Direction vs Audit interne', [
    { code: 'A7.1', title: 'Responsabilité de conception des contrôles', rubrique: 'corrélation logique', contenu: 'La direction conçoit, met en œuvre et gère les contrôles ; l’audit interne évalue leur conception et leur efficacité opérationnelle.' },
  ]],
  ['A8', 'Indépendance organisationnelle et Objectivité individuelle', [
    { code: 'A8.1', title: 'Double rattachement fonctionnel et administratif', rubrique: 'norme', contenu: 'Le rattachement fonctionnel au Comité d’Audit garantit l’indépendance ; le rattachement administratif au DG facilite la logistique quotidienne.' },
    { code: 'A8.2', title: 'Délai de refroidissement et conflits d’intérêts', rubrique: 'erreur', contenu: 'Un auditeur transféré d’un service opérationnel ne peut pas fournir d’assurance sur les activités dont il était responsable durant la période de référence (au moins 1 an).' },
  ]],
  ['A9', 'Collaboration et coordination entre les 3 lignes', [
    { code: 'A9.1', title: 'Cartographie combinée d’assurance (Combined Assurance)', rubrique: 'pourquoi', contenu: 'Éviter les duplications de contrôles et les zones aveugles en partageant référentiels et constats tout en préservant l’indépendance du jugement.' },
  ]],
  ['A10', 'Prestataires d’assurance externes (CAC, Régulateurs, Consultants)', [
    { code: 'A10.1', title: 'Coordination avec les commissaires aux comptes et régulateurs', rubrique: 'acteurs clés', contenu: 'Les auditeurs externes apportent une assurance complémentaire sur les états financiers ou la conformité prudentielle.' },
  ]],
  ['A11', 'Charte d’Audit Interne & Mandat d’audit', [
    { code: 'A11.1', title: 'Contenu obligatoire de la charte selon les Normes IIA 2025', rubrique: 'norme', contenu: 'La charte formalise le mandat, l’autorité, le rattachement fonctionnel, l’accès aux dossiers et le périmètre des services d’assurance et de conseil.' },
  ]],
  ['A12', 'Acceptation d’un risque résiduel jugé inacceptable', [
    { code: 'A12.1', title: 'Procédure d’escalade du RAI (Norme IIA)', rubrique: 'procédure', contenu: 'Lorsque la direction accepte un niveau de risque jugé inacceptable par l’audit interne, le RAI doit en discuter avec le top management puis escalader au Conseil si le différend persiste.' },
  ]],
  ['A13', 'Pièges classiques & Zones grises entre 2e et 3e lignes', [
    { code: 'A13.1', title: 'Ne jamais assumer le rôle de gestionnaire des risques', rubrique: 'erreur', contenu: 'L’audit interne peut faciliter l’auto-évaluation des risques mais ne doit ni décider des tolérances ni approuver les transactions.' },
  ]],
  ['A14', 'Étude de cas intégrée : Cycle Risque Crédit & Trésorerie', [
    { code: 'A14.1', title: 'Répartition des rôles sur l’octroi et le contrôle de caisse', rubrique: 'étude de cas', contenu: 'L’agence réalise les arrêtés quotidiens (1re ligne), la direction des risques vérifie les dépassements de plafonds (2e ligne), et l’audit interne audite l’efficacité du dispositif (3e ligne).' },
  ]],
  ['A15', 'Synthèse finale & Astuces examen CIA', [
    { code: 'A15.1', title: 'Récapitulatif des mots-clés décisifs au QCM IIA', rubrique: "Astuces pour l'examen", contenu: 'Si la question demande « qui approuve la charte ou le plan annuel ? », la réponse pointe vers l’organe de gouvernance (Conseil / Comité d’audit), jamais vers le DG seul.' },
  ]],
];

export const RAW_COURS_SECTION_A = {
  'Sous-section A': 'Section A — Le Modèle des Trois Lignes & Fondements de l’Audit Interne',
  'Sub-items': GROUP_TOPICS.map(([code, title, items]) => ({
    [`Sub-item ${code}`]: title,
    Items: items.map((it) => ({
      [`Item ${it.code}`]: it.title,
      Rubrique: it.rubrique,
      Contenu: it.contenu,
    })),
  })),
};

const FRAUDE_QUESTIONS_BASE: Array<[string, string, string, string, string, string, string]> = [
  ['Quel élément du triangle de la fraude de Donald Cressey concerne le sentiment qu’un besoin financier ne peut être partagé avec autrui ?', 'L’opportunité perçue', 'La pression (motivation non partageable)', 'La rationalisation morale', 'La collusion hiérarchique', 'La pression (motivation non partageable)', 'Référence liée (Section D – Triangle de la fraude) : Cressey identifie la pression comme un problème financier ressenti comme non partageable poussant à envisager l’acte frauduleux.'],
  ['Parmi les trois composantes du triangle de la fraude, laquelle dépend le plus directement de faiblesses du contrôle interne ?', 'L’opportunité perçue', 'La pression psychologique', 'La rationalisation éthique', 'L’ego professionnel', 'L’opportunité perçue', 'Référence liée (Section D – Contrôle interne & opportunité) : Des contrôles absents, contournables ou une séparation des tâches défaillante créent l’opportunité perçue.'],
  ['Comment un collaborateur justifie-t-il intérieurement un détournement avant ou pendant son exécution ?', 'Par un contrôle de 2e ligne', 'Par la rationalisation (« je ne fais qu’emprunter temporairement »)', 'Par une analyse de Benford', 'Par la lettre d’affirmation', 'Par la rationalisation (« je ne fais qu’emprunter temporairement »)', 'Référence liée (Section D – Rationalisation) : La rationalisation permet à l’auteur de concilier l’acte frauduleux avec son image personnelle d’honnêteté.'],
  ['Quel concept exprime la vigilance critique permanente de l’auditeur face aux documents et déclarations recueillis ?', 'La complaisance administrative', 'Le scepticisme professionnel', 'La revue de direction', 'La délégation d’assurance', 'Le scepticisme professionnel', 'Référence liée (Section D – Scepticisme professionnel IIA 2025) : Le scepticisme professionnel impose de ne ni présumer la malhonnêteté ni accepter les preuves sans esprit critique.'],
  ['Face à un signal d’alerte (red flag) sérieux d’anomalie intentionnelle en cours de mission, quelle attitude l’auditeur interne doit-il adopter en premier lieu ?', 'Confronter publiquement le suspect devant son équipe', 'Documenter les faits objectivement, préserver les preuves et informer le RAI selon le protocole', 'Détruire les brouillons de tests', 'Demander une attestation sur l’honneur au suspect', 'Documenter les faits objectivement, préserver les preuves et informer le RAI selon le protocole', 'Référence liée (Section D – Gestion des soupçons de fraude) : Préserver l’intégrité des preuves et escalader au RAI avant toute confrontation évite la destruction de traces.'],
];

export const RAW_QCM_SECTION_D = Array.from({ length: 25 }, (_, i) => {
  const base = FRAUDE_QUESTIONS_BASE[i % FRAUDE_QUESTIONS_BASE.length];
  const suffix = i >= FRAUDE_QUESTIONS_BASE.length ? ` (Cas d’application ${i + 1})` : '';
  return {
    Question: `${base[0]}${suffix}`,
    'Response A': base[1],
    'Response B': base[2],
    'Response C': base[3],
    'Response D': base[4],
    'Bonne reponse': base[5],
    'Commentaire des reponses': base[6],
  };
});

export const RAW_EXAMEN_CIA_ELEARNING = {
  'Sub-items': GROUP_TOPICS.map(([code, title, items], gIdx) => ({
    'Sub-item': `${code} — ${title}`,
    Items: items.map((it, iIdx) => ({
      id: it.code,
      code: it.code,
      numero: gIdx * 3 + iIdx + 1,
      titre: it.title,
      audio_url: `/assets/audio/cia/${it.code.toLowerCase()}.wav`,
      script_audio: `${it.title}. ${it.contenu}`,
      duree_secondes: 22,
    })),
  })),
};

const EXAMEN_BLANC_POOL: Array<{
  section: 'Section A' | 'Section B' | 'Section C' | 'Section D';
  chapitre: string;
  question: string;
  options: [string, string, string, string];
  correctIdx: number;
  comment: string;
}> = [
  {
    section: 'Section A',
    chapitre: 'Mandat, Charte & CRIPP',
    question: 'Quelle autorité approuve formellement la Charte d’audit interne conformément aux Normes mondiales d’audit interne 2025 ?',
    options: ['Le Directeur financier uniquement', 'L’organe de gouvernance (Conseil / Comité d’audit)', 'Les auditeurs externes', 'La direction des ressources humaines'],
    correctIdx: 1,
    comment: 'L’organe de gouvernance valide le mandat et la charte afin de garantir l’indépendance de la fonction d’audit interne.',
  },
  {
    section: 'Section A',
    chapitre: 'Services d’assurance et de conseil',
    question: 'Dans une mission de conseil menée par l’audit interne, qui détermine en dernier ressort l’étendue et les objectifs convenus ?',
    options: ['L’audit interne et le client de la mission en concertation', 'Uniquement le régulateur bancaire', 'Uniquement les fournisseurs critiques', 'La 1re ligne sans accord du RAI'],
    correctIdx: 0,
    comment: 'Les missions de conseil reposent sur des objectifs et un périmètre convenus entre le client demandeur et le RAI tout en respectant l’éthique.',
  },
  {
    section: 'Section B',
    chapitre: 'Indépendance et Objectivité',
    question: 'Un auditeur interne a conçu les nouvelles procédures de rapprochement bancaire l’année passée. Quand peut-il auditer ce même processus en assurance ?',
    options: ['Dès le mois suivant s’il travaille vite', 'Après au moins un an (période de refroidissement) ou via un autre auditeur objectif', 'Uniquement avec l’accord verbal du caissier', 'Jamais dans aucune circonstance'],
    correctIdx: 1,
    comment: 'Auditer ses propres réalisations récentes crée une menace d’auto-évaluation ; un délai d’au moins un an ou une réaffectation est requis.',
  },
  {
    section: 'Section B',
    chapitre: 'Compétence et Conscience professionnelle',
    question: 'Que doit faire le RAI si son équipe ne dispose pas des compétences techniques en cybersécurité requises pour un audit critique ?',
    options: ['Ignorer les risques IT dans le rapport', 'Obtenir un soutien compétent (co-sourcing ou expert externe) ou informer le Conseil de l’incapacité', 'Remplacer le test par un questionnaire déclaratif', 'Signer une assurance totale sans test'],
    correctIdx: 1,
    comment: 'Le RAI doit refuser ou compléter l’équipe par des ressources compétentes lorsque l’expertise interne fait défaut.',
  },
  {
    section: 'Section C',
    chapitre: 'Gouvernance, ERM & Contrôle COSO',
    question: 'Dans le référentiel COSO de contrôle interne, quelle composante constitue le socle de la culture d’intégrité et des valeurs éthiques ?',
    options: ['Les activités de contrôle', 'L’environnement de contrôle', 'Le pilotage', 'L’information et la communication'],
    correctIdx: 1,
    comment: 'L’environnement de contrôle regroupe les normes, processus et structures (dont le « tone at the top ») qui fondent le contrôle interne.',
  },
  {
    section: 'Section C',
    chapitre: 'Contrôles préventifs vs détectifs',
    question: 'Quel exemple illustre le mieux un contrôle préventif ?',
    options: ['Le rapprochement bancaire mensuel réalisé en fin de mois', 'L’obligation de double validation électronique avant l’exécution d’un virement au-dessus d’un seuil', 'La revue annuelle des écritures manuelles par l’audit interne', 'L’inventaire physique de fin d’année'],
    correctIdx: 1,
    comment: 'Un contrôle préventif bloque l’erreur ou la fraude avant qu’elle ne survienne, contrairement aux contrôles détectifs a posteriori.',
  },
  {
    section: 'Section D',
    chapitre: 'Signaux d’alerte & Détection fraude',
    question: 'Lequel des indices suivants constitue un signal d’alerte comportemental typique d’un détournement continu de caisse ou comptabilité ?',
    options: ['Prise régulière des congés annuels', 'Refus persistant de prendre des congés et réticence à partager les tâches (lappage)', 'Documentation complète des pièces justificatives', 'Rotation périodique des postes'],
    correctIdx: 1,
    comment: 'Une fraude nécessitant une manipulation continue (ex. lapping) pousse souvent son auteur à éviter les vacances ou toute délégation.',
  },
  {
    section: 'Section D',
    chapitre: 'Analyse de données & Loi de Benford',
    question: 'Pourquoi l’auditeur applique-t-il la loi de Benford sur un grand volume de factures ou paiements ?',
    options: ['Pour calculer le taux d’amortissement fiscal', 'Pour détecter des anomalies statistiques dans la distribution des premiers chiffres traduisant des saisies inventées ou fractionnements sous seuil', 'Pour remplacer la lettre de mission', 'Pour approuver automatiquement les factures'],
    correctIdx: 1,
    comment: 'Des pics anormaux sur les chiffres 8 ou 9 signalent souvent un contournement volontaire des seuils d’autorisation.',
  },
];

export const RAW_EXAMEN_BLANC_PARTIE_1 = Array.from({ length: 125 }, (_, i) => {
  const item = EXAMEN_BLANC_POOL[i % EXAMEN_BLANC_POOL.length];
  const cycleNum = Math.floor(i / EXAMEN_BLANC_POOL.length) + 1;
  return {
    Question:
      cycleNum === 1
        ? item.question
        : `${item.question} [Série ${cycleNum} · Q${i + 1}]`,
    'Response A': item.options[0],
    'Response B': item.options[1],
    'Response C': item.options[2],
    'Response D': item.options[3],
    'Bonne reponse': item.options[item.correctIdx],
    'Commentaire des reponses': `${item.comment} Référence liée (${item.section} – ${item.chapitre})`,
  };
});

/* ============================================================================
   SVG CLEAN FALLBACK LIBRARY (25 SLIDE DIAGRAMS + 8 CIA ICON SYMBOLS)
   ============================================================================ */
function buildDiagramSvg(order: number, title: string, accent: string): string {
  const mode = order % 4;
  if (mode === 0) {
    return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">
      <rect x="40" y="60" width="210" height="320" rx="18" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="2.5"/>
      <rect x="295" y="60" width="210" height="320" rx="18" fill="#6366f1" fill-opacity="0.16" stroke="#6366f1" stroke-width="2.5"/>
      <rect x="550" y="60" width="210" height="320" rx="18" fill="#10b981" fill-opacity="0.16" stroke="#10b981" stroke-width="2.5"/>
      <circle cx="145" cy="145" r="38" fill="${accent}"/>
      <circle cx="400" cy="145" r="38" fill="#6366f1"/>
      <circle cx="655" cy="145" r="38" fill="#10b981"/>
      <path d="M250 220 L295 220 M505 220 L550 220" stroke="${accent}" stroke-width="3"/>
      <rect x="85" y="245" width="120" height="16" rx="8" fill="${accent}" fill-opacity="0.65"/>
      <rect x="340" y="245" width="120" height="16" rx="8" fill="#6366f1" fill-opacity="0.65"/>
      <rect x="595" y="245" width="120" height="16" rx="8" fill="#10b981" fill-opacity="0.65"/>
      <text x="400" y="36" text-anchor="middle" fill="#ffffff">${title}</text>
    </svg>`;
  }
  if (mode === 1) {
    return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">
      <polygon points="400,55 620,375 180,375" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="3"/>
      <polygon points="400,145 555,375 245,375" fill="#f59e0b" fill-opacity="0.22" stroke="#f59e0b" stroke-width="2.5"/>
      <polygon points="400,245 490,375 310,375" fill="#10b981" fill-opacity="0.3" stroke="#10b981" stroke-width="2.5"/>
      <circle cx="400" cy="105" r="22" fill="${accent}"/>
      <circle cx="400" cy="205" r="22" fill="#f59e0b"/>
      <circle cx="400" cy="315" r="22" fill="#10b981"/>
    </svg>`;
  }
  if (mode === 2) {
    return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">
      <circle cx="400" cy="225" r="145" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="10 6"/>
      <circle cx="400" cy="225" r="56" fill="${accent}" fill-opacity="0.28" stroke="${accent}" stroke-width="3"/>
      <circle cx="400" cy="80" r="34" fill="#ec4899"/>
      <circle cx="545" cy="225" r="34" fill="#6366f1"/>
      <circle cx="400" cy="370" r="34" fill="#10b981"/>
      <circle cx="255" cy="225" r="34" fill="#f59e0b"/>
      <line x1="400" y1="114" x2="400" y2="169" stroke="#ec4899" stroke-width="2.5"/>
      <line x1="456" y1="225" x2="511" y2="225" stroke="#6366f1" stroke-width="2.5"/>
      <line x1="400" y1="281" x2="400" y2="336" stroke="#10b981" stroke-width="2.5"/>
      <line x1="289" y1="225" x2="344" y2="225" stroke="#f59e0b" stroke-width="2.5"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">
    <path d="M90 120 H250 L290 225 L250 330 H90 Z" fill="${accent}" fill-opacity="0.25" stroke="${accent}" stroke-width="2.5"/>
    <path d="M275 120 H495 L535 225 L495 330 H275 L315 225 Z" fill="#6366f1" fill-opacity="0.25" stroke="#6366f1" stroke-width="2.5"/>
    <path d="M520 120 H710 V330 H520 L560 225 Z" fill="#10b981" fill-opacity="0.25" stroke="#10b981" stroke-width="2.5"/>
    <circle cx="185" cy="225" r="28" fill="${accent}"/>
    <circle cx="405" cy="225" r="28" fill="#6366f1"/>
    <circle cx="625" cy="225" r="28" fill="#10b981"/>
  </svg>`;
}

export const FALLBACK_SLIDE_SVGS: string[] = Array.from({ length: 25 }, (_, i) => {
  const palette = ['#e11d48', '#ec4899', '#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b'];
  return buildDiagramSvg(i + 1, `Schéma CIA #${i + 1}`, palette[i % palette.length]);
});

export const CIA_SYMBOL_SHEET_SVG = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
  <symbol id="cia-gouvernance" viewBox="0 0 24 24"><path d="M3 21h18M4 18h16M6 18V9m4 9V9m4 9V9m4 9V9M2 9l10-6 10 6z"/></symbol>
  <symbol id="cia-objectivite" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2"/></symbol>
  <symbol id="cia-risque" viewBox="0 0 24 24"><path d="M12 3 2 20h20L12 3zm0 6v5m0 3h.01"/></symbol>
  <symbol id="cia-controle" viewBox="0 0 24 24"><path d="M12 3l8 4v5c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10V7l8-4zm-3 9l2 2 4-4"/></symbol>
  <symbol id="cia-programme" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></symbol>
  <symbol id="cia-preuve" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></symbol>
  <symbol id="cia-ethique" viewBox="0 0 24 24"><path d="M12 3v18M5 8h14M6 8l-3 6h6l-3-6zm12 0l-3 6h6l-3-6z"/></symbol>
  <symbol id="cia-mandat" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 14l2 2 4-4"/></symbol>
</svg>`;

export function buildCourseFallbackModelSvg(groupCode: string, variant: number): string {
  const palette = ['#8B0000', '#0ea5e9', '#10b981', '#8b5cf6'];
  const color = palette[variant % palette.length];
  return `<svg viewBox="0 0 800 420" xmlns="http://www.w3.org/2000/svg">
    <rect width="800" height="420" rx="16" fill="#0f172a"/>
    <rect x="36" y="32" width="728" height="356" rx="14" fill="#1e293b" stroke="${color}" stroke-width="2"/>
    <text x="64" y="76" fill="#f8fafc" font-family="sans-serif" font-size="22" font-weight="700">Modélisation CIA · ${groupCode} (Vue ${variant + 1})</text>
    <rect x="64" y="108" width="205" height="236" rx="12" fill="#0f172a" stroke="#ec4899" stroke-width="2"/>
    <text x="166" y="144" text-anchor="middle" fill="#f472b6" font-family="sans-serif" font-size="15" font-weight="700">1re Ligne</text>
    <text x="166" y="182" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="13">Opérations &amp; Contrôles directs</text>
    <rect x="298" y="108" width="205" height="236" rx="12" fill="#0f172a" stroke="#6366f1" stroke-width="2"/>
    <text x="400" y="144" text-anchor="middle" fill="#818cf8" font-family="sans-serif" font-size="15" font-weight="700">2e Ligne</text>
    <text x="400" y="182" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="13">Risques, Conformité &amp; KCI</text>
    <rect x="532" y="108" width="205" height="236" rx="12" fill="#0f172a" stroke="#10b981" stroke-width="2"/>
    <text x="634" y="144" text-anchor="middle" fill="#34d399" font-family="sans-serif" font-size="15" font-weight="700">3e Ligne (Audit)</text>
    <text x="634" y="182" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="13">Assurance &amp; Conseil indépendants</text>
    <path d="M269 225 H298 M503 225 H532" stroke="#f8fafc" stroke-width="2.5" stroke-dasharray="5 4"/>
  </svg>`;
}
