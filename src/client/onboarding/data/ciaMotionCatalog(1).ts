import { CIA_COURSE_MODELISATIONS } from './examenCiaModelisations';

export type CiaVectorIconKey =
  | 'gouvernance'
  | 'strategie'
  | 'risque'
  | 'controle'
  | 'programme'
  | 'preuves'
  | 'balance'
  | 'norme';

export interface CiaMotionNode {
  label: string;
  sub: string;
  iconKey: CiaVectorIconKey;
}

export interface CiaSlideMotionSpec {
  itemCode: string;
  slideOrder: number;
  groupId: string;
  title: string;
  subtitle: string;
  threeTitle: string;
  threeNote: string;
  paperTitle: string;
  paperNote: string;
  accentHex: string;
  secondaryHex: string;
  stageBgHex: string;
  lightStage?: boolean;
  nodes: CiaMotionNode[];
  svgMarkup: string;
  svgCaption: string;
}

const SVG_ICON_OPEN =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#E0485A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">';
const SVG_ICON_CLOSE = '</svg>';

export const CIA_VECTOR_ICONS: Record<CiaVectorIconKey, string> = {
  gouvernance:
    SVG_ICON_OPEN +
    '<path d="M3 8l9-5 9 5H3z" fill="#FDECEF"/><path d="M5 10v8M12 10v8M19 10v8M3 20h18M4 10h16"/>' +
    SVG_ICON_CLOSE,
  strategie:
    SVG_ICON_OPEN +
    '<circle cx="12" cy="12" r="9" fill="#FDECEF"/><polygon points="15.8 8.2 13.8 13.8 8.2 15.8 10.2 10.2 15.8 8.2" fill="#E0485A"/>' +
    SVG_ICON_CLOSE,
  risque:
    SVG_ICON_OPEN +
    '<path d="M12 3.5L2.8 19.5a1 1 0 0 0 .87 1.5h16.66a1 1 0 0 0 .87-1.5L12 3.5z" fill="#FDECEF"/><path d="M12 9.5v4.5"/><circle cx="12" cy="17" r="0.9" fill="#E0485A" stroke="none"/>' +
    SVG_ICON_CLOSE,
  controle:
    SVG_ICON_OPEN +
    '<path d="M12 2.5L4.5 5.8v5.5c0 4.9 3.2 9.2 7.5 10.5 4.3-1.3 7.5-5.6 7.5-10.5V5.8L12 2.5z" fill="#FDECEF"/><path d="M9 12.2l2.1 2.1 4.2-4.3"/>' +
    SVG_ICON_CLOSE,
  programme:
    SVG_ICON_OPEN +
    '<rect x="4" y="4" width="16" height="17" rx="2.5" fill="#FDECEF"/><path d="M8 2.5h8M7.5 9.5l1.5 1.5 2.5-2.5M13 10h4M7.5 14.5l1.5 1.5 2.5-2.5M13 15h4"/>' +
    SVG_ICON_CLOSE,
  preuves:
    SVG_ICON_OPEN +
    '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"/><path d="M8 8h5M8 12h3"/><circle cx="15.5" cy="15.5" r="3.8" fill="#FDECEF"/><path d="M18.3 18.3L21 21"/>' +
    SVG_ICON_CLOSE,
  balance:
    SVG_ICON_OPEN +
    '<path d="M12 3v18M5 7h14"/><path d="M5 7l-2.5 6h5L5 7z" fill="#FDECEF"/><path d="M19 7l-2.5 6h5L19 7z" fill="#FDECEF"/><path d="M8 21h8"/>' +
    SVG_ICON_CLOSE,
  norme:
    SVG_ICON_OPEN +
    '<rect x="5" y="3" width="14" height="18" rx="2" fill="#FDECEF"/><path d="M8 8h8M8 12h8M8 16h5"/>' +
    SVG_ICON_CLOSE,
};

type RawSlideSeed = Omit<CiaSlideMotionSpec, 'svgMarkup' | 'svgCaption'>;

