import collecteDocumentaireRaw from './missionSteps/collecte_documentaire_caisse.json';
import questionnairePriseRaw from './missionSteps/questionnaire_prise_connaissance_caisse.json';
import cartographieProcessusRaw from './missionSteps/cartographie_processus_caisse.json';
import cartographieRisquesRaw from './missionSteps/cartographie_risques_caisse.json';
import referentielControleRaw from './missionSteps/referentiel_controle_interne_caisse.json';
import rapportOrientationRaw from './missionSteps/rapport_orientation_caisse.json';
import programmeTravailRaw from './missionSteps/programme_travail_caisse.json';
import feuilleCouvertureRaw from './missionSteps/feuille_couverture_caisse.json';
import frapCaisseRaw from './missionSteps/frap_caisse.json';
import syntheseFrapRaw from './missionSteps/synthese_frap_caisse.json';
import rapportProvisoireRaw from './missionSteps/rapport_provisoire_caisse.json';
import reunionClotureRaw from './missionSteps/reunion_cloture_caisse.json';
import rapportFinalRaw from './missionSteps/rapport_final_caisse.json';
import suiviRecosRaw from './missionSteps/suivi_recos_caisse.json';

export type MissionStepDataId =
  | 'collecte-documentaire-caisse'
  | 'questionnaire-prise-connaissance-caisse'
  | 'cartographie-processus-caisse'
  | 'cartographie-risques-caisse'
  | 'referentiel-controle-interne-caisse'
  | 'rapport-orientation-caisse'
  | 'programme-travail-caisse'
  | 'feuille-couverture-caisse'
  | 'frap-caisse'
  | 'synthese-frap-caisse'
  | 'rapport-provisoire-caisse'
  | 'reunion-cloture-caisse'
  | 'rapport-final-caisse'
  | 'suivi-recos-caisse';

export interface MissionStepColumnGroup {
  groupTitle: string;
  columns: string[];
}

export type MissionStepRow = Record<string, string | number>;

export interface MissionStepType1Data {
  kind: 'type1';
  id: MissionStepDataId;
  rootTitle: string;
  metadata: { label: string; value: string }[];
  ungroupedColumns: string[];
  columnGroups: MissionStepColumnGroup[];
  rows: MissionStepRow[];
  command: string;
}

export interface MissionStepGenericTable {
  title: string;
  rows: MissionStepRow[];
  isMainTable?: boolean;
  isKeyValueCartouche?: boolean;
}

export interface MissionStepType2Data {
  kind: 'type2';
  id: MissionStepDataId;
  rootTitle: string;
  rowCount: number;
  tables: MissionStepGenericTable[];
  command: string;
}

export interface MissionStepType3Data {
  kind: 'type3';
  id: MissionStepDataId;
  rootTitle: string;
  metadata: { label: string; value: string }[];
  sections: { title: string; content: string }[];
  command: string;
}

export type MissionStepStructuredData =
  | MissionStepType1Data
  | MissionStepType2Data
  | MissionStepType3Data;

interface RawDesignGroup {
  'Niveau 1 (entête)': string;
  'Niveau 2 (colonnes regroupées)': string[];
}

function parseType1StepJson(
  id: MissionStepDataId,
  rawObj: Record<string, unknown[]>,
  command: string
): MissionStepType1Data {
  const [rootTitle, entries] = Object.entries(rawObj)[0] ?? ['Étape de mission', []];
  const list = Array.isArray(entries) ? (entries as Record<string, unknown>[]) : [];

  let table1Raw: Record<string, string> = {};
  let designRaw: RawDesignGroup[] = [];
  let rowsRaw: MissionStepRow[] = [];

  for (const item of list) {
    if (item && typeof item === 'object') {
      if ('table 1' in item && item['table 1'] && typeof item['table 1'] === 'object') {
        table1Raw = item['table 1'] as Record<string, string>;
      }
      if (
        'table 1b - Modélisation design' in item &&
        Array.isArray(item['table 1b - Modélisation design'])
      ) {
        designRaw = item['table 1b - Modélisation design'] as RawDesignGroup[];
      }
      if ('table 2' in item && Array.isArray(item['table 2'])) {
        rowsRaw = item['table 2'] as MissionStepRow[];
      }
    }
  }

  const columnGroups: MissionStepColumnGroup[] = designRaw.map((grp) => ({
    groupTitle: grp['Niveau 1 (entête)'],
    columns: grp['Niveau 2 (colonnes regroupées)'],
  }));

  const groupedColumnSet = new Set(columnGroups.flatMap((g) => g.columns));
  const sampleRowKeys = rowsRaw[0] ? Object.keys(rowsRaw[0]) : [];
  const ungroupedColumns = sampleRowKeys.filter(
    (key) => key !== 'no' && key !== 'N°' && !groupedColumnSet.has(key)
  );

  return {
    kind: 'type1',
    id,
    rootTitle,
    metadata: Object.entries(table1Raw).map(([label, value]) => ({
      label,
      value: String(value),
    })),
    ungroupedColumns,
    columnGroups,
    rows: rowsRaw,
    command,
  };
}

