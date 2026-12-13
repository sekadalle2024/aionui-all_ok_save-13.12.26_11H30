export interface QcmQuestion {
  id: string;
  numero: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  reference: string;
}

export interface QcmModule {
  id: string;
  numero: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  targetChapters: string;
  questions: QcmQuestion[];
}

export const QCM_MODULES: QcmModule[] = [
  {
    id: 'qcm-suite-interface',
    numero: '01',
    shortTitle: 'Suite & Interface',
    title: 'QCM 01 — Suite E-audit, Interface & Boutons',
    subtitle: 'Les 6 logiciels de la suite, l’espace conversationnel et les modes d’affichage',
    targetChapters: 'Interface logicielle · Cours 01 · FAQ Q1–Q30',
    questions: [
      {
        id: 'qcm-1-1',
        numero: 1,
        question:
          'Combien de logiciels principaux composent la suite E-audit (et pourquoi le menu Démarrer affiche-t-il 11 choix) ?',
        options: [
          '4 logiciels principaux complétés par 7 modèles Excel',
          '6 logiciels principaux complétés par les 3 parties de E-CIA exam et 3 outils (E-Data analyst, E-Syscohada révisé, Bibliothèque)',
          '11 logiciels totalement indépendants nécessitant chacun une licence et une fenêtre séparées',
          '8 logiciels dédiés uniquement au commissariat aux comptes',
        ],
        correctIndex: 1,
        explanation:
          'La suite repose sur 6 logiciels principaux (E-audit pro, E-contrôle, E-cartographie, E-audit plan, E-révision, E-CIA exam). Le menu Démarrer propose 11 entrées pratiques car E-CIA exam est divisé en 3 parties et s’accompagne de E-Data analyst, E-Syscohada révisé et Bibliothèque.',
        reference: 'FAQ Q2 & Q3 · Partie 1',
      },
      {
        id: 'qcm-1-2',
        numero: 2,
        question:
          'Quel impact opérationnel concret permet la suite E-audit sur la durée et le volume des missions ?',
        options: [
          'Exécuter une mission d’audit de deux semaines en 3 jours et augmenter d’environ 40 % le nombre de missions du plan annuel',
          'Remplacer intégralement l’auditeur sans aucune relecture ni preuve terrain',
          'Réduire le nombre de contrôles à 10 contrôles fixes par entreprise',
          'Générer uniquement des présentations PowerPoint sans tableaux de travail',
        ],
        correctIndex: 0,
        explanation:
          'Avec ses bases de contrôles prêtes à l’emploi et l’automatisation des feuilles et FRAP, une mission habituelle de 2 semaines est ramenée à 3 jours, permettant d’augmenter d’environ 40 % les missions du plan annuel.',
        reference: 'FAQ Q4 · Présentation E-audit pro',
      },
      {
        id: 'qcm-1-3',
        numero: 3,
        question:
          'À quoi sert le mode d’affichage « Wide screen » accessible depuis le premier bouton en haut à droite de l’interface ?',
        options: [
          'À passer l’interface du thème clair au thème sombre',
          'À élargir au maximum les tableaux générés dans le Chat (très utile pour les feuilles de couverture et cartographies)',
          'À fermer la session et revenir à la page de connexion',
          'À envoyer automatiquement le tableau par WhatsApp',
        ],
        correctIndex: 1,
        explanation:
          'Le bouton écran en haut à droite propose trois largeurs d’affichage : Normal, Middle screen et Wide screen, ce dernier élargissant au maximum les tableaux comportant de nombreuses colonnes.',
        reference: 'Manuel interface Chap. 5.3 · FAQ Q22',
      },
      {
        id: 'qcm-1-4',
        numero: 4,
        question:
          'Pendant que le message « I am thinking… » s’affiche et que le bouton d’envoi devient un carré rouge, que pouvez-vous faire ?',
        options: [
          'Vous devez redémarrer l’ordinateur pour annuler la commande',
          'Cliquer sur le carré rouge (Stop) à tout moment pour interrompre la génération et ajuster votre commande',
          'Cliquer deux fois sur le bouton Démarrer grisé pour lancer deux missions en parallèle',
          'Fermer le navigateur car le tableau est déjà archivé en PDF',
        ],
        correctIndex: 1,
        explanation:
          'Pendant le traitement, le bouton d’envoi en bas à droite se transforme en carré rouge Stop permettant d’arrêter la génération si vous souhaitez modifier une variable.',
        reference: 'Manuel interface Chap. 8.2 · FAQ Q24',
      },
      {
        id: 'qcm-1-5',
        numero: 5,
        question:
          'Que font les deux petites icônes situées juste sous une réponse générée par E-audit (à côté de l’heure) ?',
        options: [
          'Elles suppriment définitivement le dossier de mission',
          'L’une copie le tableau pour le coller dans Word/Excel et l’autre relance la même commande pour obtenir une nouvelle version',
          'Elles convertissent automatiquement le tableau en base SQL',
          'Elles ouvrent les paramètres du compte utilisateur',
        ],
        correctIndex: 1,
        explanation:
          'L’icône « Copier » (deux feuilles) copie proprement la réponse pour Word/Excel, et l’icône « Relancer » (flèche circulaire) régénère une version avant ajustement éventuel.',
        reference: 'Manuel interface Chap. 5.4 · FAQ Q27',
      },
    ],
  },
  {
    id: 'qcm-demarrer-modes',
    numero: '02',
    shortTitle: 'Démarrer & Modes',
    title: 'QCM 02 — Le Bouton Démarrer & les Modes d’Exécution',
    subtitle: 'Arborescence en 4 niveaux, modes Normal/Avancé/Demo/Revue et contrainte Document vs Database',
    targetChapters: 'Cours 02 · Guide du menu Démarrer · FAQ Q31–Q40',
    questions: [
      {
        id: 'qcm-2-1',
        numero: 1,
        question:
          'Dans quel ordre se déroule la cascade du menu « Démarrer » pour E-audit pro ?',
        options: [
          'Mode → Logiciel → Processus → Export PDF',
          'Logiciel → Phase → Étape → Mode',
          'Cycle comptable → Test → Balance → FRAP',
          'Base de données → Variables → Rapport final → Lettre de mission',
        ],
        correctIndex: 1,
        explanation:
          'Dans E-audit pro, le menu Démarrer suit une arborescence à 4 niveaux : Logiciel → Phase → Étape → Mode (dans E-révision : Logiciel → Programme de contrôle → Cycle → Test → Mode).',
        reference: 'Manuel interface Chap. 6.1 · FAQ Q31',
      },
      {
        id: 'qcm-2-2',
        numero: 2,
        question:
          'Quelle règle stricte distingue le mode « Document » du mode « Database » pour exploiter vos fichiers ?',
        options: [
          'Document accepte jusqu’à 50 fichiers illimités ; Database est réservé aux images PNG',
          'Document est limité à max 2 fichiers, < 100 lignes Excel et < 3 à 5 pages Word/PDF ; Database sert aux documents multiples et volumineux',
          'Document ne fonctionne qu’avec E-CIA exam ; Database ne fonctionne qu’avec Word',
          'Il n’y a aucune limite de taille ni de nombre de fichiers en mode Document',
        ],
        correctIndex: 1,
        explanation:
          'La règle d’or est : Mode Document ([Router] = Document) pour 1 à 2 petits fichiers (< 100 lignes Excel, < 3 à 5 pages Word/PDF) ; Mode Database ([Router] = Database) dès que vos manuels, balances ou fichiers sont multiples ou volumineux.',
        reference: 'Cours 02 & 06 · FAQ Q39 & Q40',
      },
      {
        id: 'qcm-2-3',
        numero: 3,
        question:
          'À quoi sert le mode « Methodo audit » ([Methodo audit] : Activate) dans le menu Démarrer ?',
        options: [
          'À remplir la feuille de test avec des chiffres fictifs',
          'À générer un guide pratique en 4 étapes expliquant comment réaliser l’étape manuellement selon les normes CRIPP',
          'À supprimer les colonnes Assertion et Conclusion',
          'À exporter directement la balance générale au format XML',
        ],
        correctIndex: 1,
        explanation:
          'Le mode Méthodologie génère un guide structuré en 4 temps (Objectif & norme, Démarche terrain, Points d’attention, Livrables attendus), idéal pour la formation des auditeurs juniors.',
        reference: 'Cours 02 · Guide menu Démarrer · FAQ Q37',
      },
      {
        id: 'qcm-2-4',
        numero: 4,
        question:
          'Quelle différence existe-t-il entre « Demo Cas 1 » et « Demo Cas 2 » ?',
        options: [
          'Cas 1 simule une feuille avec des exemples équilibrés (dont des écarts/anomalies) pour s’exercer ; Cas 2 présente une autre variation/situation de test (ex. tous contrôles satisfaisants ou cas alternatif)',
          'Cas 1 est uniquement en anglais et Cas 2 en français',
          'Cas 1 génère une cartographie et Cas 2 génère un bilan comptable',
          'Cas 2 désactive définitivement le bouton Copier',
        ],
        correctIndex: 0,
        explanation:
          'Les modes Demo ([Demo] = Activate) remplissent les tableaux avec des cas pratiques réalistes (conformes et/ou avec anomalies selon le cas) afin d’apprendre à lire Écart, Assertion, Pointages et Conclusion avant de travailler sur des données réelles.',
        reference: 'Cours 02 · FAQ Q35',
      },
      {
        id: 'qcm-2-5',
        numero: 5,
        question:
          'Quand vous sélectionnez le mode « Revue » ([Revue] = Activate) sur une feuille de couverture ou une FRAP, que fait le logiciel ?',
        options: [
          'Il efface toutes les données saisies dans les colonnes de gauche',
          'Il vérifie et complète la cohérence entre Écart, Assertion, pointages (+ / -) et Conclusion pour préparer la revue manager',
          'Il crée un nouveau compte utilisateur',
          'Il modifie votre thème graphique en noir et blanc',
        ],
        correctIndex: 1,
        explanation:
          'Le mode Revue assiste le contrôle qualité et la supervision : il contrôle la cohérence logique de chaque ligne et complète les assertions/pointages manquants sur une feuille partiellement remplie.',
        reference: 'Cours 06 · Exercice 2 · FAQ Q36',
      },
    ],
  },
  {
    id: 'qcm-commandes-variables',
    numero: '03',
    shortTitle: 'Commandes & Variables',
    title: 'QCM 03 — Anatomie des Commandes & Variables Clés',
    subtitle: 'Règles de syntaxe, [Modele] vs [Extension], [CTR X] et enchaînement [Etape précédente]',
    targetChapters: 'Cours 03 · Cours 07 Atelier · FAQ Q41–Q55',
    questions: [
      {
        id: 'qcm-3-1',
        numero: 1,
        question:
          'Parmi ces écritures pour demander 3 colonnes de pointage, laquelle respecte la règle de syntaxe officielle ?',
        options: [
          '[CTR3]',
          '[CTR X] = CTR3',
          '[CTR X] = CTR 3 (avec un espace obligatoire entre CTR et 3, ou simplement 3)',
          '{CTR_X : trois}',
        ],
        correctIndex: 2,
        explanation:
          'La règle de syntaxe clé impose de toujours conserver un espace entre « CTR » et le chiffre (écrire « CTR 3 » et non « CTR3 »), ou d’indiquer le chiffre « 3 » selon la commande.',
        reference: 'Informations clés · Cours 03 · FAQ Q41',
      },
      {
        id: 'qcm-3-2',
        numero: 2,
        question:
          'Quelle est la différence entre les variables [Modele] et [Extension] ?',
        options: [
          '[Modele] fixe la structure principale des colonnes du tableau, tandis que [Extension] ajoute des colonnes supplémentaires à la fin du modèle existant',
          '[Modele] sert uniquement pour PDF et [Extension] uniquement pour Excel',
          '[Extension] remplace le nom du processus dans l’en-tête',
          'Elles sont strictement interdites ensemble dans une même commande',
        ],
        correctIndex: 0,
        explanation:
          '[Modele] définit les colonnes de base (visons 4 à 7 colonnes pour rester lisible) ; [Extension] permet d’y annexer des rubriques complémentaires en fin de tableau (ex. document, preuve).',
        reference: 'Cours 03 · FAQ Q47',
      },
      {
        id: 'qcm-3-3',
        numero: 3,
        question:
          'Lorsqu’une commande générée en mode Database contient « ohada/workspace_02 », que devez-vous faire avant de l’envoyer ?',
        options: [
          'La laisser telle quelle car elle est universelle pour tous les clients',
          'La remplacer par vos propres identifiants réels [User_id] et [Database] enregistrés dans votre espace Database',
          'La supprimer uniquement les lundis',
          'La remplacer par votre numéro de téléphone WhatsApp',
        ],
        correctIndex: 1,
        explanation:
          '« ohada/workspace_02 » est uniquement un exemple pédagogique du manuel. En situation réelle, vous devez impérativement le remplacer par votre [User_id] et votre [Database] personnels.',
        reference: 'Informations clés · Cours 06 · FAQ Q40',
      },
      {
        id: 'qcm-3-4',
        numero: 4,
        question:
          'Comment demander une étape qui réutilise directement les résultats générés à l’étape juste avant dans le même fil de discussion ?',
        options: [
          'En fermant la discussion et en ouvrant un nouvel onglet',
          'En renseignant la variable [Etape précédente] (ou [Contexte de base]) pour assurer la continuité des données',
          'En ajoutant [Nb de lignes] = 0',
          'En passant l’affichage en « Normal screen »',
        ],
        correctIndex: 1,
        explanation:
          'Préciser [Etape précédente] (ou [Contexte de base]) permet au moteur de reprendre fidèlement les risques ou constats produits à l’étape antérieure dans le même fil de mission.',
        reference: 'Informations clés · Cours 03 · FAQ Q50',
      },
      {
        id: 'qcm-3-5',
        numero: 5,
        question:
          'Combien de variables faut-il écrire par ligne dans une commande E-audit pour garantir une interprétation sans erreur ?',
        options: [
          'Toutes les variables sur une seule ligne continue sans retour à la ligne',
          'Une seule variable entre crochets par ligne, au format [Variable] = valeur',
          'Minimum 15 variables obligatoires par commande',
          'Uniquement des numéros sans texte',
        ],
        correctIndex: 1,
        explanation:
          'L’anatomie standard d’une commande repose sur une variable par ligne, claire et lisible : [Variable] = valeur.',
        reference: 'Cours 03 · FAQ Q41',
      },
    ],
  },
  {
    id: 'qcm-eaudit-pro-cripp',
    numero: '04',
    shortTitle: 'E-audit pro & CRIPP',
    title: 'QCM 04 — Conduire une Mission E-audit pro & Normes CRIPP',
    subtitle: 'Préparation, Réalisation, Conclusion, règle Écart = 0, FRAP et export Word/PDF',
    targetChapters: 'Cours 04 & 08 · FAQ Q5, Q56–Q83',
    questions: [
      {
        id: 'qcm-4-1',
        numero: 1,
        question:
          'Dans une feuille de couverture E-audit, lorsque la colonne « Écart » est égale à 0 (aucune anomalie), que doivent afficher Assertion, Pointage CTR et Conclusion ?',
        options: [
          'Assertion = Validité, Pointage = -, Conclusion = Non-satisfaisant',
          'Assertion vide, tous les pointages CTR à « + » et Conclusion = « Satisfaisant »',
          'Assertion = Limitation, Pointage = N/A et Conclusion vide',
          'Écart = 0 supprime automatiquement la ligne du tableau',
        ],
        correctIndex: 1,
        explanation:
          'C’est la règle d’or de cohérence d’une feuille de test : quand Écart = 0, aucune assertion n’est en défaut (case Assertion vide), tous les pointages CTR affichent « + » et la Conclusion indique « Satisfaisant ».',
        reference: 'Informations clés · Cours 04 & 07 · FAQ Q69',
      },
      {
        id: 'qcm-4-2',
        numero: 2,
        question:
          'Quelle norme du CRIPP est associée à la FRAP (Feuille de Révélation et d’Analyse de Problème) et au Programme de travail dans E-audit pro ?',
        options: [
          'Norme 13.6 pour le Programme de travail et Norme 14.3 pour la FRAP',
          'Norme 99.1 pour les deux',
          'Norme 15.2 pour le Programme de travail et Norme 13.2 pour la FRAP',
          'Aucune norme CRIPP n’est affichée dans les en-têtes',
        ],
        correctIndex: 0,
        explanation:
          'Chaque livrable porte sa référence CRIPP dans le tableau d’en-tête : notamment Norme 13.6 (Programme de travail), Norme 14.6 (Feuille de couverture), Norme 14.3 (FRAP), Norme 14.2 (Synthèse des FRAP), Norme 14.5 (Rapport provisoire), Norme 15.1 (Rapport final) et Norme 15.2 (Suivi des recommandations).',
        reference: 'Cours 04 & 08 · FAQ Q5',
      },
      {
        id: 'qcm-4-3',
        numero: 3,
        question:
          'Quelle formule correspond à la nature de test « Mouvement » (ex. stock initial + entrées - sorties vs stock final) ?',
        options: [
          'C = A × B puis Écart = C - D',
          'D = A + B - C puis Écart = D - E',
          'C = A - B puis Écart = C',
          'C = A + B uniquement sans colonne Écart',
        ],
        correctIndex: 1,
        explanation:
          'Le schéma Mouvement comporte 5 colonnes chiffrées avant l’Écart : il calcule le théorique D = (A + B - C), puis compare au réel E via Écart = D - E.',
        reference: 'Cours 03 & 05 · FAQ Q71',
      },
      {
        id: 'qcm-4-4',
        numero: 4,
        question:
          'Quels deux paramètres essentiels alimentez-vous dans une commande /Frap pour obtenir une analyse fidèle à votre constat terrain ?',
        options: [
          '[Anomalie] et [Constat] (accompagnés de [Processus] et [Assertion])',
          '[Matrice de criticite] et [Lead_balance]',
          '[Router] = Wide screen et [Demo] = Off',
          '[User_id] = 100 et [CTR X] = 0',
        ],
        correctIndex: 0,
        explanation:
          'La commande /Frap s’appuie notamment sur [Processus], [Assertion], [Anomalie] et [Constat] (faits chiffrés et période exacte) afin que le logiciel rédige les rubriques Problème, Constat, Cause, Conséquence et Recommandation.',
        reference: 'Cours 04 & 07 · FAQ Q77',
      },
      {
        id: 'qcm-4-5',
        numero: 5,
        question:
          'Quelle est la bonne pratique d’exportation entre Word (.docx) et PDF (.pdf) pour finaliser un rapport d’audit ?',
        options: [
          'Exporter uniquement en PDF dès le premier brouillon pour empêcher toute relecture',
          'Exporter en Word pour relire, ajuster et recueillir les commentaires des audités, puis figer la version officielle datée en PDF pour diffusion et archivage',
          'Ne jamais exporter et recopier les tableaux à la main',
          'Exporter uniquement en format TXT',
        ],
        correctIndex: 1,
        explanation:
          'Word sert au travail collaboratif, à la relecture avec les preuves et aux commentaires sur le rapport provisoire ; le PDF figé et daté sert à la diffusion officielle (DG / Comité d’Audit) et à l’archivage probant.',
        reference: 'Cours 06 (Partie 9.2) · Informations clés · FAQ Q100',
      },
    ],
  },
  {
    id: 'qcm-erevision-autres',
    numero: '05',
    shortTitle: 'E-révision & Outils',
    title: 'QCM 05 — E-révision Comptable & Autres Logiciels de la Suite',
    subtitle: 'Codification AA/BB/CC/DD, Design vs Implémentation, E-cartographie, E-audit plan & E-CIA exam',
    targetChapters: 'Cours 05 & 06 · FAQ Q84–Q100',
    questions: [
      {
        id: 'qcm-5-1',
        numero: 1,
        question:
          'Dans la codification des tests normalisés d’E-révision, à quels cycles correspondent respectivement les préfixes AA, BB, CC et DD ?',
        options: [
          'AA : Immobilisations, BB : Stocks, CC : Trésorerie, DD : Ventes',
          'AA : Trésorerie, BB : Ventes, CC : Stocks, DD : Immobilisations',
          'AA : Paie, BB : Impôts, CC : Capital, DD : Emprunts',
          'Tous les codes sont attribués aléatoirement à chaque ouverture',
        ],
        correctIndex: 1,
        explanation:
          'E-révision utilise une codification structurée par cycle : AA pour Trésorerie (ex. AA200 Caisse), BB pour Ventes (ex. BB145 Cut-off ventes), CC pour Stocks (ex. CC145 CUMP) et DD pour Immobilisations (ex. DD040 Mouvements).',
        reference: 'Cours 05 · FAQ Q90 & Q91',
      },
      {
        id: 'qcm-5-2',
        numero: 2,
        question:
          'Comment évoluent les assertions testées dans la Matrice de contrôle des comptes d’E-révision selon le niveau de risque R ?',
        options: [
          'Plus le risque R (1, 2 ou 3) est élevé, plus le nombre d’assertions comptables vérifiées augmente',
          'Le niveau de risque 3 supprime toutes les assertions',
          'Les assertions sont identiques quel que soit le niveau R',
          'Le niveau R ne sert qu’à changer la couleur du logo',
        ],
        correctIndex: 0,
        explanation:
          'Au niveau Risque 1, le test cible principalement la Validité ; aux niveaux Risque 2 et 3, la matrice étend progressivement les tests aux assertions complémentaires (Exhaustivité, Comptabilisation, Séparation des exercices, Évaluation).',
        reference: 'Cours 05 · FAQ Q88',
      },
      {
        id: 'qcm-5-3',
        numero: 3,
        question:
          'Dans E-révision Planification, pourquoi vérifie-t-on le « Design » avant « l’Implémentation » ?',
        options: [
          'Le Design contrôle la charte graphique des factures ; l’Implémentation installe le logiciel sur Windows',
          'Le Design évalue si la procédure théorique est bien conçue pour maîtriser le risque ; l’Implémentation vérifie ensuite qu’elle est réellement appliquée sur le terrain',
          'Il n’existe aucune différence entre Design et Implémentation',
          'L’Implémentation se fait toujours avant la Lettre de mission',
        ],
        correctIndex: 1,
        explanation:
          'En audit financier et contrôle interne, on évalue d’abord la conception théorique du contrôle (Design) : si une procédure est mal conçue dès le départ, il est inutile d’en tester l’application répétée.',
        reference: 'Cours 05 & 07 · FAQ Q85 & Q86',
      },
      {
        id: 'qcm-5-4',
        numero: 4,
        question:
          'Quelle est la fonction spécifique de « E-audit plan » (E-audit manager) ?',
        options: [
          'Importer une cartographie Excel pour coter, hiérarchiser les risques et générer le plan annuel d’audit conforme aux normes 2010 / 9.4 en 1 minute',
          'Calculer les amortissements fiscaux d’un véhicule de tourisme',
          'Générer uniquement des quiz CIA en anglais',
          'Remplacer le manuel de procédures RH',
        ],
        correctIndex: 0,
        explanation:
          'E-audit plan automatise l’élaboration du plan annuel d’audit par les risques (Normes 2010 / 9.4 CRIPP) à partir de l’import de votre cartographie Excel, en 1 minute au lieu de 1 à 2 mois.',
        reference: 'Cours 01 & 06 · FAQ Q2 & Q95',
      },
      {
        id: 'qcm-5-5',
        numero: 5,
        question:
          'Quelle différence distingue E-contrôle (E-surveillance permanente) de E-audit pro ?',
        options: [
          'E-contrôle couvre la surveillance permanente de niveaux 1 et 2 (1 200 contrôles), tandis que E-audit pro couvre les missions d’audit interne (3e ligne, 1 000 contrôles)',
          'E-contrôle est réservé exclusivement aux banques centrales',
          'E-audit pro ne gère pas la phase de réalisation',
          'Les deux logiciels ont exactement le même nombre de contrôles et aucune distinction de ligne de maîtrise',
        ],
        correctIndex: 0,
        explanation:
          'E-contrôle outille les opérationnels et contrôleurs permanents (niveaux 1 et 2, 1 200 contrôles), tandis que E-audit pro outille la 3e ligne (audit interne) de bout en bout en 3 phases et 15 étapes.',
        reference: 'Cours 01 & 06 · FAQ Q7 & Q96',
      },
    ],
  },
];

export const TOTAL_QCM_QUESTIONS = QCM_MODULES.reduce(
  (sum, mod) => sum + mod.questions.length,
  0
);