const RAW_25_SLIDE_SEEDS: RawSlideSeed[] = [
  {
    itemCode: 'A1.1',
    slideOrder: 1,
    groupId: 'A1',
    title: 'Définition du Modèle des Trois Lignes',
    subtitle: 'Slide 01 · Cadre IIA 2020 · Gouvernance, risques et assurance',
    threeTitle: 'Arche & Trois Tours Architecturales',
    threeNote: 'Trois colonnes de hauteurs progressives reliées par une arche parabolique de gouvernance.',
    paperTitle: 'Plan architectural des 3 colonnes & arche',
    paperNote: 'Élévation vectorielle des trois lignes reliées par le pont de gouvernance IIA 2020.',
    accentHex: '#EC4899',
    secondaryHex: '#38BDF8',
    stageBgHex: '#12060a',
    nodes: [
      { label: 'Gouvernance', sub: 'Supervision & cap', iconKey: 'gouvernance' },
      { label: '1re Ligne', sub: 'Opérations & risques', iconKey: 'controle' },
      { label: '2e Ligne', sub: 'Expertise & suivi', iconKey: 'risque' },
      { label: '3e Ligne', sub: 'Assurance indépendante', iconKey: 'preuves' },
    ],
  },
  {
    itemCode: 'A1.2',
    slideOrder: 2,
    groupId: 'A1',
    title: 'Évolution Historique : 2013 → 2020',
    subtitle: 'Slide 02 · Passage de la défense pure à la création de valeur',
    threeTitle: 'Sablier Temporel & Ruban de Valeur 3D',
    threeNote: 'Forteresse rigide 2013 face à un ruban hélicoïdal dynamique symbolisant l’agilité 2020.',
    paperTitle: 'Métamorphose Morphing : Défense → Valeur',
    paperNote: 'Transformation vectorielle par interpolation réelle entre polygone rigide et anneau fluide.',
    accentHex: '#F97316',
    secondaryHex: '#38BDF8',
    stageBgHex: '#0b1220',
    nodes: [
      { label: '2013 · Défense', sub: 'Cloisonnement défensif', iconKey: 'controle' },
      { label: 'Mutation', sub: 'Ouverture & dialogue', iconKey: 'programme' },
      { label: '2020 · Valeur', sub: 'Alignement stratégique', iconKey: 'strategie' },
    ],
  },
  {
    itemCode: 'A1.3',
    slideOrder: 3,
    groupId: 'A1',
    title: 'Objectif Central : Valeur & Maîtrise',
    subtitle: 'Slide 03 · Atteindre les objectifs et créer de la valeur durablement',
    threeTitle: 'Cible Gyroscopique & Diamant Central',
    threeNote: 'Anneaux concentriques contra-rotatifs pointant vers le cristal d’objectifs stratégiques.',
    paperTitle: 'Cible concentrique & trajectoire de valeur',
    paperNote: 'Ondes radar et courbe de création de valeur convergeant au centre de la cible.',
    accentHex: '#10B981',
    secondaryHex: '#FDE047',
    stageBgHex: '#051614',
    nodes: [
      { label: 'Objectifs', sub: 'Cap stratégique clair', iconKey: 'strategie' },
      { label: 'Risques', sub: 'Responsabilités nettes', iconKey: 'risque' },
      { label: 'Valeur', sub: 'Création & protection', iconKey: 'balance' },
    ],
  },
  {
    itemCode: 'A1.4',
    slideOrder: 4,
    groupId: 'A1',
    title: 'Portée Pratique & Adaptation Contextuelle',
    subtitle: 'Slide 04 · Taille, secteur réglementé et maturité des risques',
    threeTitle: 'Matrice Modulaire 3×3 Respirante',
    threeNote: 'Blocs 3D articulés en vague démontrant l’adaptabilité du Modèle (PME ↔ Grand Groupe).',
    paperTitle: 'Grille vectorielle adaptative (2×2 ↔ 4×4)',
    paperNote: 'Reconfiguration dynamique de la trame selon la taille et la complexité de l’entité.',
    accentHex: '#06B6D4',
    secondaryHex: '#EC4899',
    stageBgHex: '#08131d',
    nodes: [
      { label: 'Taille', sub: 'PME ou grand groupe', iconKey: 'gouvernance' },
      { label: 'Secteur', sub: 'Réglementé ou libre', iconKey: 'norme' },
      { label: 'Complexité', sub: 'Profil de risques', iconKey: 'risque' },
      { label: 'Maturité', sub: 'Séparation modulable', iconKey: 'programme' },
    ],
  },
  {
    itemCode: 'A1.5',
    slideOrder: 5,
    groupId: 'A1',
    title: 'Lien avec les Normes mondiales IIA 2025',
    subtitle: 'Slide 05 · 5 Domaines · 15 Principes · Entrée en vigueur 2025',
    threeTitle: 'Codex Ouvert & 5 Anneaux des Domaines',
    threeNote: 'Livre 3D ouvert des Normes 2025 surmonté des 5 anneaux entrelacés des Domaines IIA.',
    paperTitle: 'Rosace des 5 Domaines des Normes 2025',
    paperNote: 'Cinq pétales géométriques tracés au trait mettant en lumière Domaines II, III et IV.',
    accentHex: '#8B5CF6',
    secondaryHex: '#38BDF8',
    stageBgHex: '#100c1e',
    nodes: [
      { label: 'Modèle 2020', sub: 'Cadre de gouvernance', iconKey: 'gouvernance' },
      { label: '5 Domaines', sub: 'Normes IIA 2025', iconKey: 'norme' },
      { label: '15 Principes', sub: 'Exigences obligatoires', iconKey: 'balance' },
    ],
  },
  {
    itemCode: 'A2.1',
    slideOrder: 6,
    groupId: 'A2',
    title: 'Principes 1 à 3 : Gouvernance & Direction',
    subtitle: 'Slide 06 · P1 Gouvernance · P2 Rôle du Conseil · P3 Lignes 1 et 2',
    threeTitle: 'Tétraèdre Équilibré des Principes 1 à 3',
    threeNote: 'Trois prismes lumineux reliés par des tubes de tension autour du noyau organisationnel.',
    paperTitle: 'Triangle équilatéral & médianes P1–P3',
    paperNote: 'Construction géométrique des trois sommets et convergence au centre de gravité.',
    accentHex: '#EC4899',
    secondaryHex: '#A78BFA',
    stageBgHex: '#170a18',
    nodes: [
      { label: 'Principe 1', sub: 'Structures & processus', iconKey: 'gouvernance' },
      { label: 'Principe 2', sub: 'Rôle de l’organe', iconKey: 'strategie' },
      { label: 'Principe 3', sub: '1re & 2e lignes', iconKey: 'controle' },
    ],
  },
  {
    itemCode: 'A2.2',
    slideOrder: 7,
    groupId: 'A2',
    title: 'Principes 4 à 6 : Audit & Création de Valeur',
    subtitle: 'Slide 07 · P4 Audit interne · P5 Indépendance · P6 Création de valeur',
    threeTitle: 'Escalier Hélicoïdal P4 → P5 → P6',
    threeNote: 'Trois marches de verre en ascension hélicoïdale menant au phare de création de valeur.',
    paperTitle: 'Ascension en 3 marches P4 → P5 → P6',
    paperNote: 'Progression vectorielle par paliers jusqu’à l’éclatement lumineux du Principe 6.',
    accentHex: '#38BDF8',
    secondaryHex: '#22C55E',
    stageBgHex: '#081523',
    nodes: [
      { label: 'Principe 4', sub: 'Assurance & conseil', iconKey: 'preuves' },
      { label: 'Principe 5', sub: 'Indépendance 3e ligne', iconKey: 'balance' },
      { label: 'Principe 6', sub: 'Création de valeur', iconKey: 'strategie' },
    ],
  },
  {
    itemCode: 'A2.3',
    slideOrder: 8,
    groupId: 'A2',
    title: 'Principe 1 en Détail : 3 Piliers de Gouvernance',
    subtitle: 'Slide 08 · Redevabilité · Direction · Assurance indépendante',
    threeTitle: 'Temple Classique à 3 Colonnes',
    threeNote: 'Socle en pierre sombre, trois colonnes cannelées et fronton biseauté du Principe 1.',
    paperTitle: 'Élévation vectorielle du Temple P1',
    paperNote: 'Tracé séquentiel des fondations, des trois colonnes et du fronton triangulaire.',
    accentHex: '#E0485A',
    secondaryHex: '#FBBF24',
    stageBgHex: '#180c0e',
    nodes: [
      { label: 'Redevabilité', sub: 'Parties prenantes', iconKey: 'gouvernance' },
      { label: 'Direction', sub: 'Gestion des risques', iconKey: 'programme' },
      { label: 'Assurance', sub: 'Audit indépendant', iconKey: 'preuves' },
    ],
  },
  {
    itemCode: 'A2.4',
    slideOrder: 9,
    groupId: 'A2',
    title: 'Principe 6 : Création et Protection de Valeur',
    subtitle: 'Slide 09 · Alignement, communication et fiabilité de l’information',
    threeTitle: 'Prisme Optique & Faisceaux Convergents',
    threeNote: 'Cristal central recevant trois faisceaux lumineux convergents de création de valeur.',
    paperTitle: 'Réfraction optique vers la Valeur (P6)',
    paperNote: 'Trois rayons distincts traversent le prisme vectoriel et fusionnent en rayon blanc.',
    accentHex: '#22C55E',
    secondaryHex: '#38BDF8',
    stageBgHex: '#071713',
    nodes: [
      { label: 'Alignement', sub: 'Priorités prenantes', iconKey: 'strategie' },
      { label: 'Communication', sub: 'Échanges réguliers', iconKey: 'programme' },
      { label: 'Fiabilité', sub: 'Décisions fondées', iconKey: 'preuves' },
      { label: 'Valeur', sub: 'Création & protection', iconKey: 'balance' },
    ],
  },
  {
    itemCode: 'A2.5',
    slideOrder: 10,
    groupId: 'A2',
    title: 'Mémorisation des 6 Principes en 3 Temps',
    subtitle: 'Slide 10 · Astuce d’examen : Fondements → Exécution → Finalité',
    threeTitle: 'Mécanisme d’Horlogerie : 3 Engrenages 3D',
    threeNote: 'Trois roues dentées extrudées s’engrenant en rythme 1-2-3 pour retenir les 6 principes.',
    paperTitle: 'Engrenages vectoriels synchronisés',
    paperNote: 'Trois roues crantées Paper.js tournant en engrenage continu : Temps 1, Temps 2, Temps 3.',
    accentHex: '#7C5CFF',
    secondaryHex: '#F472B6',
    stageBgHex: '#0e0c1d',
    nodes: [
      { label: 'Temps 1 · P1-P2', sub: 'Fondements Conseil', iconKey: 'gouvernance' },
      { label: 'Temps 2 · P3-P5', sub: 'Rôles des 3 Lignes', iconKey: 'controle' },
      { label: 'Temps 3 · P6', sub: 'Finalité : Valeur', iconKey: 'strategie' },
    ],
  },
  {
    itemCode: 'A3.1',
    slideOrder: 11,
    groupId: 'A3',
    title: 'Responsabilité Suprême de l’Organe de Gouvernance',
    subtitle: 'Slide 11 · Redevabilité ultime devant les parties prenantes',
    threeTitle: 'Couronne Souveraine & Satellites',
    threeNote: 'Couronne métallique tournée (LatheGeometry) flottant au-dessus des parties prenantes.',
    paperTitle: 'Couronne royale & rayons de légitimité',
    paperNote: 'Tracé doré de la couronne et déploiement des vecteurs vers les parties prenantes.',
    accentHex: '#F59E0B',
    secondaryHex: '#EC4899',
    stageBgHex: '#161108',
    nodes: [
      { label: 'Parties prenantes', sub: 'Source de légitimité', iconKey: 'balance' },
      { label: 'Conseil', sub: 'Redevabilité ultime', iconKey: 'gouvernance' },
      { label: 'Comité d’audit', sub: 'Appétence & stratégie', iconKey: 'strategie' },
    ],
  },
  {
    itemCode: 'A3.2',
    slideOrder: 12,
    groupId: 'A3',
    title: 'Chaîne de Redevabilité : Délégation & Comptes Rendus',
    subtitle: 'Slide 12 · Flux descendants et remontée indépendante',
    threeTitle: 'Double Hélice Bidirectionnelle 3D',
    threeNote: 'Deux conduits hélicoïdaux transportant délégations descendantes et reporting ascendant.',
    paperTitle: 'Boucle infinie (Lemniscate) de Redevabilité',
    paperNote: 'Deux flux lumineux croisés en huit : délégation descendante et comptes rendus montants.',
    accentHex: '#38BDF8',
    secondaryHex: '#EC4899',
    stageBgHex: '#08131f',
    nodes: [
      { label: 'Délégation', sub: 'Conseil → Direction', iconKey: 'gouvernance' },
      { label: 'Exécution', sub: '1re & 2e lignes', iconKey: 'controle' },
      { label: 'Reporting', sub: 'Remontée résultats', iconKey: 'programme' },
      { label: 'Assurance', sub: 'Audit → Conseil', iconKey: 'preuves' },
    ],
  },
  {
    itemCode: 'A3.3',
    slideOrder: 13,
    groupId: 'A3',
    title: 'Trois Mots-Clés : Intégrité, Leadership, Transparence',
    subtitle: 'Slide 13 · Culture éthique et exemplarité au sommet',
    threeTitle: 'Balance d’Équité & Phare de Transparence',
    threeNote: 'Fléau de balance animé et prisme-phare rotatif éclairant la culture éthique du Conseil.',
    paperTitle: 'Balance d’intégrité & faisceau de phare',
    paperNote: 'Balance s’équilibrant progressivement sous le faisceau balayant la transparence.',
    accentHex: '#E0485A',
    secondaryHex: '#FDE047',
    stageBgHex: '#15080d',
    nodes: [
      { label: 'Intégrité', sub: 'Culture éthique', iconKey: 'balance' },
      { label: 'Leadership', sub: 'Impulsion stratégique', iconKey: 'gouvernance' },
      { label: 'Transparence', sub: 'Clarté des comptes', iconKey: 'norme' },
    ],
  },
  {
    itemCode: 'A3.4',
    slideOrder: 14,
    groupId: 'A3',
    title: 'Relation avec l’Audit : Principe 8 & Norme 8.1',
    subtitle: 'Slide 14 · Supervision directe, charte, budget et accès sans entrave',
    threeTitle: 'Pont Suspendu Direct Conseil ↔ Audit',
    threeNote: 'Passerelle haubanée reliant directement le Conseil à la 3e ligne au-dessus de la DG.',
    paperTitle: 'Pont haubané Norme 8.1 sans intermédiaire',
    paperNote: 'Câbles et pylônes reliant directement Conseil et Audit au-dessus du bloc Direction.',
    accentHex: '#7C5CFF',
    secondaryHex: '#38BDF8',
    stageBgHex: '#0d0c1c',
    nodes: [
      { label: 'Norme 8.1', sub: 'Lien direct Conseil', iconKey: 'norme' },
      { label: 'Charte & Plan', sub: 'Approbation Conseil', iconKey: 'programme' },
      { label: 'Ressources', sub: 'Budget & nomination RAI', iconKey: 'gouvernance' },
    ],
  },
  {
    itemCode: 'A3.5',
    slideOrder: 15,
    groupId: 'A3',
    title: 'Piège CIA : Gouvernance vs Direction Générale',
    subtitle: 'Slide 15 · Superviser (au-dessus des lignes) vs Gérer au quotidien',
    threeTitle: 'Deux Plans Orbitaux Séparés (Z-Split)',
    threeNote: 'Sphère de Gouvernance en altitude isolée par une barrière laser du plateau de Direction.',
    paperTitle: 'Frontière laser : Superviser ≠ Gérer',
    paperNote: 'Séparation horizontale nette entre la couronne de supervision et les rouages de gestion.',
    accentHex: '#F59E0B',
    secondaryHex: '#EC4899',
    stageBgHex: '#161113',
    nodes: [
      { label: 'Gouvernance', sub: 'Supervise & oriente', iconKey: 'gouvernance' },
      { label: 'Frontière nette', sub: 'Non-immixtion', iconKey: 'balance' },
      { label: 'Direction DG', sub: 'Gère & exécute', iconKey: 'programme' },
    ],
  },
  {
    itemCode: 'A4.1',
    slideOrder: 16,
    groupId: 'A4',
    title: 'Définition de la Première Ligne (Opérations)',
    subtitle: 'Slide 16 · Produits/services clients et gestion quotidienne des risques',
    threeTitle: 'Poste Opérationnel Laptop 3D Studio',
    threeNote: 'PC portable 3D articulé s’ouvrant sur un studio clair avec flux produits/clients.',
    paperTitle: 'Chaîne de valeur client en flux continu',
    paperNote: 'Ligne opérationnelle vectorielle acheminant services et contrôles jusqu’au client.',
    accentHex: '#E0485A',
    secondaryHex: '#0284C7',
    stageBgHex: '#f1f5f9',
    lightStage: true,
    nodes: [
      { label: 'Managers', sub: 'Propriétaires processus', iconKey: 'programme' },
      { label: 'Clients', sub: 'Produits & services', iconKey: 'strategie' },
      { label: 'Risques jour', sub: 'Maîtrise directe', iconKey: 'controle' },
    ],
  },
  {
    itemCode: 'A4.2',
    slideOrder: 17,
    groupId: 'A4',
    title: 'Responsabilités Concrètes de la 1re Ligne',
    subtitle: 'Slide 17 · 4 volets : Dialogue · Risques · Contrôles · Conformité',
    threeTitle: 'Boussole 3D à 4 Points Cardinaux',
    threeNote: 'Aiguille aimantée balayant séquentiellement Dialogue, Risques, Contrôles et Conformité.',
    paperTitle: 'Cadran boussole des 4 responsabilités',
    paperNote: 'Aiguille rotative pointant chaque quadrant pour déclencher ses icônes et libellés.',
    accentHex: '#E0485A',
    secondaryHex: '#38BDF8',
    stageBgHex: '#10141f',
    nodes: [
      { label: '1. Dialogue', sub: 'Alerter le Conseil', iconKey: 'gouvernance' },
      { label: '2. Risques', sub: 'Gérer au quotidien', iconKey: 'risque' },
      { label: '3. Contrôles', sub: 'Maintenir le dispositif', iconKey: 'controle' },
      { label: '4. Conformité', sub: 'Respect lois & éthique', iconKey: 'norme' },
    ],
  },
  {
    itemCode: 'A4.3',
    slideOrder: 18,
    groupId: 'A4',
    title: 'Exemples Concrets de 1re Ligne par Secteur',
    subtitle: 'Slide 18 · Banque, Industrie, Santé, Public & Achats',
    threeTitle: 'Galerie Rotative de 4 Cartes Sectorielles',
    threeNote: 'Quatre totems sectoriels en arc 3D : Banque, Industrie, Santé et Achats.',
    paperTitle: 'Ruche hexagonale des 4 secteurs terrain',
    paperNote: 'Quatre alvéoles hexagonales s’illuminant au passage du signal sectoriel.',
    accentHex: '#0EA5E9',
    secondaryHex: '#22C55E',
    stageBgHex: '#091420',
    nodes: [
      { label: 'Banque', sub: 'Chargé crédit / agence', iconKey: 'balance' },
      { label: 'Industrie', sub: 'Chef de production', iconKey: 'programme' },
      { label: 'Santé', sub: 'Chef de service soins', iconKey: 'controle' },
      { label: 'Achats', sub: 'Réception & validation', iconKey: 'preuves' },
    ],
  },
  {
    itemCode: 'A4.4',
    slideOrder: 19,
    groupId: 'A4',
    title: 'Contrôles Intégrés : Préventifs, Détectifs, Correctifs',
    subtitle: 'Slide 19 · Séparation des tâches, seuils, double signature et rapprochements',
    threeTitle: 'Tunnel à 3 Portes de Filtrage 3D',
    threeNote: 'Trois portiques hexagonaux alignés filtrant les flux : Préventif → Détectif → Correctif.',
    paperTitle: 'Atténuation de l’onde à travers 3 barrières',
    paperNote: 'Chaque barrière verticale réduit l’amplitude des anomalies vers la zone verte.',
    accentHex: '#22C55E',
    secondaryHex: '#EC4899',
    stageBgHex: '#061510',
    nodes: [
      { label: 'Préventifs', sub: 'Bloquer avant l’erreur', iconKey: 'controle' },
      { label: 'Détectifs', sub: 'Rapprochements & PV', iconKey: 'preuves' },
      { label: 'Correctifs', sub: 'Corriger les écarts', iconKey: 'programme' },
    ],
  },
  {
    itemCode: 'A4.5',
    slideOrder: 20,
    groupId: 'A4',
    title: 'Piège CIA : Propriété du Contrôle Interne',
    subtitle: 'Slide 20 · La direction (1re ligne) est propriétaire, jamais l’audit interne',
    threeTitle: 'Coffre-Fort Direction & Loupe d’Audit 3D',
    threeNote: 'Coffre blindé piloté par la Direction, inspecté à distance par la loupe d’audit externe.',
    paperTitle: 'Coffre verrouillé 1re ligne & scan d’audit',
    paperNote: 'Cadran tournant côté Direction pendant que la loupe d’audit balaye sans modifier.',
    accentHex: '#EF4444',
    secondaryHex: '#22C55E',
    stageBgHex: '#18090c',
    nodes: [
      { label: 'Direction 1re L.', sub: 'Propriétaire des contrôles', iconKey: 'controle' },
      { label: 'Audit 3e L.', sub: 'Évalue l’efficacité', iconKey: 'preuves' },
      { label: 'Piège évité', sub: 'Zéro auto-révision', iconKey: 'risque' },
    ],
  },
  {
    itemCode: 'A5.1',
    slideOrder: 21,
    groupId: 'A5',
    title: 'Définition de la Deuxième Ligne (Support & Challenge)',
    subtitle: 'Slide 21 · Expertise, soutien, suivi et remise en question constructive',
    threeTitle: 'Contreforts d’Appui & Dôme Radar 3D',
    threeNote: 'Étais architecturaux soutenant la 1re ligne sous un dôme radar de veille permanente.',
    paperTitle: 'Balayage radar & contreforts d’expertise',
    paperNote: 'Faisceau radar circulaire détectant les points d’alerte avec retour d’appui.',
    accentHex: '#EC4899',
    secondaryHex: '#7C5CFF',
    stageBgHex: '#120a1c',
    nodes: [
      { label: 'Expertise', sub: 'Méthodes & outils', iconKey: 'norme' },
      { label: 'Suivi', sub: 'Indicateurs & alertes', iconKey: 'risque' },
      { label: 'Challenge', sub: 'Remise en question', iconKey: 'balance' },
    ],
  },
  {
    itemCode: 'A5.2',
    slideOrder: 22,
    groupId: 'A5',
    title: 'Statut et Limites de la Deuxième Ligne',
    subtitle: 'Slide 22 · Souplesse d’organisation et dépendance hiérarchique à la DG',
    threeTitle: 'Système Binaire : Fusion ↔ Séparation',
    threeNote: 'Deux noyaux 3D s’approchant (PME fusionnée) puis s’écartant (équipe dédiée) sous la DG.',
    paperTitle: 'Mitose vectorielle : Fusion ↔ Séparation',
    paperNote: 'Deux formes organiques fusionnant puis se scindant selon la taille d’organisation.',
    accentHex: '#F59E0B',
    secondaryHex: '#38BDF8',
    stageBgHex: '#141008',
    nodes: [
      { label: 'Séparée', sub: 'Équipes Risques dédiées', iconKey: 'risque' },
      { label: 'Fusionnée', sub: 'Petites organisations', iconKey: 'programme' },
      { label: 'Limite clé', sub: 'Rattachée à la DG', iconKey: 'balance' },
    ],
  },
  {
    itemCode: 'A5.3',
    slideOrder: 23,
    groupId: 'A5',
    title: 'Rôles Typiques de la Deuxième Ligne',
    subtitle: 'Slide 23 · Cadres, politiques, cartographie, appui et surveillance',
    threeTitle: 'Cockpit 3D KRI & Barres Dynamiques',
    threeNote: 'Console 3D inclinée avec histogrammes animés mesurant cadres, seuils KRI et alertes.',
    paperTitle: 'Tableau de bord vectoriel KRI & seuils',
    paperNote: 'Courbe temps réel, jauges en barres et voyants d’alerte pilotés par la 2e ligne.',
    accentHex: '#7C5CFF',
    secondaryHex: '#EC4899',
    stageBgHex: '#0d0e1a',
    nodes: [
      { label: 'Politiques', sub: 'Cadres & méthodes', iconKey: 'norme' },
      { label: 'Cartographie', sub: 'Risques & seuils KRI', iconKey: 'risque' },
      { label: 'Surveillance', sub: 'Alerte & consolidation', iconKey: 'preuves' },
    ],
  },
  {
    itemCode: 'A5.4',
    slideOrder: 24,
    groupId: 'A5',
    title: 'Objectivité Relative de la Deuxième Ligne',
    subtitle: 'Slide 24 · Distance utile aux opérations mais pas d’indépendance complète',
    threeTitle: 'Curseur Gradué sur Rail d’Indépendance 3D',
    threeNote: 'Prisme coulissant le long d’un rail calibré entre 1re ligne, 2e ligne et 3e ligne.',
    paperTitle: 'Jauge tachymètre d’objectivité (0 → 100 %)',
    paperNote: 'Aiguille balayant l’arc gradué jusqu’au palier relatif de la 2e ligne (sous le seuil DG).',
    accentHex: '#38BDF8',
    secondaryHex: '#F59E0B',
    stageBgHex: '#09141d',
    nodes: [
      { label: '1re Ligne', sub: 'Impliquée dans l’action', iconKey: 'controle' },
      { label: '2e Ligne', sub: 'Objectivité relative', iconKey: 'balance' },
      { label: '3e Ligne', sub: 'Indépendance statutaire', iconKey: 'preuves' },
    ],
  },
  {
    itemCode: 'A5.5',
    slideOrder: 25,
    groupId: 'A5',
    title: 'Exemples Concrets de 2e Ligne par Secteur',
    subtitle: 'Slide 25 · Conformité LCB-FT, CRO/Risques, RSSI, Qualité HSE & DPO',
    threeTitle: 'Constellation 3D des 4 Pôles Spécialisés',
    threeNote: 'Quatre dômes fonctionnels reliés par fibres optiques courbes au noyau de pilotage.',
    paperTitle: 'Réseau étoilé des 4 fonctions de 2e ligne',
    paperNote: 'Impulsions vectorielles rayonnant vers Conformité, CRO, RSSI et Qualité/DPO.',
    accentHex: '#EC4899',
    secondaryHex: '#22C55E',
    stageBgHex: '#110814',
    nodes: [
      { label: 'Conformité', sub: 'LCB-FT & éthique', iconKey: 'norme' },
      { label: 'Risk Mgmt', sub: 'CRO & cartographie', iconKey: 'risque' },
      { label: 'RSSI / SSI', sub: 'Cybersécurité', iconKey: 'controle' },
      { label: 'Qualité / DPO', sub: 'HSE & RGPD', iconKey: 'preuves' },
    ],
  },
];

const MODEL_BY_ITEM_CODE = new Map(
  CIA_COURSE_MODELISATIONS.map((m) => [m.itemCode, m])
);

export const CIA_FIRST_25_MOTION_SPECS: CiaSlideMotionSpec[] = RAW_25_SLIDE_SEEDS.map((seed) => {
  const matched = MODEL_BY_ITEM_CODE.get(seed.itemCode);
  return {
    ...seed,
    svgMarkup: matched?.svgMarkup ?? CIA_VECTOR_ICONS.gouvernance,
    svgCaption: matched?.caption ?? seed.subtitle,
  };
});

const MOTION_SPEC_BY_CODE = new Map(
  CIA_FIRST_25_MOTION_SPECS.map((spec) => [spec.itemCode, spec])
);

export function getCiaSlideMotionSpec(itemCode: string): CiaSlideMotionSpec | undefined {
  return MOTION_SPEC_BY_CODE.get(itemCode);
}

export const CIA_FIRST_25_SLIDE_CODES = CIA_FIRST_25_MOTION_SPECS.map((s) => s.itemCode);