const TYPE2_TABLE_TITLES: Record<string, string> = {
  'table 0 - Signature worksheet': 'Signature du dossier de travail',
  'table 1': 'Identification de la feuille',
  'table 2': 'Objectifs de contrôle',
  'table 3': 'Travaux à effectuer',
  'table 4': 'Synthèse et résultats des tests',
  'table 5': 'Feuille de test détaillée',
  'table 6 - Cross references documentaire': 'Cross-références documentaires',
  'table 7 - Legendes': 'Légende des symboles de pointage',
  'table 8 - Revue manager': 'Revue manager / Supervision',
};

function parseType2StepJson(
  id: MissionStepDataId,
  rawObj: Record<string, unknown[]>,
  command: string,
  titleOverrides?: Record<string, string>
): MissionStepType2Data {
  const [rootTitle, entries] = Object.entries(rawObj)[0] ?? ['Étape de mission', []];
  const list = Array.isArray(entries) ? (entries as Record<string, unknown>[]) : [];

  const tables: MissionStepGenericTable[] = [];
  let rowCount = 0;

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    for (const [key, val] of Object.entries(item)) {
      if (!Array.isArray(val) || val.length === 0) continue;
      const rows = val as MissionStepRow[];
      const isMainTable = key === 'table 5';
      const isKeyValueCartouche = key === 'table 1' && rows.length === 1;
      if (isMainTable) {
        rowCount = rows.length;
      }
      tables.push({
        title: titleOverrides?.[key] ?? TYPE2_TABLE_TITLES[key] ?? key,
        rows,
        isMainTable,
        isKeyValueCartouche,
      });
    }
  }

  return {
    kind: 'type2',
    id,
    rootTitle,
    rowCount: rowCount || tables.reduce((max, t) => Math.max(max, t.rows.length), 0),
    tables,
    command,
  };
}

const TYPE3_SECTION_LABELS: Record<string, string> = {
  Intitule: 'Intitulé',
  Observation: 'Observation',
  Constat: 'Constat',
  Risque: 'Risque',
  Recommendation: 'Recommandation',
};

function parseType3StepJson(
  id: MissionStepDataId,
  rawObj: Record<string, unknown[]>,
  command: string
): MissionStepType3Data {
  const [rootTitle, entries] = Object.entries(rawObj)[0] ?? ['Étape de mission', []];
  const list = Array.isArray(entries) ? (entries as Record<string, unknown>[]) : [];

  let table1Raw: Record<string, string> = {};
  const sections: { title: string; content: string }[] = [];

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    for (const [key, val] of Object.entries(item)) {
      if (key === 'table 1' && val && typeof val === 'object' && !Array.isArray(val)) {
        table1Raw = val as Record<string, string>;
      } else if (val && typeof val === 'object' && !Array.isArray(val)) {
        for (const [secKey, secContent] of Object.entries(val as Record<string, unknown>)) {
          sections.push({
            title: TYPE3_SECTION_LABELS[secKey] ?? secKey,
            content: String(secContent ?? ''),
          });
        }
      }
    }
  }

  return {
    kind: 'type3',
    id,
    rootTitle,
    metadata: Object.entries(table1Raw).map(([label, value]) => ({
      label,
      value: String(value),
    })),
    sections,
    command,
  };
}

