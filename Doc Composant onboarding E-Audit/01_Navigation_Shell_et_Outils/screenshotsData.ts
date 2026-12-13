export interface DeliverableScreenshot {
  id: string;
  title: string;
  module: 'Menu & Interface' | 'E-audit Pro' | 'E-Audit Révision' | 'E-Cartographie';
  phase: string;
  norme: string;
  imagePath: string;
  caption: string;
  whatToNotice: string[];
  commandUsed: string;
}

export const DELIVERABLE_SCREENSHOTS: DeliverableScreenshot[] = [
  {
    id: 'ui-login-welcome',
    title: 'Écran d’accueil et connexion à la suite E-audit',
    module: 'Menu & Interface',
    phase: 'Prise en main (Partie 2)',
    norme: 'Accès espace utilisateur & administrateur',
    imagePath: '/assets/ressources/W2.png',
    caption:
      'Page de connexion principale permettant d’accéder à son espace auditeur avec ses dossiers de mission et sa Database personnelle.',
    whatToNotice: [
      'Connexion simple par email et mot de passe ou création de compte',
      'Bouton dédié « Accès Administrateur » pour la gestion d’équipe',
      'Zéro configuration technique requise côté auditeur',
    ],
    commandUsed: 'Connexion → Espace Chat E-audit Pro 2.0',
  },
  {
    id: 'ui-workspace-demarrer',
    title: 'Interface Chat & Bouton « ▷ Démarrer » (4 logiciels clés)',
    module: 'Menu & Interface',
    phase: 'Prise en main (Partie 2 & Guide)',
    norme: 'Manuel des procédures intégré',
    imagePath: '/assets/ressources/M1.png',
    caption:
      'Espace de travail complet : barre latérale (Dashboard, Chat, Dossier, Database, Gestion Électro), zone de saisie, icône Trombone et Menu Démarrer.',
    whatToNotice: [
      'Le bouton « ▷ Démarrer » se situe juste sous la zone de saisie du Chat',
      'Accès direct aux menus latéraux : Dashboard, Chat, Dossier et Database',
      'Cascade guidée : Logiciel → Phase / Cycle → Étape / Test → Mode',
    ],
    commandUsed: '/Demarrer E-audit pro',
  },
  {
    id: 'ui-demarrer-pro-cascade',
    title: 'Cascade Menu Démarrer — E-audit pro (Préparation → Modes)',
    module: 'Menu & Interface',
    phase: 'Bouton Démarrer (4 niveaux)',
    norme: 'Plus de 900 modes préparés',
    imagePath: '/assets/ressources/capture-page-20260429-173233.png',
    caption:
      'Ouverture complète des 3 phases de E-audit pro et des 6 modes disponibles sur l’étape Cartographie des risques.',
    whatToNotice: [
      'Phase de préparation : Collecte documentaire, QPC, Cartographie processus/risques, Référentiel CI, Rapport d’orientation, Programme de travail',
      'Modes immédiatement sélectionnables : Normal, Avancé, Mode Document, Mode Database, Methodo audit, Guide des commandes',
      'Cliquez sur un mode pour insérer la commande modèle prête à adapter',
    ],
    commandUsed: 'Démarrer → E-audit pro → Phase de préparation → Cartographie des risques → Normal',
  },
  {
    id: 'ui-demarrer-tous-modules',
    title: 'Menu Démarrer complet — Tous les logiciels de la suite',
    module: 'Menu & Interface',
    phase: 'Architecture Suite (Partie 1 & 8)',
    norme: '1 méthode CRIPP unifiée',
    imagePath: '/assets/ressources/W10.png',
    caption:
      'Vue complète du menu Démarrer donnant accès à E-audit pro, E-revision, E-audit plan, E-cartographie, E-contrôle, E-CIA exam (1, 2, 3), E-Syscohada révisé et Bibliothèque.',
    whatToNotice: [
      'Toutes les solutions accessibles depuis un seul menu unifié',
      'Séparation claire entre les 3 parties de l’examen CIA en français',
      'Accès direct au référentiel E-Syscohada révisé et à la Bibliothèque',
    ],
    commandUsed: 'Bouton Démarrer → Choix du logiciel selon votre besoin',
  },
  {
    id: 'ui-demarrer-revision',
    title: 'Cascade Menu Démarrer — E-revision (Planification & Tests de détail)',
    module: 'Menu & Interface',
    phase: 'E-révision (Partie 7)',
    norme: '25 cycles · 253 feuilles',
    imagePath: '/assets/ressources/capture-page-20260429-174846.png',
    caption:
      'Arborescence E-revision : Planification (Design, Implémentation, Évaluation risque, Feuille de couverture implémentation, Matrice de contrôle des comptes) et Revue analytique.',
    whatToNotice: [
      'Les 3 blocs de E-révision visibles au premier coup d’œil',
      'Matrice de contrôle des comptes accessible dès la planification',
      'Programme de contrôle organisé par référence double lettre (AA, BB, CC, DD)',
    ],
    commandUsed: 'Démarrer → E-revision → Planification → Design → Normal',
  },
  {
    id: 'carto-risques-couleur',
    title: 'Cartographie des risques — Trésorerie Caisse (Probabilité × Impact)',
    module: 'E-Cartographie',
    phase: 'Phase de préparation (Partie 4.4)',
    norme: 'Norme 13.2 — Évaluation des risques',
    imagePath: '/assets/ressources/CARTO_2.png',
    caption:
      'Matrice de criticité codée par couleur (vert, jaune, orange, rouge) avec domaines opérationnels, risques associés et contrôles clés.',
    whatToNotice: [
      'Tableau d’en-tête normalisé (Étape, Norme 13.2, Méthode, Référence Cartographie-001)',
      'Colonnes Probabilité, Impact et Criticité lisibles d’un seul regard',
      'Base directe pour générer le programme de travail sur les risques majeurs',
    ],
    commandUsed:
      '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie\n[Matrice de criticite] = Matrice numerique - 5 niveau\n[Nb de lignes] = 30',
  },
  {
    id: 'carto-excel-export',
    title: 'Export Excel structuré — Cartographie des risques de caisse',
    module: 'E-Cartographie',
    phase: 'Export & Partage (Partie 8.1 & 9.2)',
    norme: 'Norme 13.2 · Matrice F / M / E',
    imagePath: '/assets/ressources/WhatsApp_Image_2026-02-12_at_12_14_47_1.jpeg',
    caption:
      'Restitution Excel prête pour le dossier avec opérationnel responsable, risque, matrice F/M/E en couleur, objectif de contrôle, document et contrôle audit.',
    whatToNotice: [
      'En-têtes rouge bordeaux conservés et colonnes prêtes à filtrer dans Excel',
      'Lien direct entre risque de fraude/détournement, document preuve (PV) et test de contrôle',
      'Exploitable immédiatement par E-audit plan pour le plan annuel',
    ],
    commandUsed:
      '[Command] = /Cartographie des risques\n[Processus] = Sécurité trésorerie\n[Modele] : operationnel, Risques, Probabilite, Impact, Criticite, objectif de controle, document, controle',
  },
  {
    id: 'referentiel-ci',
    title: 'Référentiel de contrôle interne (RCI-001)',
    module: 'E-audit Pro',
    phase: 'Phase de préparation (Partie 4.5)',
    norme: 'Normes 9.1, 9.3, 13.4',
    imagePath: '/assets/aistudio/capture-page-20260513-145843_fe522c02.png',
    caption:
      'Modélisation du processus « Rapprochements bancaires » reliant chaque tâche clé à son objectif de contrôle, ses risques et le contrôle clé attendu.',
    whatToNotice: [
      'Séparation nette entre tâche clé, objectif de contrôle et contrôle clé',
      'Colonnes générées exactement selon la variable [Modele]',
      'Sert de point de comparaison avec la réalité observée sur le terrain',
    ],
    commandUsed:
      '[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape précédente] = Cartographie des risques\n[Etape de mission] = Referentiel de controle interne\n[Modele] : Processus, Tache clé, objectif de contrôle, risques, contrôles clé',
  },
  {
    id: 'programme-travail-caisse',
    title: 'Programme de travail — Inventaire de caisse (Norme 13.6)',
    module: 'E-audit Pro',
    phase: 'Phase de préparation (Partie 4.7)',
    norme: 'Norme 13.6 — Programme de travail',
    imagePath: '/assets/ressources/capture-page-20261203-140235.png',
    caption:
      'Liste opérationnelle de 25 lignes générée dans le chat : tâches clés, objet audité (PV, brouillard, registre), contrôle d’audit et objectif d’audit.',
    whatToNotice: [
      'Contrôles concrets sur le comptage physique, la double signature et les écarts de caisse',
      'Historique visible de la commande saisie par l’auditeur en dessous du tableau',
      'Prêt à répartir entre les membres de l’équipe avant le départ sur le terrain',
    ],
    commandUsed:
      '[Command] = Programme de travail\n[Processus] = inventaire de caisse\n[Nb de lignes] = 25',
  },
  {
    id: 'couverture-caisse',
    title: 'Feuille de couverture — Exhaustivité des inventaires de caisse',
    module: 'E-audit Pro',
    phase: 'Phase de réalisation (Partie 5.1)',
    norme: 'Norme 14.2 & 14.6',
    imagePath: '/assets/ressources/COUVERTURE_F.png',
    caption:
      'Feuille de test complète incluant les objectifs, travaux à effectuer et le tableau de consolidation Solde BG vs Solde PV avec écart (-5), assertion et CTR 1..3.',
    whatToNotice: [
      'Lecture en 4 blocs de gauche à droite : Données de test → Écart → Assertion → Pointages CTR & Conclusion',
      'Règle de cohérence : si Écart = 0, Assertion vide, CTR = + et Conclusion = Satisfaisant',
      'Mise en évidence automatique d’un manquant de caisse et Conclusion = Non-satisfaisant',
    ],
    commandUsed:
      '[Command] = Couverture\n[Processus] = Sécurité trésorerie\n[Contrôle] = Verifier l exhaustivite des inventaires de caisse\n[Modele de test] = no, compte, site, libelle, solde BG, Solde Pv inventaire\n[Nb de lignes] = 15\n[Demo] = Activate',
  },
  {
    id: 'couverture-aa040-rappro',
    title: 'Feuille de test AA040-001 — Rapprochements bancaires (Rapprochement)',
    module: 'E-Audit Révision',
    phase: 'Programme de contrôle (Partie 7.5)',
    norme: 'Norme 14.2 · Nature Rapprochement',
    imagePath: '/assets/ressources/COUVERTURE_C.png',
    caption:
      'En-tête normé de la feuille AA040 : Nature de test Rapprochement, Objectifs d’audit (validité, exhaustivité, cut-off) et travaux à effectuer numérotés.',
    whatToNotice: [
      'Référence AA040-001 rattachée au cycle Trésorerie',
      'Programme de vérification en 3 travaux précis avant le tableau de test',
      'Disponible en 6 modes : Normal, Papier de travail, Demo, Avancé, Methodo revision, Guide des commandes',
    ],
    commandUsed:
      '[Command] = /feuille couverture\n[Processus] = Trésorerie\n[test] = AA040\n[reference] = Rapprochements\n[Nb de lignes] = 10',
  },
  {
    id: 'couverture-immob-mouvement',
    title: 'Papier de travail Immobilisations DD040 — Schéma (A)+(B)-(C)',
    module: 'E-Audit Révision',
    phase: 'Programme de contrôle (Partie 7.5)',
    norme: 'Norme 14.2 · Nature Mouvement',
    imagePath: '/assets/aistudio/COUVERTURE_X2_54f6f6e7.png',
    caption:
      'Feuille de couverture avec mode Papier de travail activé : schéma de calcul (A)+(B)-(C)=(D) et écart (F)=(D)-(E), X-Ref (I10..I12), totalisation et signature.',
    whatToNotice: [
      'En-tête arithmétique automatique propre à la nature Mouvement',
      'Colonne X-Ref reliant chaque ligne à sa pièce justificative dans le dossier',
      'Détection immédiate d’un écart de 1 500 000 FCFA sur le compte 215100',
    ],
    commandUsed:
      '[Command] = /feuille couverture\n[Processus] = IMMOBILISATIONS\n[test] = DD040\n[Papier de travail] = Activate\n[Schéma de calcul] = Activate\n[Signature worksheet] = Activate\n[Totalisation] = Activate\n[Revue manger] = Activate',
  },
  {
    id: 'frap-daf-clean',
    title: 'FRAP-AA02-001 — Rapprochements bancaires non vérifiés par le DAF',
    module: 'E-audit Pro',
    phase: 'Phase de conclusion (Partie 6.1)',
    norme: 'Norme 14.3 — Évaluation des constats',
    imagePath: '/assets/ressources/FRAP_D.png',
    caption:
      'Feuille de Révélation et d’Analyse de Problème distinguant nettement l’anomalie (absence de vérification DAF) du constat daté (juin à décembre 2025).',
    whatToNotice: [
      'Blocs structurés : En-tête Norme 14.3, Intitulé, Observation et Constat factuel daté',
      'Assertions ciblées (validité, formalisation) reprises de la commande',
      'Base immédiate pour générer la Synthèse des FRAP (Table_Template)',
    ],
    commandUsed:
      '[Command] = /Frap\n[Processus] = Elaboration des rapprochement bancaires\n[Assertion] = validité, formalisation\n[Anomalie] = les rapprochements bancaire ne sont pas verifié par le DAF\n[Constat] = inexistence de rapprochement bancaires signés pour les mois de juin a decembre 2025',
  },
  {
    id: 'synthese-rapport-final',
    title: 'Synthèse des FRAP & Rapport Final (Norme 15.1)',
    module: 'E-audit Pro',
    phase: 'Phase de conclusion (Parties 6.2–6.6)',
    norme: 'Norme 15.1 — Communication des résultats définitifs',
    imagePath: '/assets/aistudio/Rapport_final_9d01edc1.png',
    caption:
      'Consolidation tabulaire complète regroupant Intitulé, Observation, Constat, Risque, Recommandation et Commentaire de l’audité avant export Word ou PDF figé.',
    whatToNotice: [
      'Chaîne automatique Table_Template : Frap → Synthèse → Rapport provisoire → Rapport final → Suivi des recos',
      'Export Word pour intégrer les remarques et PDF daté figé pour diffusion officielle',
      'Colonne dédiée aux plans d’action et engagements des responsables',
    ],
    commandUsed: '[Command] = Table_Template\n[Node] = Rapport provisoire',
  },
  {
    id: 'lead-balance-resultat',
    title: 'Lead Balance Compte de Résultat N vs N-1 (Services Extérieurs A)',
    module: 'E-Audit Révision',
    phase: 'Revue analytique (Partie 7.4)',
    norme: 'Analyse comparative SYSCOHADA Révisé',
    imagePath: '/assets/ressources/Lead_balance_C.png',
    caption:
      'Regroupement automatique des comptes de charges (622200 à 625001) avec Total Balance N, Total Balance N-1, Écart en valeur et Variation % en couleur.',
    whatToNotice: [
      'Sections pliables par rubrique comptable (Achats, Transports, Services Extérieurs A)',
      'Calcul automatique des écarts en valeur et en pourcentage (+114 %, -39,7 %)',
      'Permet de repérer en quelques secondes les comptes à variations anormales avant les tests',
    ],
    commandUsed: 'Lead_balance = Activate',
  },
  {
    id: 'leadsheet-treso',
    title: 'Leadsheet Trésorerie (AA02) & Revue Analytique (ISA 520)',
    module: 'E-Audit Révision',
    phase: 'Revue analytique (Partie 7.4)',
    norme: 'Norme 14.6 & ISA 520',
    imagePath: '/assets/aistudio/Leadsheet_A_078ad1aa.png',
    caption:
      'Feuille maîtresse des comptes de banques (521100, 521120, 521130) en FCFA avec variation N/N-1 et renvoi automatique vers les feuilles de test [AA10], [AA20].',
    whatToNotice: [
      'Montants exprimés en FCFA avec alignement tabulaire précis',
      'Colonne X-Ref reliant chaque compte bancaire à son dossier de test détaillé',
      'Point de départ direct vers les feuilles de couverture du cycle AA',
    ],
    commandUsed:
      '[Command] = Leadsheet\n[Processus] = Trésorerie\n[Données de base] = pièce jointe',
  },
  {
    id: 'carto-001-table',
    title: 'Cartographie-001 — Préparation & réalisation d’inventaire de caisse',
    module: 'E-Cartographie',
    phase: 'Phase de préparation (Partie 4.4)',
    norme: 'Norme 13.2 — Évaluation des risques',
    imagePath: '/assets/ressources/B1.png',
    caption:
      'Tableau détaillé avec domaines (Préparation de l’inventaire, Réalisation physique), risques de fraude, probabilité, impact, criticité et contrôles clés.',
    whatToNotice: [
      'En-tête Cartographie-001 avec méthode des risques par objectifs de contrôle',
      'Colonnes exactes Probabilité, Impact, Criticité (Moyen / Élevé) et Contrôles clés',
      'Formulation directe des contrôles inopinés et de double validation',
    ],
    commandUsed:
      '[Command] = /Cartographie des risques\n[Processus] = Inventaire de caisse\n[Modele] : Domaines, Risques, Probabilite, Impact, Criticite, Contrôles clé',
  },
  {
    id: 'frap-aa02-full',
    title: 'FRAP-AA02-001 — Observation & Constat détaillés (Assertions Validité & Formalisation)',
    module: 'E-audit Pro',
    phase: 'Phase de conclusion (Partie 6.1)',
    norme: 'Norme 14.3 — Évaluation des constats',
    imagePath: '/assets/ressources/FRAP_C.png',
    caption:
      'Vue intégrale de la fiche FRAP générée : en-tête Norme 14.3, Intitulé synthétique, Observation méthodologique et Constat chiffré par dates.',
    whatToNotice: [
      'Intitulé clair : « Défaillance dans la vérification des rapprochements bancaires par le DAF »',
      'Séparation nette entre la procédure attendue (Observation) et les faits prouvés (Constat)',
      'Sert de brique directe à la Synthèse des FRAP via Table_Template',
    ],
    commandUsed:
      '[Command] = /Frap\n[Processus] = Elaboration des rapprochement bancaires\n[Assertion] = validité, formalisation',
  },
  {
    id: 'lead-balance-bilan-actif',
    title: 'Lead Balance Bilan (Actif Immobilisé SYSCOHADA N vs N-1)',
    module: 'E-Audit Révision',
    phase: 'Revue analytique (Partie 7.4)',
    norme: 'SYSCOHADA Révisé — Comptes de Bilan',
    imagePath: '/assets/ressources/Lead_balance_A.png',
    caption:
      'Regroupement des 9 comptes d’Actif Immobilisé (235100 à 275000) avec Total Balance N (586 199 896), N-1 (635 775 896), Écart (-49 576 000) et Var %.',
    whatToNotice: [
      'Comptes consolidés par section comptable SYSCOHADA Révisé',
      'Alerte visuelle rouge sur les écarts significatifs et pourcentage de variation',
      'Point d’entrée vers le test DD040 (Tableau de mouvement des immobilisations)',
    ],
    commandUsed: 'Lead_balance = Activate',
  },
];
