import rawCoursSectionA from '../../Ressources logiciel/Examen CIA/cours_cia_partie1_sectionA_trois_lignes_exhaustif_complet.json';
import rawQcmSectionD from '../../Ressources logiciel/Examen CIA/CIA P1 Section D Triangle de la fraude.json';

export type CiaChoiceKey = 'A' | 'B' | 'C' | 'D';

export interface ExamenCiaEntry {
  id: string;
  numero: number;
  code: string;
  kind: 'cours' | 'qcm';
  rubrique: string;
  title: string;
  content: string;
  choices?: Record<CiaChoiceKey, string>;
  correctKey?: CiaChoiceKey;
  correctAnswerText?: string;
}

export interface ExamenCiaGroup {
  id: string;
  groupNumber: number;
  code: string;
  shortTitle: string;
  title: string;
  sectionLabel: string;
  kind: 'cours' | 'qcm';
  plageCodes: string;
  entries: ExamenCiaEntry[];
}

export interface ExamenCiaDataSet {
  titre: string;
  version: string;
  coursSectionTitle: string;
  qcmSectionTitle: string;
  public_cible: string[];
  objectifs: string[];
  total_groups: number;
  total_cours: number;
  total_qcm: number;
  total_entries: number;
  groups: ExamenCiaGroup[];
}

interface RawCoursSubItem {
  Items?: Array<Record<string, string | undefined>>;
  [key: string]: unknown;
}

interface RawCoursJson {
  'Sous-section A'?: string;
  'Sub-items': RawCoursSubItem[];
  [key: string]: unknown;
}

interface RawQcmItem {
  Question: string;
  'Response A': string;
  'Response B': string;
  'Response C': string;
  'Response D': string;
  'Bonne reponse': string;
  'Commentaire des reponses': string;
}

const CIA_GROUP_SHORT_TITLES: Record<string, string> = {
  A1: 'Évolution 3 Lignes',
  A2: 'Les 6 Principes',
  A3: 'Organe gouvernance',
  A4: '1re Ligne (Opérations)',
  A5: '2e Ligne (Support)',
  A6: '3e Ligne (Audit interne)',
  A7: 'Direction vs Audit',
  A8: 'Indépendance audit',
  A9: 'Collaboration lignes',
  A10: 'Autres prestataires',
  A11: 'Charte & Mandat',
  A12: 'Acceptation risques',
  A13: 'Pièges & Zones grises',
  A14: 'Cas : Risque crédit',
  A15: 'Synthèse & Astuces',
  'D-QCM': 'QCM Triangle fraude',
};

function parseCoursGroups(
  coursJson: RawCoursJson,
  sectionLabel: string,
  startingNumero: number
): { groups: ExamenCiaGroup[]; nextNumero: number; count: number } {
  const groups: ExamenCiaGroup[] = [];
  let runningNumero = startingNumero;
  let totalCours = 0;

  const subItems = Array.isArray(coursJson['Sub-items']) ? coursJson['Sub-items'] : [];

  subItems.forEach((rawSubItem, idx) => {
    const subKey =
      Object.keys(rawSubItem).find((k) => k.startsWith('Sub-item')) ?? `Sub-item ${idx + 1}`;
    const code = subKey.replace(/^Sub-item\s+/i, '').trim() || `S${idx + 1}`;
    const title = String(rawSubItem[subKey] ?? code);
    const rawItems = Array.isArray(rawSubItem.Items) ? rawSubItem.Items : [];

    const entries: ExamenCiaEntry[] = rawItems.map((rawItem, itemIdx) => {
      const itemKey =
        Object.keys(rawItem).find((k) => k.startsWith('Item')) ?? `Item ${code}.${itemIdx + 1}`;
      const itemCode = itemKey.replace(/^Item\s+/i, '').trim() || `${code}.${itemIdx + 1}`;
      const itemTitle = String(rawItem[itemKey] ?? itemCode);
      const rubrique = String(rawItem.Rubrique ?? 'cours');
      const contenu = String(rawItem.Contenu ?? '');

      const entry: ExamenCiaEntry = {
        id: itemCode,
        numero: runningNumero++,
        code: itemCode,
        kind: 'cours',
        rubrique,
        title: itemTitle,
        content: contenu,
      };
      totalCours += 1;
      return entry;
    });

    const firstCode = entries[0]?.code ?? code;
    const lastCode = entries[entries.length - 1]?.code ?? code;

    groups.push({
      id: code,
      groupNumber: groups.length + 1,
      code,
      shortTitle: CIA_GROUP_SHORT_TITLES[code] ?? title,
      title,
      sectionLabel,
      kind: 'cours',
      plageCodes: entries.length > 1 ? `${firstCode} – ${lastCode}` : firstCode,
      entries,
    });
  });

  return { groups, nextNumero: runningNumero, count: totalCours };
}