export const MISSION_STEP_DATA_MAP: Record<MissionStepDataId, MissionStepStructuredData> = {
  'collecte-documentaire-caisse': parseType1StepJson(
    'collecte-documentaire-caisse',
    collecteDocumentaireRaw as Record<string, unknown[]>,
    `[Command] = Etape de mission
[Processus] = Sécurité de la trésorerie caisse
[Etape précédente] = Cartographie des risques
[Etape de mission] = Collecte documentaire
[Modele] : Processus, document, Direction, operationnel
[Nb de lignes] = 30`
  ),
  'questionnaire-prise-connaissance-caisse': parseType1StepJson(
    'questionnaire-prise-connaissance-caisse',
    questionnairePriseRaw as Record<string, unknown[]>,
    `[Command] = Etape de mission
[Processus] = Sécurité de la trésorerie caisse
[Etape précédente] = Collecte documentaire
[Etape de mission] = Questionnaire prise de connaissance
[Modele] : Processus, sous processus, Questionnaire de prise de connaissance
[Nb de lignes] = 30`
  ),
  'cartographie-processus-caisse': parseType1StepJson(
    'cartographie-processus-caisse',
    cartographieProcessusRaw as Record<string, unknown[]>,
    `[Command] = Etape de mission
[Processus] = Sécurité de la trésorerie caisse
[Etape précédente] = Questionnaire prise de connaissance
[Etape de mission] = Cartographie des processus
[Modele] : Cycle, Processus, sous processus, operations
[Nb de lignes] = 30`
  ),
  'cartographie-risques-caisse': parseType1StepJson(
    'cartographie-risques-caisse',
    cartographieRisquesRaw as Record<string, unknown[]>,
    `[Command] = /Cartographie des risques
[Processus] = Sécurité de la trésorerie caisse
[Cycle] = Trésorerie
[Modele] : Sous-processus, Tâche clé, Cause racine, Risque identifié, Probabilité, Impact, Criticité brute, Dispositif de maîtrise des risques, Nature du dispositif, Criticité nette
[Matrice de criticite] = Matrice numerique - 4 niveau
[Integration] = integration_min
[Nb de lignes] = 40`
  ),
  'referentiel-controle-interne-caisse': parseType1StepJson(
    'referentiel-controle-interne-caisse',
    referentielControleRaw as Record<string, unknown[]>,
    `[Command] = Etape de mission
[Processus] = Sécurité de la trésorerie caisse
[Etape précédente] = Cartographie des risques
[Etape de mission] = Referentiel de controle interne
[Modele] : Processus, Tache clé, objectif de contrôle, risques, contrôles clé
[Nb de lignes] = 30`
  ),
  'rapport-orientation-caisse': parseType1StepJson(
    'rapport-orientation-caisse',
    rapportOrientationRaw as Record<string, unknown[]>,
    `[Command] = Etape de mission
[Processus] = Sécurité de la trésorerie caisse
[Etape précédente] = Referentiel de controle interne
[Etape de mission] = Rapport d'orientation
[Modele] : Processus, Objectifs generaux de contrôle interne, Objectifs spécifiques
[Nb de lignes] = 30`
  ),
  'programme-travail-caisse': parseType1StepJson(
    'programme-travail-caisse',
    programmeTravailRaw as Record<string, unknown[]>,
    `[Command] = Programme de travail
[Processus] = Sécurité de la trésorerie caisse
[Etape précédente] = Cartographie des risques (CART-CAISSE-001)
[Methode] = Méthode des contrôles clés par les risques
[Modele] : Sous-processus, tâches clés, Risque, Criticité brute, Point de controle, Assertion, contrôle audit, Document
[Integration] = integration_min
[Nb de lignes] = 40`
  ),
  'feuille-couverture-caisse': parseType2StepJson(
    'feuille-couverture-caisse',
    feuilleCouvertureRaw as Record<string, unknown[]>,
    `[Command] = Couverture
[Processus] = Sécurité de la trésorerie caisse
[Test] = AA050
[Reference] = AA050-Décaissements
[Contrôle] = Vérifier la validité et l'évaluation des décaissements de caisse par le rapprochement avec les pièces justificatives probantes
[Modele de test] = N°, Date, Réf. bon de caisse, Site, Bénéficiaire, Compte de charge (SYSCOHADA), Montant décaissé (A) (FCFA), Montant justifié (B) (FCFA)
[CTR X] = 3
[Nb de lignes] = 15`
  ),
  'frap-caisse': parseType3StepJson(
    'frap-caisse',
    frapCaisseRaw as Record<string, unknown[]>,
    `[Command] = /Frap
[Processus] = Sécurité de la trésorerie caisse
[Assertion] = validité, formalisation
[Anomalie] = Absence de double signature sur les PV d'inventaire de caisse
[Constat] = 4 PV d'inventaire de caisse sur 10 entre janvier et mars 2026 ne portent pas la signature du superviseur`
  ),
  'synthese-frap-caisse': parseType1StepJson(
    'synthese-frap-caisse',
    syntheseFrapRaw as Record<string, unknown[]>,
    `[Command] = Table_Template
[Node] = Frap`
  ),
  'rapport-provisoire-caisse': parseType1StepJson(
    'rapport-provisoire-caisse',
    rapportProvisoireRaw as Record<string, unknown[]>,
    `[Command] = Table_Template
[Node] = Synthèse`
  ),
  'reunion-cloture-caisse': parseType2StepJson(
    'reunion-cloture-caisse',
    reunionClotureRaw as Record<string, unknown[]>,
    `[Command] = Réunion de clôture
[Processus] = Sécurité de la trésorerie caisse
[Objectif] = Valider les constats d'audit et arrêter le calendrier des actions correctives avec la Direction Financière`,
    {
      'table 0 - Signature worksheet': 'Fiche de séance & Validation',
      'table 1': 'Identification de la réunion',
      'table 2': 'Objectifs de la réunion de clôture',
      'table 3': 'Participants (Direction auditée & Équipe d’audit)',
      'table 4': 'Synthèse générale des arbitrages',
      'table 5': 'Relevé détaillé des constats débattus et décisions arrêtées',
      'table 6 - Cross references documentaire': 'Documents de référence associés',
      'table 8 - Revue manager': 'Suites et validation finale',
    }
  ),
  'rapport-final-caisse': parseType1StepJson(
    'rapport-final-caisse',
    rapportFinalRaw as Record<string, unknown[]>,
    `[Command] = /Table rapport_final
[Command Manuel] = Étape mission
[Étape précédente] = Rapport provisoire
[Étape mission] = Rapport final
[Pièces jointes] = Rapport provisoire
[Router] = Document`
  ),
  'suivi-recos-caisse': parseType1StepJson(
    'suivi-recos-caisse',
    suiviRecosRaw as Record<string, unknown[]>,
    `[Command] = Table_Template
[Node] = Rapport final`
  ),
};
