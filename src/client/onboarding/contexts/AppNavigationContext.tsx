import { createContext, useContext } from 'react';
import type { OnboardingManualSectionId } from '../../types/clientWorkflow';
import type { CiaStaticSection, CiaSubMode } from '../components/ExamenCiaView';
import { ChapterId, SoftwareId } from '../data/suiteData';

export type AppMainPageId =
  | 'hero-presentation'
  | 'hero-atelier-live'
  | 'hero-atelier-pratique'
  | 'sommaire'
  | 'interface'
  | 'examen-cia-statique'
  | 'examen-cia-dynamique'
  | 'examen-cia-video-login'
  | 'examen-blanc-cia'
  | 'dashboard-cia'
  | 'etude-cas'
  | 'faq'
  | 'qcm'
  | 'notes'
  | `chapter:${ChapterId}`
  | `software:${SoftwareId}`;

export interface AppNavigationContextValue {
  currentPageId: AppMainPageId;
  currentPageLabel: string;
  activeManualSectionId?: OnboardingManualSectionId;
  openHeroTab: (tab: 'presentation' | 'atelier-live' | 'atelier-pratique') => void;
  goToChapter: (id: ChapterId, initialSlideIndex?: number) => void;
  goToSoftware: (id: SoftwareId) => void;
  goToInterface: (initialSlideIndex?: number) => void;
  goToExamenCia: (
    subMode?: CiaSubMode,
    openSlides?: boolean,
    staticSection?: CiaStaticSection
  ) => void;
  goToExamenBlancCia: (openSlides?: boolean) => void;
  goToDashboardCia: () => void;
  goToEtudeCas: (openSlides?: boolean) => void;
  goToFaq: (openSlides?: boolean) => void;
  goToQcm: (moduleIndex?: number, openSlides?: boolean) => void;
  goToNotes: () => void;
  goToManualSection?: (sectionId: OnboardingManualSectionId) => void;
  onExitManual?: () => void;
}

export const AppNavigationContext = createContext<AppNavigationContextValue | null>(null);

export function useAppNavigation(): AppNavigationContextValue | null {
  return useContext(AppNavigationContext);
}