function parseQcmEntries(
  qcmJson: RawQcmItem[],
  startingNumero: number,
  idPrefix = 'D-Q'
): ExamenCiaEntry[] {
  let runningNumero = startingNumero;
  return (Array.isArray(qcmJson) ? qcmJson : []).map((item, qIdx) => {
    const qNum = String(qIdx + 1).padStart(2, '0');
    const code = `QCM ${qNum}`;
    const choices: Record<CiaChoiceKey, string> = {
      A: String(item['Response A'] ?? ''),
      B: String(item['Response B'] ?? ''),
      C: String(item['Response C'] ?? ''),
      D: String(item['Response D'] ?? ''),
    };

    const normalizedTarget = String(item['Bonne reponse'] ?? '').trim();
    const matchedKey =
      (['A', 'B', 'C', 'D'] as CiaChoiceKey[]).find(
        (k) => choices[k].trim() === normalizedTarget
      ) ?? 'A';

    return {
      id: `${idPrefix}${qNum}`,
      numero: runningNumero++,
      code,
      kind: 'qcm',
      rubrique: 'QCM · Entraînement CIA',
      title: String(item.Question ?? code),
      content: String(item['Commentaire des reponses'] ?? ''),
      choices,
      correctKey: matchedKey,
      correctAnswerText: String(item['Bonne reponse'] ?? ''),
    };
  });
}

function buildExamenCiaData(): ExamenCiaDataSet {
  const coursJson = rawCoursSectionA as unknown as RawCoursJson;
  const qcmJson = rawQcmSectionD as unknown as RawQcmItem[];

  const { groups, nextNumero, count: totalCours } = parseCoursGroups(
    coursJson,
    'Partie 1 · Section A — Cours intégral',
    1
  );

  const qcmEntries = parseQcmEntries(qcmJson, nextNumero, 'D-Q');

  if (qcmEntries.length > 0) {
    groups.push({
      id: 'D-QCM',
      groupNumber: groups.length + 1,
      code: 'Sec. D',
      shortTitle: CIA_GROUP_SHORT_TITLES['D-QCM'],
      title: 'Triangle de la fraude, scepticisme professionnel & Normes 2025',
      sectionLabel: 'Partie 1 · Section D — QCM d’entraînement',
      kind: 'qcm',
      plageCodes: `QCM 01 – QCM ${String(qcmEntries.length).padStart(2, '0')}`,
      entries: qcmEntries,
    });
  }

  return {
    titre: 'E-CIA EXAM — Cours intégral & QCM',
    version: 'Normes mondiales IIA 2025',
    coursSectionTitle: coursJson['Sous-section A'] ?? 'Section A — Le Modèle des Trois Lignes',
    qcmSectionTitle: 'Section D — Triangle de la fraude & Scepticisme professionnel',
    public_cible: [
      'Candidats préparant la certification CIA (Certified Internal Auditor — Partie 1)',
      'Auditeurs internes juniors, seniors et chefs de mission souhaitant réviser les bases IIA',
      'Responsables d’audit interne (RAI) alignant leurs pratiques sur les Normes mondiales 2025',
    ],
    objectifs: [
      'Maîtriser l’intégralité du Modèle des Trois Lignes de l’IIA (principes 1 à 6, rôles du Conseil, 1re, 2e et 3e lignes)',
      'Retenir les pièges classiques d’examen, distinctions direction/audit et exigences des Normes 2025',
      'S’entraîner avec 25 QCM commentés sur la fraude, le triangle de Cressey et le scepticisme professionnel',
    ],
    total_groups: groups.length,
    total_cours: totalCours,
    total_qcm: qcmEntries.length,
    total_entries: totalCours + qcmEntries.length,
    groups,
  };
}

