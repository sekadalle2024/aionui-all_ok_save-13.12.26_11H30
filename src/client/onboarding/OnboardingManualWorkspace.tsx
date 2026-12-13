import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Film,
  HelpCircle,
  Home,
  Layers,
  Maximize2,
  Menu,
  Minimize2,
  Monitor,
  Presentation,
  Radio,
  RotateCcw,
  StickyNote,
  Table2,
  Terminal,
  Timer,
  Video,
  X,
} from 'lucide-react';
import type { OnboardingManualSectionId } from '../types/clientWorkflow';
import { AllerPlusLoinView } from './components/AllerPlusLoinView';
import { AtelierView } from './components/AtelierView';
import { CiaNoteModal } from './components/CiaNoteModal';
import { CommandesView } from './components/CommandesView';
import { DashboardCiaView } from './components/DashboardCiaView';
import { DemarrerView } from './components/DemarrerView';
import { EtudeCasView } from './components/EtudeCasView';
import { ExamenBlancCiaView } from './components/ExamenBlancCiaView';
import { CiaStaticSection, CiaSubMode, ExamenCiaView } from './components/ExamenCiaView';
import { FaqView } from './components/FaqView';
import { GeminiLiveDock } from './components/GeminiLiveDock';
import { InterfaceView } from './components/InterfaceView';
import { KeyInfoSidebar } from './components/KeyInfoSidebar';
import { NotesView } from './components/NotesView';
import { HeroNavigationRequest, HeroTab, PageHeroOverlay } from './components/PageHeroOverlay';
import { PageNavigationTabs } from './components/PageNavigationTabs';
import { ParcoursView } from './components/ParcoursView';
import { ProductDemoOverlay } from './components/ProductDemoOverlay';
import { QcmView } from './components/QcmView';
import { RevisionView } from './components/RevisionView';
import { LightboxAsset, ScreenshotViewerModal } from './components/ScreenshotViewerModal';
import { SoftwareDetailView } from './components/SoftwareDetailView';
import { SommaireView } from './components/SommaireView';
import { SuiteView } from './components/SuiteView';
import { SwitchSettingsModal } from './components/SwitchSettingsModal';
import { ThemePickerPopover } from './components/ThemePickerPopover';
import { ToolsMenuButton } from './components/ToolsMenuButton';
import { YouTubeLibraryModal } from './components/YouTubeLibraryModal';
import {
  AppMainPageId,
  AppNavigationContext,
  AppNavigationContextValue,
} from './contexts/AppNavigationContext';
import { AtelierProvider } from './contexts/AtelierContext';
import { CiaToolboxProvider, useCiaToolbox } from './contexts/CiaToolboxContext';
import { GeminiLiveProvider } from './contexts/GeminiLiveContext';
import { ProductDemoProvider, useProductDemo } from './contexts/ProductDemoContext';
import { ScreenRecorderProvider, useScreenRecorder } from './contexts/ScreenRecorderContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { ETUDE_CAS_DATA, TOTAL_ETUDE_CAS } from './data/etudeCasData';
import { EXAMEN_CIA_DATA } from './data/examenCiaData';
import { FAQ_MANUAL_DATA, getFaqDomainShortTitle } from './data/faqData';
import { INTERFACE_TOPICS } from './data/interfaceManualData';
import type { DemoNavigationTarget } from './data/productDemoData';
import { QCM_MODULES, TOTAL_QCM_QUESTIONS } from './data/qcmData';
import { CHAPTERS, ChapterId, SoftwareId, SUITE_SOFTWARES } from './data/suiteData';

const COMPLETED_CHAPTERS_KEY = 'eaudit_onb_completed_chapters_v1';

type SidebarSectionKey =
  | 'interface'
  | 'sommaire'
  | 'logiciels'
  | 'examenCia'
  | 'etudesCas'
  | 'faq'
  | 'qcm';

export interface OnboardingManualWorkspaceProps {
  sectionId: OnboardingManualSectionId;
  onSelectSection?: (nextSectionId: OnboardingManualSectionId) => void;
  onBackToScenarios: () => void;
  initialPolarity?: 'light' | 'dark';
  compactEmbedded?: boolean;
  compactHeaderLabel?: string;
}

function mapStateToManualSectionId(params: {
  heroOpen: boolean;
  heroActiveTab: HeroTab;
  interfaceMode: boolean;
  examenBlancCiaMode: boolean;
  dashboardCiaMode: boolean;
  notesMode: boolean;
  examenCiaMode: boolean;
  etudeCasMode: boolean;
  faqMode: boolean;
  qcmMode: boolean;
  selectedSoftwareId: SoftwareId | null;
  activeChapter: ChapterId;
  demoOpen: boolean;
}): OnboardingManualSectionId {
  if (params.demoOpen) return 'product_demo_gemini_recorder';
  if (params.heroOpen) {
    return params.heroActiveTab === 'atelier-pratique'
      ? 'atelier_pratique_n8n'
      : 'page_hero_ateliers';
  }
  if (params.interfaceMode) return 'interface_logicielle';
  if (params.examenBlancCiaMode) return 'examen_blanc_cia';
  if (params.dashboardCiaMode || params.notesMode) return 'dashboard_cia_toolbox';
  if (params.examenCiaMode) return 'examen_cia_cours_qcm';
  if (params.etudeCasMode) return 'etudes_de_cas';
  if (params.faqMode) return 'manuel_faq';
  if (params.qcmMode) return 'qcm_evaluation';
  if (params.selectedSoftwareId) return 'sommaire_logiciels_videos';
  if (params.activeChapter !== 'sommaire') return 'chapitres_formation';
  return 'navigation_shell_outils';
}

