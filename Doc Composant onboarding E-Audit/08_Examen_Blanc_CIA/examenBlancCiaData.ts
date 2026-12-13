import rawExamenBlancPartie1 from '../../Ressources logiciel/Examen CIA/examen_blanc_examen_cia_partie_1.json';

export type CiaExamPartieId = 'partie-1' | 'partie-2' | 'partie-3';
export type CiaMockSectionCode = 'Section A' | 'Section B' | 'Section C' | 'Section D';
export type CiaMockChoiceKey = 'A' | 'B' | 'C' | 'D';

export interface CiaExamPartieSpec {
  id: CiaExamPartieId;
  code: string;
  label: string;
  themePrincipal: string;
  nombreQuestions: number;
  dureeMinutes: number;
  dureeSecondes: number;
  dureeLabel: string;
  tempsMoyenQuestionSec: number;
  tempsMoyenQuestionLabel: string;
  available: boolean;
  sectionsOverview: {
    code: CiaMockSectionCode;
    title: string;
    weightPercent: number;
  }[];
}

export const CIA_EXAM_PARTIE_SPECS: CiaExamPartieSpec[] = [
  {
    id: 'partie-1',
    code: 'Partie 1',
    label: 'Partie 1 — Fondamentaux de l’audit interne',
    themePrincipal: 'Fondamentaux de l’audit interne',
    nombreQuestions: 125,
    dureeMinutes: 150,
    dureeSecondes: 150 * 60,
    dureeLabel: '2 h 30 (150 min)',
    tempsMoyenQuestionSec: 72,
    tempsMoyenQuestionLabel: '1 min 12 s',
    available: true,
    sectionsOverview: [
      { code: 'Section A', title: 'Fondements de l’audit interne & CRIPP', weightPercent: 35 },
      { code: 'Section B', title: 'Indépendance, objectivité & compétence', weightPercent: 20 },
      { code: 'Section C', title: 'Gouvernance, risques & contrôle interne', weightPercent: 30 },
      { code: 'Section D', title: 'Risques de fraude & scepticisme', weightPercent: 15 },
    ],
  },
  {
    id: 'partie-2',
    code: 'Partie 2',
    label: 'Partie 2 — Mission d’audit interne',
    themePrincipal: 'Mission d’audit interne',
    nombreQuestions: 100,
    dureeMinutes: 120,
    dureeSecondes: 120 * 60,
    dureeLabel: '2 h 00 (120 min)',
    tempsMoyenQuestionSec: 72,
    tempsMoyenQuestionLabel: '1 min 12 s',
    available: false,
    sectionsOverview: [],
  },
  {
    id: 'partie-3',
    code: 'Partie 3',
    label: 'Partie 3 — Fonction d’audit interne',
    themePrincipal: 'Fonction d’audit interne',
    nombreQuestions: 100,
    dureeMinutes: 120,
    dureeSecondes: 120 * 60,
    dureeLabel: '2 h 00 (120 min)',
    tempsMoyenQuestionSec: 72,
    tempsMoyenQuestionLabel: '1 min 12 s',
    available: false,
    sectionsOverview: [],
  },
];

export interface RawExamenBlancQuestion {
  Question: string;
  'Response A': string;
  'Response B': string;
  'Response C': string;
  'Response D': string;
  'Bonne reponse': string;
  'Commentaire des reponses': string;
}

export interface ExamenBlancQuestion {
  id: string;
  numero: number;
  code: string;
  partie: string;
  section: CiaMockSectionCode;
  chapitre: string;
  referenceText: string;
  title: string;
  choices: Record<CiaMockChoiceKey, string>;
  correctKey: CiaMockChoiceKey;
  correctAnswerText: string;
  explanation: string;
}

export interface ExamenBlancSectionSummary {
  section: CiaMockSectionCode;
  title: string;
  questionCount: number;
  chapitres: string[];
}

const SECTION_LABELS: Record<CiaMockSectionCode, string> = {
  'Section A': 'Section A — Fondements, Mandat, Charte & CRIPP',
  'Section B': 'Section B — Indépendance, Objectivité, Éthique & Compétence',
  'Section C': 'Section C — Gouvernance, Gestion des risques & Contrôle interne',
  'Section D': 'Section D — Fraude, Signaux d’alerte & Investigation',
};

function parseSectionAndChapter(commentaire: string): {
  section: CiaMockSectionCode;
  chapitre: string;
  referenceText: string;
} {
  const refMatch = commentaire.match(/Référence liée\s*\(([^)]+)\)/i);
  const fullRef = refMatch ? refMatch[1].trim() : 'Section A – Fondamentaux';

  let section: CiaMockSectionCode = 'Section A';
  if (/Section\s*B/i.test(fullRef)) section = 'Section B';
  else if (/Section\s*C/i.test(fullRef)) section = 'Section C';
  else if (/Section\s*D/i.test(fullRef)) section = 'Section D';

  const parts = fullRef.split(/\s*[–-]\s*/);
  const rawChapitre = parts.length > 1 ? parts.slice(1).join(' – ').trim() : fullRef;
  // Clean page numbers from chapter grouping so questions group naturally
  const cleanedChapitre = rawChapitre.replace(/,\s*p\.\s*\d+/gi, '').trim() || rawChapitre;

  return {
    section,
    chapitre: cleanedChapitre,
    referenceText: fullRef,
  };
}

function buildPartie1Questions(): ExamenBlancQuestion[] {
  const raw = rawExamenBlancPartie1 as RawExamenBlancQuestion[];
  const choiceKeys: CiaMockChoiceKey[] = ['A', 'B', 'C', 'D'];

  return (Array.isArray(raw) ? raw : []).map((item, idx) => {
    const num = idx + 1;
    const code = `EB1-${String(num).padStart(3, '0')}`;
    const choices: Record<CiaMockChoiceKey, string> = {
      A: String(item['Response A'] ?? ''),
      B: String(item['Response B'] ?? ''),
      C: String(item['Response C'] ?? ''),
      D: String(item['Response D'] ?? ''),
    };

    const target = String(item['Bonne reponse'] ?? '').trim();
    const correctKey =
      choiceKeys.find((k) => choices[k].trim() === target) ?? 'A';
    const explanation = String(item['Commentaire des reponses'] ?? '');
    const { section, chapitre, referenceText } = parseSectionAndChapter(explanation);

    return {
      id: `eb-p1-${String(num).padStart(3, '0')}`,
      numero: num,
      code,
      partie: 'Partie 1',
      section,
      chapitre,
      referenceText,
      title: String(item.Question ?? code),
      choices,
      correctKey,
      correctAnswerText: target || choices[correctKey],
      explanation,
    };
  });
}

export const EXAMEN_BLANC_PARTIE_1_QUESTIONS: ExamenBlancQuestion[] = buildPartie1Questions();

export const EXAMEN_BLANC_PARTIE_1_SECTIONS: ExamenBlancSectionSummary[] = (
  ['Section A', 'Section B', 'Section C', 'Section D'] as CiaMockSectionCode[]
).map((sec) => {
  const secQuestions = EXAMEN_BLANC_PARTIE_1_QUESTIONS.filter((q) => q.section === sec);
  const chapitres = Array.from(new Set(secQuestions.map((q) => q.chapitre)));
  return {
    section: sec,
    title: SECTION_LABELS[sec],
    questionCount: secQuestions.length,
    chapitres,
  };
});

export const EXAMEN_BLANC_PARTIE_1_SPEC = CIA_EXAM_PARTIE_SPECS[0];