export const EXAMEN_CIA_DATA: ExamenCiaDataSet = buildExamenCiaData();

/**
 * Normalise une réponse JSON issue d'un endpoint n8n (cours ou QCM) vers ExamenCiaGroup[].
 */
export function normalizeDynamicCiaPayload(payload: unknown): ExamenCiaGroup[] {
  if (!payload) return [];

  if (Array.isArray(payload)) {
    const first = payload[0] as Record<string, unknown> | undefined;
    if (first && 'Question' in first) {
      const qcmEntries = parseQcmEntries(payload as RawQcmItem[], 1, 'N8N-Q');
      return qcmEntries.length > 0
        ? [
            {
              id: 'N8N-QCM',
              groupNumber: 1,
              code: 'n8n QCM',
              shortTitle: 'QCM dynamiques',
              title: 'Série QCM chargée depuis n8n',
              sectionLabel: 'Mode dynamique · Endpoint n8n',
              kind: 'qcm',
              plageCodes: `QCM 01 – QCM ${String(qcmEntries.length).padStart(2, '0')}`,
              entries: qcmEntries,
            },
          ]
        : [];
    }

    const mergedGroups: ExamenCiaGroup[] = [];
    let nextNum = 1;
    payload.forEach((chunk, idx) => {
      if (chunk && typeof chunk === 'object' && 'Sub-items' in (chunk as Record<string, unknown>)) {
        const subKey = Object.keys(chunk as Record<string, unknown>).find((k) =>
          k.toLowerCase().startsWith('sous-section')
        );
        const sectionTitle = subKey
          ? String((chunk as Record<string, unknown>)[subKey])
          : `Module n8n ${idx + 1}`;
        const parsed = parseCoursGroups(chunk as RawCoursJson, sectionTitle, nextNum);
        parsed.groups.forEach((g) => {
          mergedGroups.push({
            ...g,
            groupNumber: mergedGroups.length + 1,
          });
        });
        nextNum = parsed.nextNumero;
      }
    });
    return mergedGroups;
  }

  if (typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.groups)) {
      return obj.groups as ExamenCiaGroup[];
    }
    if ('Sub-items' in obj) {
      const subKey = Object.keys(obj).find((k) => k.toLowerCase().startsWith('sous-section'));
      const sectionTitle = subKey ? String(obj[subKey]) : 'Mode dynamique · Endpoint n8n';
      return parseCoursGroups(obj as RawCoursJson, sectionTitle, 1).groups;
    }
    if ('data' in obj) {
      return normalizeDynamicCiaPayload(obj.data);
    }
  }

  return [];
}

export function getExamenCiaRubriqueLabel(rubrique: string): string {
  const map: Record<string, string> = {
    quoi: 'Définition',
    pourquoi: 'Objectif',
    'point clé': 'Point clé',
    norme: 'Norme IIA 2025',
    'exigence norme': 'Exigence normative',
    principe: 'Principe',
    'tenant et aboutissants': 'Enjeux & Portée',
    'corrélation logique': 'Corrélation',
    'acteurs clés': 'Acteurs clés',
    illustration: 'Illustration',
    'étude de cas': 'Étude de cas',
    procédure: 'Procédure',
    erreur: 'Piège à éviter',
    'synthèse détaillé': 'Synthèse',
    'à retenir': 'À retenir',
    "Astuces pour l'examen": 'Astuce examen CIA',
  };
  return map[rubrique] ?? rubrique;
}