class OnboardingErrorBoundary extends React.Component<
  { children: React.ReactNode; onReset: () => void },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode; onReset: () => void }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Erreur inattendue' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 p-8 text-center">
          <p className="text-sm font-semibold text-rose-300">
            Une erreur est survenue lors du chargement du module onboarding.
          </p>
          <p className="text-xs text-rose-200/75">{this.state.message}</p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              this.props.onReset();
            }}
            className="rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white hover:bg-[#700000]"
          >
            Revenir aux scénarios (04. Besoins)
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function OnboardingManualInner({
  sectionId,
  onSelectSection,
  onBackToScenarios,
  compactEmbedded = false,
  compactHeaderLabel,
}: OnboardingManualWorkspaceProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [activeChapter, setActiveChapter] = useState<ChapterId>('sommaire');
  const [interfaceMode, setInterfaceMode] = useState(false);
  const [examenCiaMode, setExamenCiaMode] = useState(false);
  const [examenBlancCiaMode, setExamenBlancCiaMode] = useState(false);
  const [dashboardCiaMode, setDashboardCiaMode] = useState(false);
  const [etudeCasMode, setEtudeCasMode] = useState(false);
  const [faqMode, setFaqMode] = useState(false);
  const [qcmMode, setQcmMode] = useState(false);
  const [notesMode, setNotesMode] = useState(false);
  const [activeQcmModuleIndex, setActiveQcmModuleIndex] = useState(0);
  const [ciaSubMode, setCiaSubMode] = useState<CiaSubMode>('statique');
  const [ciaStaticSection, setCiaStaticSection] = useState<CiaStaticSection>('cours-qcm');
  const [selectedExamenCiaGroupId, setSelectedExamenCiaGroupId] = useState<string | null>(null);
  const [selectedEtudeCasSoftwareId, setSelectedEtudeCasSoftwareId] = useState<string | null>(null);
  const [selectedFaqDomain, setSelectedFaqDomain] = useState<number | null>(null);
  const [selectedSoftwareId, setSelectedSoftwareId] = useState<SoftwareId | null>(null);
  const [slideOpen, setSlideOpen] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [openSidebarSections, setOpenSidebarSections] = useState<Record<SidebarSectionKey, boolean>>({
    interface: false,
    sommaire: true,
    logiciels: false,
    examenCia: false,
    etudesCas: false,
    faq: false,
    qcm: false,
  });

  const [completedChapters, setCompletedChapters] = useState<ChapterId[]>(() => {
    try {
      const saved = window.localStorage.getItem(COMPLETED_CHAPTERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validIds = new Set(CHAPTERS.map((c) => c.id));
          return parsed.filter((item): item is ChapterId => validIds.has(item as ChapterId));
        }
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [lightboxAsset, setLightboxAsset] = useState<LightboxAsset | null>(null);
  const [heroOpen, setHeroOpen] = useState(false);
  const [heroActiveTab, setHeroActiveTab] = useState<HeroTab>('presentation');
  const [heroNavRequest, setHeroNavRequest] = useState<HeroNavigationRequest | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { polarity: theme, togglePolarity: handleToggleTheme, registerThemeHost } = useTheme();
  const { notes: ciaNotes } = useCiaToolbox();
  const {
    openDemo,
    closeDemo,
    isOpen: demoOpen,
    registerNavigateHandler,
  } = useProductDemo();
  const {
    isFullscreen,
    toggleFullscreenManual,
    registerFullscreenHost,
    setLibraryOpen,
    recorderNotice,
    clearNotice,
    updateRecordingContext,
  } = useScreenRecorder();

  useEffect(() => {
    registerThemeHost(rootRef.current);
    return () => registerThemeHost(null);
  }, [registerThemeHost]);

  useEffect(() => {
    registerFullscreenHost(rootRef.current);
    return () => registerFullscreenHost(null);
  }, [registerFullscreenHost]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COMPLETED_CHAPTERS_KEY, JSON.stringify(completedChapters));
    } catch {
      // Ignore storage errors
    }
  }, [completedChapters]);

  const lastAppliedSectionRef = useRef<OnboardingManualSectionId | null>(null);

  const resetAllModes = useCallback(() => {
    setHeroOpen(false);
    setInterfaceMode(false);
    setExamenCiaMode(false);
    setExamenBlancCiaMode(false);
    setDashboardCiaMode(false);
    setEtudeCasMode(false);
    setFaqMode(false);
    setQcmMode(false);
    setNotesMode(false);
    setSelectedSoftwareId(null);
    setSlideOpen(false);
    setMobileMenuOpen(false);
  }, []);

  const applySectionPreset = useCallback(
    (targetSection: OnboardingManualSectionId) => {
      resetAllModes();
      if (targetSection !== 'product_demo_gemini_recorder' && demoOpen) {
        closeDemo();
      }
      switch (targetSection) {
        case 'navigation_shell_outils':
          setActiveChapter('sommaire');
          setOpenSidebarSections((p) => ({ ...p, sommaire: true }));
          break;
        case 'page_hero_ateliers':
          setHeroActiveTab('presentation');
          setHeroNavRequest({
            slideIndex: 0,
            openExplorer: false,
            initialTab: 'presentation',
            nonce: Date.now() + Math.random(),
          });
          setHeroOpen(true);
          break;
        case 'interface_logicielle':
          setInterfaceMode(true);
          setActiveSlideIndex(0);
          setOpenSidebarSections((p) => ({ ...p, interface: true }));
          break;
        case 'sommaire_logiciels_videos':
          setActiveChapter('sommaire');
          setSelectedSoftwareId('e-audit-pro');
          setOpenSidebarSections((p) => ({ ...p, logiciels: true }));
          break;
        case 'chapitres_formation':
          setActiveChapter('suite');
          setOpenSidebarSections((p) => ({ ...p, sommaire: true }));
          break;
        case 'atelier_pratique_n8n':
          setHeroActiveTab('atelier-pratique');
          setHeroNavRequest({
            slideIndex: 0,
            openExplorer: false,
            initialTab: 'atelier-pratique',
            nonce: Date.now() + Math.random(),
          });
          setHeroOpen(true);
          break;
        case 'examen_cia_cours_qcm':
          setExamenCiaMode(true);
          setCiaSubMode('statique');
          setCiaStaticSection('cours-qcm');
          setSelectedExamenCiaGroupId(null);
          setSlideOpen(true);
          setOpenSidebarSections((p) => ({ ...p, examenCia: true }));
          break;
        case 'examen_blanc_cia':
          setExamenBlancCiaMode(true);
          setSlideOpen(true);
          setOpenSidebarSections((p) => ({ ...p, examenCia: true }));
          break;
        case 'dashboard_cia_toolbox':
          setDashboardCiaMode(true);
          setOpenSidebarSections((p) => ({ ...p, examenCia: true }));
          break;
        case 'etudes_de_cas':
          setEtudeCasMode(true);
          setSelectedEtudeCasSoftwareId(null);
          setSlideOpen(true);
          setOpenSidebarSections((p) => ({ ...p, etudesCas: true }));
          break;
        case 'manuel_faq':
          setFaqMode(true);
          setSelectedFaqDomain(null);
          setSlideOpen(true);
          setOpenSidebarSections((p) => ({ ...p, faq: true }));
          break;
        case 'qcm_evaluation':
          setQcmMode(true);
          setActiveQcmModuleIndex(0);
          setSlideOpen(true);
          setOpenSidebarSections((p) => ({ ...p, qcm: true }));
          break;
        case 'product_demo_gemini_recorder':
          setActiveChapter('sommaire');
          setOpenSidebarSections((p) => ({ ...p, sommaire: true }));
          openDemo();
          break;
      }
    },
    [closeDemo, demoOpen, openDemo, resetAllModes]
  );

  useEffect(() => {
    if (lastAppliedSectionRef.current === sectionId) return;
    lastAppliedSectionRef.current = sectionId;
    applySectionPreset(sectionId);
  }, [sectionId, applySectionPreset]);

  const notifySectionSync = useCallback(
    (nextSection: OnboardingManualSectionId) => {
      if (lastAppliedSectionRef.current === nextSection) return;
      lastAppliedSectionRef.current = nextSection;
      onSelectSection?.(nextSection);
    },
    [onSelectSection]
  );

  useEffect(() => {
    if (heroOpen || selectedSoftwareId || (activeChapter === 'parcours' && slideOpen)) {
      return;
    }
    if (interfaceMode) {
      updateRecordingContext('Interface logicielle', 'Guide interface');
    } else if (examenBlancCiaMode) {
      updateRecordingContext('E-CIA EXAM · Examen Blanc', 'Partie 1 (125 Q · 2 h 30)');
    } else if (dashboardCiaMode) {
      updateRecordingContext('E-CIA EXAM · Dashboard CIA', 'Toolbox & Métriques de révision');
    } else if (examenCiaMode) {
      if (ciaSubMode === 'dynamique') {
        updateRecordingContext('E-CIA EXAM · Mode dynamique', 'Cours dynamiques API n8n');
      } else if (ciaStaticSection === 'examen-blanc') {
        updateRecordingContext('E-CIA EXAM · Mode statique', 'Examen Blanc Partie 1 (125 Q · 2 h 30)');
      } else if (ciaStaticSection === 'video-login') {
        updateRecordingContext('E-CIA EXAM · Mode statique', 'Vidéos CIA (Page Login)');
      } else {
        const grp = EXAMEN_CIA_DATA.groups.find((g) => g.id === selectedExamenCiaGroupId);
        updateRecordingContext(
          'E-CIA EXAM · Mode statique',
          grp ? `${grp.code} — ${grp.shortTitle}` : 'Examen CIA cours intégral'
        );
      }
    } else if (etudeCasMode) {
      updateRecordingContext('Études de cas', selectedEtudeCasSoftwareId ?? 'Toutes les études de cas');
    } else if (faqMode) {
      updateRecordingContext(
        'Manuel FAQ',
        selectedFaqDomain ? `Domaine ${selectedFaqDomain}` : 'Top 100 Questions & Réponses'
      );
    } else if (qcmMode) {
      const mod = QCM_MODULES[activeQcmModuleIndex];
      updateRecordingContext('QCM & Évaluation', mod?.shortTitle ?? 'Évaluation');
    } else if (notesMode) {
      updateRecordingContext('Mes Notes CIA & Cours', 'Carnet filtré et prise de notes');
    } else {
      const chap = CHAPTERS.find((c) => c.id === activeChapter);
      updateRecordingContext(
        'Formation E-audit',
        chap ? `${chap.number}. ${chap.shortTitle}` : 'Sommaire'
      );
    }
  }, [
    heroOpen,
    selectedSoftwareId,
    activeChapter,
    slideOpen,
    interfaceMode,
    examenBlancCiaMode,
    dashboardCiaMode,
    examenCiaMode,
    ciaSubMode,
    ciaStaticSection,
    selectedExamenCiaGroupId,
    etudeCasMode,
    selectedEtudeCasSoftwareId,
    faqMode,
    selectedFaqDomain,
    qcmMode,
    notesMode,
    activeQcmModuleIndex,
    updateRecordingContext,
  ]);

  const toggleSidebarSection = (key: SidebarSectionKey) => {
    setOpenSidebarSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const scrollStageTop = () => {
    stageRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectInterface = (initialSlideIndex?: number) => {
    resetAllModes();
    setInterfaceMode(true);
    setOpenSidebarSections((prev) => ({ ...prev, interface: true }));
    setActiveSlideIndex(typeof initialSlideIndex === 'number' ? initialSlideIndex : 0);
    setSlideOpen(typeof initialSlideIndex === 'number');
    scrollStageTop();
    notifySectionSync('interface_logicielle');
  };

  const handleSelectExamenCia = (
    groupId: string | null = null,
    openSlides = true,
    subMode: CiaSubMode = 'statique',
    staticSection: CiaStaticSection = 'cours-qcm'
  ) => {
    resetAllModes();
    setExamenCiaMode(true);
    setCiaSubMode(subMode);
    setCiaStaticSection(staticSection);
    setSelectedExamenCiaGroupId(groupId);
    setOpenSidebarSections((prev) => ({ ...prev, examenCia: true }));
    setSlideOpen(subMode === 'statique' ? openSlides : false);
    scrollStageTop();
    notifySectionSync('examen_cia_cours_qcm');
  };

  const handleSelectExamenBlancCia = (openSlides = true) => {
    resetAllModes();
    setExamenBlancCiaMode(true);
    setOpenSidebarSections((prev) => ({ ...prev, examenCia: true }));
    setSlideOpen(openSlides);
    scrollStageTop();
    notifySectionSync('examen_blanc_cia');
  };

  const handleSelectDashboardCia = () => {
    resetAllModes();
    setDashboardCiaMode(true);
    setOpenSidebarSections((prev) => ({ ...prev, examenCia: true }));
    scrollStageTop();
    notifySectionSync('dashboard_cia_toolbox');
  };

  const handleSelectEtudeCas = (softwareId: string | null = null, openSlides = true) => {
    resetAllModes();
    setEtudeCasMode(true);
    setSelectedEtudeCasSoftwareId(softwareId);
    setOpenSidebarSections((prev) => ({ ...prev, etudesCas: true }));
    setSlideOpen(openSlides);
    scrollStageTop();
    notifySectionSync('etudes_de_cas');
  };

  const handleSelectFaq = (domainNumber: number | null = null, openSlides = true) => {
    resetAllModes();
    setFaqMode(true);
    setSelectedFaqDomain(domainNumber);
    setOpenSidebarSections((prev) => ({ ...prev, faq: true }));
    setSlideOpen(openSlides);
    scrollStageTop();
    notifySectionSync('manuel_faq');
  };

  const handleSelectQcm = (moduleIndex = 0, openSlides = false) => {
    resetAllModes();
    setQcmMode(true);
    setActiveQcmModuleIndex(moduleIndex);
    setOpenSidebarSections((prev) => ({ ...prev, qcm: true }));
    setSlideOpen(openSlides);
    scrollStageTop();
    notifySectionSync('qcm_evaluation');
  };

  const handleSelectNotes = () => {
    resetAllModes();
    setNotesMode(true);
    setOpenSidebarSections((prev) => ({ ...prev, examenCia: true }));
    scrollStageTop();
    notifySectionSync('dashboard_cia_toolbox');
  };

  const handleSelectChapter = (id: ChapterId, initialSlideIndex?: number) => {
    resetAllModes();
    setActiveChapter(id);
    setOpenSidebarSections((prev) => ({ ...prev, sommaire: true }));
    const resolvedSlideIndex =
      typeof initialSlideIndex === 'number'
        ? initialSlideIndex
        : id === 'atelier'
          ? 1
          : 0;
    setActiveSlideIndex(resolvedSlideIndex);
    setSlideOpen(id !== 'sommaire' || typeof initialSlideIndex === 'number');
    scrollStageTop();
    notifySectionSync(id === 'sommaire' ? 'navigation_shell_outils' : 'chapitres_formation');
  };

  const handleSelectSoftware = (id: SoftwareId) => {
    resetAllModes();
    setActiveChapter('sommaire');
    setSelectedSoftwareId(id);
    setOpenSidebarSections((prev) => ({ ...prev, logiciels: true }));
    scrollStageTop();
    notifySectionSync('sommaire_logiciels_videos');
  };

  const handleOpenSlide = (index = 0) => {
    setActiveSlideIndex(index);
    setSlideOpen(true);
  };

  const handleOpenHeroSoftware = (slideIndex: number, openExplorer: boolean, stepIndex = 0) => {
    setHeroActiveTab('presentation');
    setHeroNavRequest({
      slideIndex,
      openExplorer,
      stepIndex,
      initialTab: 'presentation',
      nonce: Date.now() + Math.random(),
    });
    setHeroOpen(true);
    notifySectionSync('page_hero_ateliers');
  };

  const handleMarkCompleted = (id: ChapterId) => {
    setCompletedChapters((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleToggleComplete = (id: ChapterId) => {
    setCompletedChapters((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleResetProgress = () => {
    setCompletedChapters([]);
  };

  const trainingChapters = CHAPTERS.filter((c) => c.id !== 'sommaire');
  const completedCount = trainingChapters.filter((c) => completedChapters.includes(c.id)).length;
  const progressPercent = Math.round((completedCount / trainingChapters.length) * 100);

  const activeChapterMeta = CHAPTERS.find((c) => c.id === activeChapter);
  const activeSoftwareMeta = selectedSoftwareId
    ? SUITE_SOFTWARES.find((s) => s.id === selectedSoftwareId)
    : null;

  let currentPageId: AppMainPageId = 'sommaire';
  let currentPageLabel = 'Sommaire';
  let currentPageIcon = <Home className="h-3.5 w-3.5" />;

  if (heroOpen) {
    if (heroActiveTab === 'atelier-live') {
      currentPageId = 'hero-atelier-live';
      currentPageLabel = 'Atelier Live';
      currentPageIcon = <Table2 className="h-3.5 w-3.5" />;
    } else if (heroActiveTab === 'atelier-pratique') {
      currentPageId = 'hero-atelier-pratique';
      currentPageLabel = 'Atelier pratique';
      currentPageIcon = <Terminal className="h-3.5 w-3.5" />;
    } else {
      currentPageId = 'hero-presentation';
      currentPageLabel = 'Présentation';
      currentPageIcon = <Presentation className="h-3.5 w-3.5" />;
    }
  } else if (interfaceMode) {
    currentPageId = 'interface';
    currentPageLabel = 'Guide Interface';
    currentPageIcon = <Monitor className="h-3.5 w-3.5" />;
  } else if (examenBlancCiaMode) {
    currentPageId = 'examen-blanc-cia';
    currentPageLabel = 'Examen Blanc CIA';
    currentPageIcon = <Timer className="h-3.5 w-3.5" />;
  } else if (dashboardCiaMode) {
    currentPageId = 'dashboard-cia';
    currentPageLabel = 'Dashboard CIA';
    currentPageIcon = <BarChart3 className="h-3.5 w-3.5" />;
  } else if (examenCiaMode) {
    if (ciaSubMode === 'dynamique') {
      currentPageId = 'examen-cia-dynamique';
      currentPageLabel = 'E-CIA · Dynamique';
      currentPageIcon = <Radio className="h-3.5 w-3.5" />;
    } else if (ciaStaticSection === 'video-login') {
      currentPageId = 'examen-cia-video-login';
      currentPageLabel = 'E-CIA · Vidéos (Login)';
      currentPageIcon = <Video className="h-3.5 w-3.5" />;
    } else {
      currentPageId = 'examen-cia-statique';
      currentPageLabel = 'E-CIA · Statique';
      currentPageIcon = <Award className="h-3.5 w-3.5" />;
    }
  } else if (etudeCasMode) {
    currentPageId = 'etude-cas';
    currentPageLabel = 'Études de cas';
    currentPageIcon = <BookOpenCheck className="h-3.5 w-3.5" />;
  } else if (faqMode) {
    currentPageId = 'faq';
    currentPageLabel = 'Manuel FAQ';
    currentPageIcon = <HelpCircle className="h-3.5 w-3.5" />;
  } else if (qcmMode) {
    currentPageId = 'qcm';
    currentPageLabel = 'QCM & Évaluation';
    currentPageIcon = <ClipboardCheck className="h-3.5 w-3.5" />;
  } else if (notesMode) {
    currentPageId = 'notes';
    currentPageLabel = 'Mes Notes';
    currentPageIcon = <StickyNote className="h-3.5 w-3.5" />;
  } else if (selectedSoftwareId) {
    currentPageId = `software:${selectedSoftwareId}`;
    currentPageLabel = activeSoftwareMeta?.shortName ?? 'Logiciel';
    currentPageIcon = <Layers className="h-3.5 w-3.5" />;
  } else if (activeChapter !== 'sommaire') {
    currentPageId = `chapter:${activeChapter}`;
    currentPageLabel = activeChapterMeta?.shortTitle ?? 'Chapitre';
    currentPageIcon =
      activeChapter === 'atelier' ? (
        <Terminal className="h-3.5 w-3.5" />
      ) : (
        <BookOpen className="h-3.5 w-3.5" />
      );
  }

  const navigationContextValue: AppNavigationContextValue = {
    currentPageId,
    currentPageLabel,
    activeManualSectionId: mapStateToManualSectionId({
      heroOpen,
      heroActiveTab,
      interfaceMode,
      examenBlancCiaMode,
      dashboardCiaMode,
      notesMode,
      examenCiaMode,
      etudeCasMode,
      faqMode,
      qcmMode,
      selectedSoftwareId,
      activeChapter,
      demoOpen,
    }),
    openHeroTab: (tab) => {
      setHeroActiveTab(tab);
      setHeroNavRequest({
        slideIndex: 0,
        openExplorer: false,
        initialTab: tab,
        nonce: Date.now() + Math.random(),
      });
      setHeroOpen(true);
      notifySectionSync(tab === 'atelier-pratique' ? 'atelier_pratique_n8n' : 'page_hero_ateliers');
    },
    goToChapter: (id, initialSlideIndex) => {
      handleSelectChapter(id, initialSlideIndex);
    },
    goToSoftware: (id) => {
      handleSelectSoftware(id);
    },
    goToInterface: (initialSlideIndex) => {
      handleSelectInterface(initialSlideIndex);
    },
    goToExamenCia: (
      subMode = 'statique',
      openSlides = subMode === 'statique',
      staticSection = 'cours-qcm'
    ) => {
      handleSelectExamenCia(null, openSlides, subMode, staticSection);
    },
    goToExamenBlancCia: (openSlides = true) => {
      handleSelectExamenBlancCia(openSlides);
    },
    goToDashboardCia: () => {
      handleSelectDashboardCia();
    },
    goToEtudeCas: (openSlides = true) => {
      handleSelectEtudeCas(null, openSlides);
    },
    goToFaq: (openSlides = true) => {
      handleSelectFaq(null, openSlides);
    },
    goToQcm: (moduleIndex = 0, openSlides = true) => {
      handleSelectQcm(moduleIndex, openSlides);
    },
    goToNotes: () => {
      handleSelectNotes();
    },
    goToManualSection: (nextId) => {
      lastAppliedSectionRef.current = nextId;
      applySectionPreset(nextId);
      onSelectSection?.(nextId);
    },
    onExitManual: onBackToScenarios,
  };

  const navigateTargetRef = useRef<(target: DemoNavigationTarget) => void>(() => {});
  navigateTargetRef.current = (target: DemoNavigationTarget) => {
    if (target.type === 'hero') {
      setHeroActiveTab(target.tab);
      setHeroNavRequest({
        slideIndex: 0,
        openExplorer: Boolean(target.explorer),
        initialTab: target.tab,
        nonce: Date.now() + Math.random(),
      });
      setHeroOpen(true);
    } else if (target.type === 'chapter') {
      handleSelectChapter(target.chapterId, target.slideIndex);
    } else if (target.type === 'software') {
      handleSelectSoftware(target.softwareId);
    } else if (target.type === 'interface') {
      handleSelectInterface(target.slideIndex);
    } else if (target.type === 'examen-cia') {
      handleSelectExamenCia(null, target.openSlides ?? true, target.subMode);
    } else if (target.type === 'etude-cas') {
      handleSelectEtudeCas(null, target.openSlides ?? false);
    } else if (target.type === 'faq') {
      handleSelectFaq(null, target.openSlides ?? false);
    } else if (target.type === 'qcm') {
      handleSelectQcm(0, target.openSlides ?? false);
    }
  };

  const dispatchDemoNavigation = useCallback((target: DemoNavigationTarget) => {
    navigateTargetRef.current(target);
  }, []);

  useEffect(() => {
    registerNavigateHandler(dispatchDemoNavigation);
    return () => registerNavigateHandler(null);
  }, [registerNavigateHandler, dispatchDemoNavigation]);

  return (
    <AppNavigationContext.Provider value={navigationContextValue}>
      <div
        ref={rootRef}
        className={`manual-onboarding-root relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F1F5F9] text-slate-900 shadow-lg transition-colors ${
          theme === 'dark' ? 'theme-dark' : ''
        } ${isFullscreen ? 'fixed inset-0 z-[120] rounded-none border-0' : ''}`}
      >
        {/* Top Onboarding Manual Navigation Bar (always visible inside 04. Besoins) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3 py-2 backdrop-blur-xs sm:px-4">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {compactHeaderLabel !== '' && (
              <button
                type="button"
                onClick={onBackToScenarios}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000]/40 hover:bg-rose-50 hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{compactHeaderLabel || 'Scénarios (04. Besoins)'}</span>
              </button>
            )}

            <PageNavigationTabs
              variant="default"
              compact
              tabs={[
                {
                  id: currentPageId,
                  label: currentPageLabel,
                  icon: currentPageIcon,
                  active: true,
                },
              ]}
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => openDemo()}
              title="Lancer la visite guidée interactive (Product Demo Tour)"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                demoOpen
                  ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#8B0000]/40 hover:bg-rose-50/50 hover:text-[#8B0000]'
              }`}
            >
              <Compass className="h-3.5 w-3.5 text-[#8B0000]" />
              <span className="hidden sm:inline">Product Demo</span>
            </button>

            <ThemePickerPopover variant="header" />

            <ToolsMenuButton variant="default" compact />

            <button
              type="button"
              onClick={toggleFullscreenManual}
              title={isFullscreen ? 'Quitter le plein écran' : 'Afficher en plein écran'}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden md:inline">
                {isFullscreen ? 'Réduire' : 'Plein écran'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Ouvrir le sommaire des chapitres"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Bounded Interactive Stage: captures fixed inset-0 companion overlays inside 04. Besoins */}
        <div
          ref={stageRef}
          className={`manual-onboarding-stage w-full overflow-y-auto bg-[#F1F5F9] ${
            isFullscreen
              ? 'h-[calc(100vh-49px)]'
              : compactEmbedded
                ? 'manual-onboarding-embedded h-[480px] min-h-[380px]'
                : 'manual-onboarding-embedded h-[calc(100vh-205px)] min-h-[640px]'
          }`}
        >
          {dashboardCiaMode && !interfaceMode && !examenBlancCiaMode ? (
            <main data-demo-id="page-dashboard-cia" className="min-h-full w-full">
              <DashboardCiaView />
            </main>
          ) : (
            <>
              {/* Mobile Sommaire Drawer */}
              {mobileMenuOpen && (
                <div className="border-b border-slate-200 bg-white px-4 py-4 lg:hidden">
                  <div className="mb-3 border-b border-slate-100 pb-3">
                    <p className="mb-1.5 px-3 text-[11px] font-semibold text-slate-500">
                      Interface logicielle
                    </p>
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => handleSelectInterface()}
                        className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                          interfaceMode
                            ? 'bg-[#8B0000] text-white'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Monitor className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">Présentation &amp; Guide interface</span>
                      </button>
                      <div className="grid grid-cols-2 gap-1 pl-2">
                        {INTERFACE_TOPICS.map((topic) => (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => handleSelectInterface(topic.slideIndex)}
                            className={`truncate rounded-md px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors ${
                              interfaceMode && slideOpen && activeSlideIndex === topic.slideIndex
                                ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {topic.code} · {topic.shortTitle}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      1. Sommaire du manuel ({completedCount}/{trainingChapters.length} validés)
                    </span>
                    {completedCount > 0 && (
                      <button
                        type="button"
                        onClick={handleResetProgress}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#8B0000]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Réinitialiser</span>
                      </button>
                    )}
                  </div>
                  <div className="space-y-1">
                    {CHAPTERS.map((chap) => {
                      const isActive =
                        !interfaceMode &&
                        !examenCiaMode &&
                        !examenBlancCiaMode &&
                        !dashboardCiaMode &&
                        !etudeCasMode &&
                        !faqMode &&
                        !qcmMode &&
                        !notesMode &&
                        activeChapter === chap.id &&
                        !(chap.id === 'sommaire' && selectedSoftwareId !== null);
                      const isDone = completedChapters.includes(chap.id);
                      return (
                        <button
                          key={chap.id}
                          type="button"
                          onClick={() => handleSelectChapter(chap.id)}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-[#8B0000] text-white'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="truncate">
                            {chap.number}. {chap.shortTitle}
                          </span>
                          {chap.id !== 'sommaire' && isDone && (
                            <CheckCircle2
                              className={`h-4 w-4 shrink-0 ${
                                isActive ? 'text-white' : 'text-emerald-700'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <p className="mb-1.5 px-3 text-[11px] font-semibold text-slate-500">
                      Logiciels &amp; Vidéos
                    </p>
                    <div className="grid grid-cols-2 gap-1">
                      {SUITE_SOFTWARES.map((sw) => {
                        const isSelected =
                          !interfaceMode &&
                          !examenCiaMode &&
                          !examenBlancCiaMode &&
                          !dashboardCiaMode &&
                          !etudeCasMode &&
                          !faqMode &&
                          !qcmMode &&
                          !notesMode &&
                          activeChapter === 'sommaire' &&
                          selectedSoftwareId === sw.id;
                        return (
                          <button
                            key={sw.id}
                            type="button"
                            onClick={() => handleSelectSoftware(sw.id)}
                            className={`flex items-center justify-between gap-1.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                              isSelected
                                ? 'bg-[#8B0000] text-white'
                                : 'text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="truncate">{sw.shortName}</span>
                            {sw.videos.length > 0 && (
                              <span className="font-mono text-[10px] tabular-nums opacity-80">
                                {sw.videos.length}v
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* 3-Column Shell */}
              <div
                className={`mx-auto flex flex-col gap-5 px-4 py-5 sm:px-5 lg:flex-row lg:items-start ${
                  isFullscreen ? 'max-w-none' : 'max-w-[1440px]'
                }`}
              >
                {!(examenBlancCiaMode && !interfaceMode) && (
                  <aside className="hidden w-56 shrink-0 xl:w-60 lg:block">
                    <div className="sticky top-4 space-y-4">
                      <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-700">Progression</span>
                          <span className="font-mono text-xs font-bold text-[#8B0000] tabular-nums">
                            {completedCount} / {trainingChapters.length}
                          </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#8B0000] transition-all duration-300"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                          <span className="tabular-nums">{progressPercent} % complété</span>
                          {completedCount > 0 && (
                            <button
                              type="button"
                              onClick={handleResetProgress}
                              className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-[#8B0000]"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>Réinitialiser</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <nav
                        aria-label="Sommaire des chapitres"
                        className="rounded-xl border border-slate-200 bg-white p-2.5"
                      >
                        {/* Interface logicielle */}
                        <div className="mb-2 border-b border-slate-100 pb-2">
                          <button
                            type="button"
                            onClick={() => toggleSidebarSection('interface')}
                            aria-expanded={openSidebarSections.interface}
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                          >
                            <span className="truncate">Interface logicielle</span>
                            {openSidebarSections.interface ? (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            )}
                          </button>
                          {openSidebarSections.interface && (
                            <div className="mt-1 space-y-0.5">
                              <button
                                type="button"
                                onClick={() => handleSelectInterface()}
                                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                                  interfaceMode
                                    ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                              >
                                <Monitor
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    interfaceMode ? 'text-[#8B0000]' : 'text-slate-400'
                                  }`}
                                />
                                <span className="truncate text-xs">Présentation &amp; Guide</span>
                              </button>
                              <div className="mt-1 ml-3 space-y-0.5 border-l border-slate-200 pl-2">
                                {INTERFACE_TOPICS.map((topic) => {
                                  const isTopicSlideActive =
                                    interfaceMode && slideOpen && activeSlideIndex === topic.slideIndex;
                                  return (
                                    <button
                                      key={topic.id}
                                      type="button"
                                      onClick={() => handleSelectInterface(topic.slideIndex)}
                                      className={`flex w-full items-center gap-1.5 rounded px-2 py-1 text-left text-[11px] transition-colors ${
                                        isTopicSlideActive
                                          ? 'bg-rose-50/80 font-semibold text-[#8B0000]'
                                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                      }`}
                                    >
                                      <span className="font-mono text-[10px] font-semibold text-slate-400 tabular-nums">
                                        {topic.code}
                                      </span>
                                      <span className="truncate">{topic.shortTitle}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Sommaire Formation */}
                        <div>
                          <button
                            type="button"
                            onClick={() => toggleSidebarSection('sommaire')}
                            aria-expanded={openSidebarSections.sommaire}
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                          >
                            <span className="truncate">Sommaire formation</span>
                            {openSidebarSections.sommaire ? (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            )}
                          </button>
                          {openSidebarSections.sommaire && (
                            <div className="mt-1 space-y-0.5">
                              {CHAPTERS.map((chap) => {
                                const isActive =
                                  !interfaceMode &&
                                  !examenCiaMode &&
                                  !examenBlancCiaMode &&
                                  !dashboardCiaMode &&
                                  !etudeCasMode &&
                                  !faqMode &&
                                  !qcmMode &&
                                  !notesMode &&
                                  activeChapter === chap.id &&
                                  !(chap.id === 'sommaire' && selectedSoftwareId !== null);
                                const isDone = completedChapters.includes(chap.id);
                                return (
                                  <button
                                    key={chap.id}
                                    type="button"
                                    onClick={() => handleSelectChapter(chap.id)}
                                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                      isActive
                                        ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                  >
                                    <span className="truncate">
                                      <span className="mr-1.5 font-mono text-[10px] font-semibold text-slate-400 tabular-nums">
                                        {chap.number}.
                                      </span>
                                      {chap.shortTitle}
                                    </span>
                                    {chap.id !== 'sommaire' ? (
                                      isDone ? (
                                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                                      ) : (
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-200" />
                                      )
                                    ) : null}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Logiciels & Vidéos */}
                        <div className="mt-2 border-t border-slate-100 pt-2">
                          <button
                            type="button"
                            onClick={() => toggleSidebarSection('logiciels')}
                            aria-expanded={openSidebarSections.logiciels}
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                          >
                            <span className="truncate">Logiciels &amp; Vidéos</span>
                            {openSidebarSections.logiciels ? (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            )}
                          </button>
                          {openSidebarSections.logiciels && (
                            <div className="mt-1 space-y-0.5">
                              {SUITE_SOFTWARES.map((sw) => {
                                const isSelected =
                                  !interfaceMode &&
                                  !examenCiaMode &&
                                  !examenBlancCiaMode &&
                                  !dashboardCiaMode &&
                                  !etudeCasMode &&
                                  !faqMode &&
                                  !qcmMode &&
                                  !notesMode &&
                                  activeChapter === 'sommaire' &&
                                  selectedSoftwareId === sw.id;
                                return (
                                  <button
                                    key={sw.id}
                                    type="button"
                                    onClick={() => handleSelectSoftware(sw.id)}
                                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                      isSelected
                                        ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                  >
                                    <span className="truncate">{sw.shortName}</span>
                                    {sw.videos.length > 0 && (
                                      <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                                        {sw.videos.length}v
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* E-CIA EXAM */}
                        <div className="mt-2 border-t border-slate-100 pt-2">
                          <button
                            type="button"
                            onClick={() => toggleSidebarSection('examenCia')}
                            aria-expanded={openSidebarSections.examenCia}
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                          >
                            <span className="truncate">E-CIA EXAM</span>
                            {openSidebarSections.examenCia ? (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            )}
                          </button>
                          {openSidebarSections.examenCia && (
                            <div className="mt-1 space-y-1">
                              <button
                                type="button"
                                onClick={() => handleSelectExamenCia(null, true, 'statique', 'cours-qcm')}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  examenCiaMode && ciaSubMode === 'statique' && ciaStaticSection === 'cours-qcm'
                                    ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                    : 'text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="truncate">Cours &amp; QCM (Statique)</span>
                                <span className="font-mono text-[10px] text-slate-400">
                                  {EXAMEN_CIA_DATA.total_entries}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSelectExamenCia(null, false, 'dynamique')}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  examenCiaMode && ciaSubMode === 'dynamique'
                                    ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                    : 'text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="truncate">Mode dynamique (n8n)</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSelectExamenCia(null, true, 'statique', 'video-login')}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  examenCiaMode && ciaStaticSection === 'video-login'
                                    ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                    : 'text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="truncate">Vidéos CIA (Login)</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSelectExamenBlancCia(true)}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  examenBlancCiaMode
                                    ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                    : 'text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="truncate">Examen Blanc (125 Q)</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSelectDashboardCia()}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  dashboardCiaMode
                                    ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                    : 'text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="truncate">Dashboard CIA</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSelectNotes()}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  notesMode
                                    ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                    : 'text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="truncate">Mes Notes</span>
                                <span className="font-mono text-[10px] text-slate-400">
                                  {ciaNotes.length}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Études de cas */}
                        <div className="mt-2 border-t border-slate-100 pt-2">
                          <button
                            type="button"
                            onClick={() => toggleSidebarSection('etudesCas')}
                            aria-expanded={openSidebarSections.etudesCas}
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                          >
                            <span className="truncate">Études de cas</span>
                            {openSidebarSections.etudesCas ? (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            )}
                          </button>
                          {openSidebarSections.etudesCas && (
                            <div className="mt-1 space-y-0.5">
                              <button
                                type="button"
                                onClick={() => handleSelectEtudeCas(null)}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  etudeCasMode && selectedEtudeCasSoftwareId === null
                                    ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                    : 'text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="truncate">Toutes ({TOTAL_ETUDE_CAS})</span>
                              </button>
                              {ETUDE_CAS_DATA.softwares.map((sw) => (
                                <button
                                  key={sw.id}
                                  type="button"
                                  onClick={() => handleSelectEtudeCas(sw.id)}
                                  className={`flex w-full items-center justify-between gap-1.5 rounded px-2 py-1 text-left text-[11px] transition-colors ${
                                    etudeCasMode && selectedEtudeCasSoftwareId === sw.id
                                      ? 'bg-rose-50/80 font-semibold text-[#8B0000]'
                                      : 'text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  <span className="truncate">{sw.logiciel}</span>
                                  <span className="font-mono text-[10px] text-slate-400">
                                    {sw.cases.length}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Manuel FAQ */}
                        <div className="mt-2 border-t border-slate-100 pt-2">
                          <button
                            type="button"
                            onClick={() => toggleSidebarSection('faq')}
                            aria-expanded={openSidebarSections.faq}
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                          >
                            <span className="truncate">Manuel FAQ</span>
                            {openSidebarSections.faq ? (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            )}
                          </button>
                          {openSidebarSections.faq && (
                            <div className="mt-1 space-y-0.5">
                              <button
                                type="button"
                                onClick={() => handleSelectFaq(null)}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  faqMode && selectedFaqDomain === null
                                    ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                    : 'text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="truncate">Top 100 Q&amp;R</span>
                              </button>
                              {FAQ_MANUAL_DATA.domaines.map((dom) => (
                                <button
                                  key={dom.domaine_numero}
                                  type="button"
                                  onClick={() => handleSelectFaq(dom.domaine_numero)}
                                  className={`flex w-full items-center justify-between gap-1.5 rounded px-2 py-1 text-left text-[11px] transition-colors ${
                                    faqMode && selectedFaqDomain === dom.domaine_numero
                                      ? 'bg-rose-50/80 font-semibold text-[#8B0000]'
                                      : 'text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  <span className="truncate">
                                    {String(dom.domaine_numero).padStart(2, '0')} ·{' '}
                                    {getFaqDomainShortTitle(dom.domaine_numero, dom.titre)}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* QCM & Évaluation */}
                        <div className="mt-2 border-t border-slate-100 pt-2">
                          <button
                            type="button"
                            onClick={() => toggleSidebarSection('qcm')}
                            aria-expanded={openSidebarSections.qcm}
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                          >
                            <span className="truncate">QCM &amp; Évaluation</span>
                            {openSidebarSections.qcm ? (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            )}
                          </button>
                          {openSidebarSections.qcm && (
                            <div className="mt-1 space-y-0.5">
                              <button
                                type="button"
                                onClick={() => handleSelectQcm(0, true)}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  qcmMode
                                    ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                    : 'text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="truncate">Tous ({TOTAL_QCM_QUESTIONS})</span>
                              </button>
                              {QCM_MODULES.map((mod, idx) => (
                                <button
                                  key={mod.id}
                                  type="button"
                                  onClick={() => handleSelectQcm(idx, true)}
                                  className={`flex w-full items-center justify-between gap-1.5 rounded px-2 py-1 text-left text-[11px] transition-colors ${
                                    qcmMode && activeQcmModuleIndex === idx
                                      ? 'bg-rose-50/80 font-semibold text-[#8B0000]'
                                      : 'text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  <span className="truncate">
                                    {mod.numero} · {mod.shortTitle}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </nav>
                    </div>
                  </aside>
                )}

                {/* Center Axis */}
                <main
                  data-demo-id={
                    interfaceMode
                      ? 'page-interface'
                      : examenBlancCiaMode
                        ? 'page-examen-blanc-cia'
                        : dashboardCiaMode
                          ? 'page-dashboard-cia'
                          : examenCiaMode
                            ? 'page-examen-cia'
                            : etudeCasMode
                              ? 'page-etude-cas'
                              : faqMode
                                ? 'page-faq'
                                : qcmMode
                                  ? 'page-qcm'
                                  : notesMode
                                    ? 'page-notes'
                                    : 'page-sommaire'
                  }
                  className="min-w-0 flex-1"
                >
                  {interfaceMode && (
                    <InterfaceView
                      onGoToSommaire={() => handleSelectChapter('sommaire')}
                      onOpenLightbox={setLightboxAsset}
                      slideOpen={slideOpen}
                      activeSlideIndex={activeSlideIndex}
                      onOpenSlide={handleOpenSlide}
                      onCloseSlide={() => setSlideOpen(false)}
                      onChangeSlide={setActiveSlideIndex}
                    />
                  )}
                  {examenBlancCiaMode && !interfaceMode && (
                    <ExamenBlancCiaView
                      slideOpen={slideOpen}
                      onOpenSlide={() => setSlideOpen(true)}
                      onCloseSlide={() => setSlideOpen(false)}
                      theme={theme}
                    />
                  )}
                  {examenCiaMode && !interfaceMode && !examenBlancCiaMode && !dashboardCiaMode && (
                    <ExamenCiaView
                      ciaSubMode={ciaSubMode}
                      onSelectCiaSubMode={(mode) => {
                        setCiaSubMode(mode);
                        if (mode === 'dynamique') {
                          setSlideOpen(false);
                        }
                      }}
                      staticSection={ciaStaticSection}
                      onSelectStaticSection={(sec) => {
                        setCiaStaticSection(sec);
                        setSlideOpen(sec === 'examen-blanc' || sec === 'video-login');
                      }}
                      selectedGroupId={selectedExamenCiaGroupId}
                      onSelectGroupId={setSelectedExamenCiaGroupId}
                      slideOpen={slideOpen}
                      onOpenSlide={() => setSlideOpen(true)}
                      onCloseSlide={() => setSlideOpen(false)}
                      theme={theme}
                      onToggleTheme={handleToggleTheme}
                    />
                  )}
                  {etudeCasMode &&
                    !interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode && (
                      <EtudeCasView
                        selectedSoftwareId={selectedEtudeCasSoftwareId}
                        onSelectSoftwareId={setSelectedEtudeCasSoftwareId}
                        slideOpen={slideOpen}
                        onOpenSlide={() => setSlideOpen(true)}
                        onCloseSlide={() => setSlideOpen(false)}
                        onOpenAtelier={() => handleSelectChapter('atelier')}
                        theme={theme}
                        onToggleTheme={handleToggleTheme}
                      />
                    )}
                  {faqMode &&
                    !interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode && (
                      <FaqView
                        selectedDomain={selectedFaqDomain}
                        onSelectDomain={setSelectedFaqDomain}
                        slideOpen={slideOpen}
                        onOpenSlide={() => setSlideOpen(true)}
                        onCloseSlide={() => setSlideOpen(false)}
                        onOpenAtelier={() => handleSelectChapter('atelier')}
                        theme={theme}
                        onToggleTheme={handleToggleTheme}
                      />
                    )}
                  {qcmMode &&
                    !interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode &&
                    !faqMode && (
                      <QcmView
                        activeModuleIndex={activeQcmModuleIndex}
                        onSelectModule={setActiveQcmModuleIndex}
                        slideOpen={slideOpen}
                        onOpenSlide={(idx) => {
                          setActiveQcmModuleIndex(idx);
                          setSlideOpen(true);
                        }}
                        onCloseSlide={() => setSlideOpen(false)}
                        onOpenAtelier={() => handleSelectChapter('atelier')}
                        theme={theme}
                        onToggleTheme={handleToggleTheme}
                      />
                    )}
                  {notesMode &&
                    !interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode &&
                    !faqMode &&
                    !qcmMode && <NotesView />}
                  {!interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode &&
                    !faqMode &&
                    !qcmMode &&
                    !notesMode &&
                    activeChapter === 'sommaire' &&
                    selectedSoftwareId && (
                      <SoftwareDetailView
                        softwareId={selectedSoftwareId}
                        onSelectSoftware={handleSelectSoftware}
                        onBackToSommaire={() => {
                          setSelectedSoftwareId(null);
                          notifySectionSync('navigation_shell_outils');
                        }}
                        onOpenLightbox={setLightboxAsset}
                        onOpenAtelier={() => handleSelectChapter('atelier')}
                      />
                    )}
                  {!interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode &&
                    !faqMode &&
                    !qcmMode &&
                    !notesMode &&
                    activeChapter === 'sommaire' &&
                    !selectedSoftwareId && (
                      <SommaireView
                        completedChapters={completedChapters}
                        onToggleComplete={handleToggleComplete}
                        onSelectChapter={handleSelectChapter}
                        onSelectSoftware={handleSelectSoftware}
                        onOpenLightbox={setLightboxAsset}
                        slideOpen={slideOpen}
                        activeSlideIndex={activeSlideIndex}
                        onOpenSlide={handleOpenSlide}
                        onCloseSlide={() => setSlideOpen(false)}
                        onChangeSlide={setActiveSlideIndex}
                      />
                    )}
                  {!interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode &&
                    !faqMode &&
                    !qcmMode &&
                    !notesMode &&
                    activeChapter === 'suite' && (
                      <SuiteView
                        onSelectChapter={handleSelectChapter}
                        onOpenLightbox={setLightboxAsset}
                        onMarkCompleted={handleMarkCompleted}
                        onToggleComplete={handleToggleComplete}
                        isCompleted={completedChapters.includes('suite')}
                        slideOpen={slideOpen}
                        activeSlideIndex={activeSlideIndex}
                        onOpenSlide={handleOpenSlide}
                        onCloseSlide={() => setSlideOpen(false)}
                        onChangeSlide={setActiveSlideIndex}
                      />
                    )}
                  {!interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode &&
                    !faqMode &&
                    !qcmMode &&
                    !notesMode &&
                    activeChapter === 'demarrer' && (
                      <DemarrerView
                        onSelectChapter={handleSelectChapter}
                        onOpenLightbox={setLightboxAsset}
                        onMarkCompleted={handleMarkCompleted}
                        onToggleComplete={handleToggleComplete}
                        isCompleted={completedChapters.includes('demarrer')}
                        slideOpen={slideOpen}
                        activeSlideIndex={activeSlideIndex}
                        onOpenSlide={handleOpenSlide}
                        onCloseSlide={() => setSlideOpen(false)}
                        onChangeSlide={setActiveSlideIndex}
                      />
                    )}
                  {!interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode &&
                    !faqMode &&
                    !qcmMode &&
                    !notesMode &&
                    activeChapter === 'commandes' && (
                      <CommandesView
                        onSelectChapter={handleSelectChapter}
                        onMarkCompleted={handleMarkCompleted}
                        onToggleComplete={handleToggleComplete}
                        isCompleted={completedChapters.includes('commandes')}
                        slideOpen={slideOpen}
                        activeSlideIndex={activeSlideIndex}
                        onOpenSlide={handleOpenSlide}
                        onCloseSlide={() => setSlideOpen(false)}
                        onChangeSlide={setActiveSlideIndex}
                      />
                    )}
                  {!interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode &&
                    !faqMode &&
                    !qcmMode &&
                    !notesMode &&
                    activeChapter === 'parcours' && (
                      <ParcoursView
                        onSelectChapter={handleSelectChapter}
                        onOpenLightbox={setLightboxAsset}
                        onMarkCompleted={handleMarkCompleted}
                        onToggleComplete={handleToggleComplete}
                        isCompleted={completedChapters.includes('parcours')}
                        slideOpen={slideOpen}
                        activeSlideIndex={activeSlideIndex}
                        onOpenSlide={handleOpenSlide}
                        onCloseSlide={() => setSlideOpen(false)}
                        onChangeSlide={setActiveSlideIndex}
                      />
                    )}
                  {!interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode &&
                    !faqMode &&
                    !qcmMode &&
                    !notesMode &&
                    activeChapter === 'revision' && (
                      <RevisionView
                        onSelectChapter={handleSelectChapter}
                        onOpenLightbox={setLightboxAsset}
                        onMarkCompleted={handleMarkCompleted}
                        onToggleComplete={handleToggleComplete}
                        isCompleted={completedChapters.includes('revision')}
                        slideOpen={slideOpen}
                        activeSlideIndex={activeSlideIndex}
                        onOpenSlide={handleOpenSlide}
                        onCloseSlide={() => setSlideOpen(false)}
                        onChangeSlide={setActiveSlideIndex}
                      />
                    )}
                  {!interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode &&
                    !faqMode &&
                    !qcmMode &&
                    !notesMode &&
                    activeChapter === 'perfectionnement' && (
                      <AllerPlusLoinView
                        onSelectChapter={handleSelectChapter}
                        onOpenLightbox={setLightboxAsset}
                        onMarkCompleted={handleMarkCompleted}
                        onToggleComplete={handleToggleComplete}
                        isCompleted={completedChapters.includes('perfectionnement')}
                        slideOpen={slideOpen}
                        activeSlideIndex={activeSlideIndex}
                        onOpenSlide={handleOpenSlide}
                        onCloseSlide={() => setSlideOpen(false)}
                        onChangeSlide={setActiveSlideIndex}
                      />
                    )}
                  {!interfaceMode &&
                    !examenCiaMode &&
                    !examenBlancCiaMode &&
                    !dashboardCiaMode &&
                    !etudeCasMode &&
                    !faqMode &&
                    !qcmMode &&
                    !notesMode &&
                    activeChapter === 'atelier' && (
                      <AtelierView
                        onMarkCompleted={handleMarkCompleted}
                        onToggleComplete={handleToggleComplete}
                        isCompleted={completedChapters.includes('atelier')}
                        isDark={theme === 'dark'}
                        slideOpen={slideOpen}
                        activeSlideIndex={activeSlideIndex}
                        onOpenSlide={handleOpenSlide}
                        onCloseSlide={() => setSlideOpen(false)}
                        onChangeSlide={setActiveSlideIndex}
                        onOpenHeroSoftware={handleOpenHeroSoftware}
                      />
                    )}
                </main>

                {/* Right Sidebar */}
                {!(examenBlancCiaMode && !interfaceMode) && (
                  <div
                    data-demo-id="comp-keyinfo-sidebar"
                    className="w-full shrink-0 lg:sticky lg:top-4 lg:w-72 xl:w-80"
                  >
                    <KeyInfoSidebar />
                  </div>
                )}
              </div>
            </>
          )}

          {/* Modals & Hero Overlay bounded inside stage */}
          <ScreenshotViewerModal
            asset={lightboxAsset}
            onClose={() => setLightboxAsset(null)}
          />

          {heroOpen && (
            <PageHeroOverlay
              isOpen={heroOpen}
              theme={theme}
              onToggleTheme={handleToggleTheme}
              navigationRequest={heroNavRequest}
              onTabChange={(nextTab) => {
                setHeroActiveTab(nextTab);
                notifySectionSync(
                  nextTab === 'atelier-pratique'
                    ? 'atelier_pratique_n8n'
                    : 'page_hero_ateliers'
                );
              }}
              onClose={() => {
                setHeroOpen(false);
                setHeroNavRequest(null);
                notifySectionSync('navigation_shell_outils');
              }}
            />
          )}

          <YouTubeLibraryModal />
          <SwitchSettingsModal />
          <CiaNoteModal />

          {recorderNotice && (
            <div
              data-recorder-ignore="true"
              className="fixed right-4 bottom-4 z-[80] flex max-w-md items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-800 shadow-xl"
            >
              <Film className="h-4 w-4 shrink-0 text-[#8B0000]" />
              <span className="flex-1 leading-snug">{recorderNotice}</span>
              <button
                type="button"
                onClick={() => {
                  clearNotice();
                  setLibraryOpen(true);
                }}
                className="rounded-md bg-[#8B0000] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#700000] whitespace-nowrap shrink-0"
              >
                Voir
              </button>
              <button
                type="button"
                onClick={clearNotice}
                aria-label="Fermer la notification"
                className="rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Outside transformed stage so viewport getBoundingClientRect() aligns accurately */}
        {!compactEmbedded && <GeminiLiveDock />}
        <ProductDemoOverlay />
      </div>
    </AppNavigationContext.Provider>
  );
}

export function OnboardingManualWorkspace(props: OnboardingManualWorkspaceProps) {
  return (
    <OnboardingErrorBoundary onReset={props.onBackToScenarios}>
      <ThemeProvider initialPolarity={props.initialPolarity ?? 'light'}>
        <ScreenRecorderProvider>
          <CiaToolboxProvider>
            <AtelierProvider>
              <GeminiLiveProvider>
                <ProductDemoProvider>
                  <OnboardingManualInner {...props} />
                </ProductDemoProvider>
              </GeminiLiveProvider>
            </AtelierProvider>
          </CiaToolboxProvider>
        </ScreenRecorderProvider>
      </ThemeProvider>
    </OnboardingErrorBoundary>
  );
}

export default OnboardingManualWorkspace;
