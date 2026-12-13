import rawHeroLogiciels from '../../Ressources logiciel/Module vidéo E-learning/Page Hero/scripts/page-hero-logiciels.json';
import rawHeroEtapes from '../../Ressources logiciel/Module vidéo E-learning/Page Hero/scripts/page-hero-etapes-mission.json';
import rawSuiteLogiciels from '../../Ressources logiciel/Module vidéo E-learning/Logiciels/scripts/suite-logiciels.json';
import type { SoftwareId } from './suiteData';

export interface ElearningAudioConfig {
  model_prefere: string;
  model_fallback: string[];
  voice_name: string;
  style: string;
  format: string;
  sample_rate_hz: number;
  channels: number;
  bits_per_sample: number;
}

export interface ElearningSlideScript {
  numero: number;
  id: string;
  code: string;
  parent_slide_id?: string;
  parent_page_titre?: string;
  phase?: string;
  norme?: string;
  page_titre: string;
  headline?: string;
  categorie?: string;
  duree_cible_secondes: number;
  audio_nom_fichier: string;
  audio_sous_dossier?: string;
  script_audio: string;
  points_cles_demo?: string[];
}

export interface ElearningModuleData {
  titre: string;
  version: string;
  section: string;
  section_label: string;
  description: string;
  dossier_scripts: string;
  dossier_audio: string;
  dossier_public_web: string;
  audio_config: ElearningAudioConfig;
  total_slides: number;
  slides: ElearningSlideScript[];
}

export const ELEARNING_HERO_DATA = rawHeroLogiciels as ElearningModuleData;
export const ELEARNING_HERO_STEPS_DATA = rawHeroEtapes as ElearningModuleData;
export const ELEARNING_LOGICIELS_DATA = rawSuiteLogiciels as ElearningModuleData;

export function getHeroSlideElearning(slideId: string): ElearningSlideScript | undefined {
  return ELEARNING_HERO_DATA.slides.find((s) => s.id === slideId);
}

export function getHeroStepElearning(
  parentSlideId: string,
  stepTitle: string
): ElearningSlideScript | undefined {
  return ELEARNING_HERO_STEPS_DATA.slides.find(
    (s) => s.parent_slide_id === parentSlideId && s.page_titre === stepTitle
  );
}

export function getSoftwareElearning(softwareId: SoftwareId): ElearningSlideScript | undefined {
  return ELEARNING_LOGICIELS_DATA.slides.find((s) => s.id === softwareId);
}

const PARCOURS_STEP_TITLE_ALIASES: Record<string, string> = {
  '4.1': 'Collecte documentaire',
  '4.2': 'Questionnaire de prise de connaissance',
  '4.3': 'Cartographie des processus',
  '4.4': 'Cartographie des risques',
  '4.5': 'Référentiel de contrôle interne',
  '4.6': 'Rapport d’orientation',
  '4.7': 'Programme de travail',
  '5.1': 'Feuille de couverture',
  '5.2': 'Feuille de couverture',
  '5.3': 'Feuille de couverture',
  '5.4': 'Feuille de couverture',
  '6.1': 'FRAP',
  '6.2': 'Synthèse des FRAP',
  '6.3': 'Rapport provisoire',
  '6.4': 'Réunion de clôture',
  '6.5': 'Rapport final',
  '6.6': 'Suivi des recos',
};

export function getMissionStepElearningByPartRef(
  partRef: string,
  stepTitle?: string
): ElearningSlideScript | undefined {
  const normalizedCode = partRef.replace(/^Partie\s+/i, '').trim();
  const aliasedTitle = PARCOURS_STEP_TITLE_ALIASES[normalizedCode];
  if (aliasedTitle) {
    const byAlias = ELEARNING_HERO_STEPS_DATA.slides.find(
      (s) => s.parent_slide_id === 'hero-eaudit-pro' && s.page_titre === aliasedTitle
    );
    if (byAlias) return byAlias;
  }
  if (stepTitle) {
    const clean = stepTitle.toLowerCase();
    return ELEARNING_HERO_STEPS_DATA.slides.find((s) =>
      clean.includes(s.page_titre.toLowerCase())
    );
  }
  return undefined;
}

export function getElearningAudioUrl(
  moduleData: ElearningModuleData,
  slide: ElearningSlideScript
): string {
  const base = moduleData.dossier_public_web.replace(/\/+$/, '');
  return encodeURI(`${base}/${slide.audio_nom_fichier}`);
}
