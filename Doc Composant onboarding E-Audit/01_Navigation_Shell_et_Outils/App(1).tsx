import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Compass,
  Film,
  HelpCircle,
  Home,
  Layers,
  Menu,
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
import { ToolsMenuButton } from './components/ToolsMenuButton';
import { YouTubeLibraryModal } from './components/YouTubeLibraryModal';
import {
  AppMainPageId,
  AppNavigationContext,
  AppNavigationContextValue,
} from './contexts/AppNavigationContext';
import { useCiaToolbox } from './contexts/CiaToolboxContext';
import { useProductDemo } from './contexts/ProductDemoContext';
import { useScreenRecorder } from './contexts/ScreenRecorderContext';
import { useTheme } from './contexts/ThemeContext';
import type { DemoNavigationTarget } from './data/productDemoData';
import { ETUDE_CAS_DATA, TOTAL_ETUDE_CAS } from './data/etudeCasData';
import { EXAMEN_CIA_DATA } from './data/examenCiaData';
import { FAQ_MANUAL_DATA, getFaqDomainShortTitle } from './data/faqData';
import { INTERFACE_TOPICS } from './data/interfaceManualData';
import { QCM_MODULES, TOTAL_QCM_QUESTIONS } from './data/qcmData';
import { CHAPTERS, ChapterId, SoftwareId, SUITE_SOFTWARES } from './data/suiteData';

const STORAGE_KEY = 'eaudit_training_completed_chapters_v1';

type SidebarSectionKey =
  | 'interface'
  | 'sommaire'
  | 'logiciels'
  | 'examenCia'
  | 'etudesCas'
  | 'faq'
  | 'qcm';

export default function App() {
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
      const saved = window.localStorage.getItem(STORAGE_KEY);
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
  const [heroOpen, setHeroOpen] = useState(true);
  const [heroActiveTab, setHeroActiveTab] = useState<HeroTab>('presentation');
  const [heroNavRequest, setHeroNavRequest] = useState<HeroNavigationRequest | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { polarity: theme, togglePolarity: handleToggleTheme } = useTheme();
  const { notes: ciaNotes } = useCiaToolbox();
  const {
    openDemo,
    isOpen: demoOpen,
    registerNavigateHandler,
  } = useProductDemo();

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedChapters));
    } catch {
      // Ignore storage errors
    }
  }, [completedChapters]);

  const {
    isFullscreen,
    setLibraryOpen,
    recorderNotice,
    clearNotice,
    updateRecordingContext,
  } = useScreenRecorder();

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

  const handleSelectInterface = (initialSlideIndex?: number) => {
    setInterfaceMode(true);
    setExamenCiaMode(false);
    setExamenBlancCiaMode(false);
    setDashboardCiaMode(false);
    setEtudeCasMode(false);
    setFaqMode(false);
    setQcmMode(false);
    setNotesMode(false);
    setSelectedSoftwareId(null);
    setOpenSidebarSections((prev) => ({ ...prev, interface: true }));
    setActiveSlideIndex(typeof initialSlideIndex === 'number' ? initialSlideIndex : 0);
    setSlideOpen(typeof initialSlideIndex === 'number');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectExamenCia = (
    groupId: string | null = null,
    openSlides = true,
    subMode: CiaSubMode = 'statique',
    staticSection: CiaStaticSection = 'cours-qcm'
  ) => {
    setExamenCiaMode(true);
    setCiaSubMode(subMode);
    setCiaStaticSection(staticSection);
    setExamenBlancCiaMode(false);
    setDashboardCiaMode(false);
    setInterfaceMode(false);
    setEtudeCasMode(false);
    setFaqMode(false);
    setQcmMode(false);
    setNotesMode(false);
    setSelectedExamenCiaGroupId(groupId);
    setSelectedSoftwareId(null);
    setOpenSidebarSections((prev) => ({ ...prev, examenCia: true }));
    setSlideOpen(subMode === 'statique' ? openSlides : false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectExamenBlancCia = (openSlides = true) => {
    setExamenBlancCiaMode(true);
    setDashboardCiaMode(false);
    setExamenCiaMode(false);
    setInterfaceMode(false);
    setEtudeCasMode(false);
    setFaqMode(false);
    setQcmMode(false);
    setNotesMode(false);
    setSelectedSoftwareId(null);
    setOpenSidebarSections((prev) => ({ ...prev, examenCia: true }));
    setSlideOpen(openSlides);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectDashboardCia = () => {
    setDashboardCiaMode(true);
    setExamenBlancCiaMode(false);
    setExamenCiaMode(false);
    setInterfaceMode(false);
    setEtudeCasMode(false);
    setFaqMode(false);
    setQcmMode(false);
    setNotesMode(false);
    setSelectedSoftwareId(null);
    setOpenSidebarSections((prev) => ({ ...prev, examenCia: true }));
    setSlideOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectEtudeCas = (softwareId: string | null = null, openSlides = true) => {
    setEtudeCasMode(true);
    setInterfaceMode(false);
    setExamenCiaMode(false);
    setExamenBlancCiaMode(false);
    setDashboardCiaMode(false);
    setFaqMode(false);
    setQcmMode(false);
    setNotesMode(false);
    setSelectedEtudeCasSoftwareId(softwareId);
    setSelectedSoftwareId(null);
    setOpenSidebarSections((prev) => ({ ...prev, etudesCas: true }));
    setSlideOpen(openSlides);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectFaq = (domainNumber: number | null = null, openSlides = true) => {
    setFaqMode(true);
    setInterfaceMode(false);
    setExamenCiaMode(false);
    setExamenBlancCiaMode(false);
    setDashboardCiaMode(false);
    setEtudeCasMode(false);
    setQcmMode(false);
    setNotesMode(false);
    setSelectedFaqDomain(domainNumber);
    setSelectedSoftwareId(null);
    setOpenSidebarSections((prev) => ({ ...prev, faq: true }));
    setSlideOpen(openSlides);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectQcm = (moduleIndex = 0, openSlides = false) => {
    setQcmMode(true);
    setInterfaceMode(false);
    setExamenCiaMode(false);
    setExamenBlancCiaMode(false);
    setDashboardCiaMode(false);
    setEtudeCasMode(false);
    setFaqMode(false);
    setNotesMode(false);
    setActiveQcmModuleIndex(moduleIndex);
    setSelectedSoftwareId(null);
    setOpenSidebarSections((prev) => ({ ...prev, qcm: true }));
    setSlideOpen(openSlides);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectNotes = () => {
    setNotesMode(true);
    setInterfaceMode(false);
    setExamenCiaMode(false);
    setExamenBlancCiaMode(false);
    setDashboardCiaMode(false);
    setEtudeCasMode(false);
    setFaqMode(false);
    setQcmMode(false);
    setSelectedSoftwareId(null);
    setOpenSidebarSections((prev) => ({ ...prev, examenCia: true }));
    setSlideOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectChapter = (id: ChapterId, initialSlideIndex?: number) => {
    setInterfaceMode(false);
    setExamenCiaMode(false);
    setExamenBlancCiaMode(false);
    setDashboardCiaMode(false);
    setEtudeCasMode(false);
    setFaqMode(false);
    setQcmMode(false);
    setNotesMode(false);
    setActiveChapter(id);
    setSelectedSoftwareId(null);
    setOpenSidebarSections((prev) => ({ ...prev, sommaire: true }));
    const resolvedSlideIndex =
      typeof initialSlideIndex === 'number'
        ? initialSlideIndex
        : id === 'atelier'
          ? 1
          : 0;
    setActiveSlideIndex(resolvedSlideIndex);
    setSlideOpen(id !== 'sommaire' || typeof initialSlideIndex === 'number');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSoftware = (id: SoftwareId) => {
    setInterfaceMode(false);
    setExamenCiaMode(false);
    setExamenBlancCiaMode(false);
    setDashboardCiaMode(false);
    setEtudeCasMode(false);
    setFaqMode(false);
    setQcmMode(false);
    setNotesMode(false);
    setActiveChapter('sommaire');
    setSelectedSoftwareId(id);
    setOpenSidebarSections((prev) => ({ ...prev, logiciels: true }));
    setSlideOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    openHeroTab: (tab) => {
      setHeroActiveTab(tab);
      setHeroNavRequest({
        slideIndex: 0,
        openExplorer: false,
        initialTab: tab,
        nonce: Date.now() + Math.random(),
      });
      setHeroOpen(true);
    },
    goToChapter: (id, initialSlideIndex) => {
      setHeroOpen(false);
      handleSelectChapter(id, initialSlideIndex);
    },
    goToSoftware: (id) => {
      setHeroOpen(false);
      handleSelectSoftware(id);
    },
    goToInterface: (initialSlideIndex) => {
      setHeroOpen(false);
      handleSelectInterface(initialSlideIndex);
    },
    goToExamenCia: (
      subMode = 'statique',
      openSlides = subMode === 'statique',
      staticSection = 'cours-qcm'
    ) => {
      setHeroOpen(false);
      handleSelectExamenCia(null, openSlides, subMode, staticSection);
    },
    goToExamenBlancCia: (openSlides = true) => {
      setHeroOpen(false);
      handleSelectExamenBlancCia(openSlides);
    },
    goToDashboardCia: () => {
      setHeroOpen(false);
      handleSelectDashboardCia();
    },
    goToEtudeCas: (openSlides = true) => {
      setHeroOpen(false);
      handleSelectEtudeCas(null, openSlides);
    },
    goToFaq: (openSlides = true) => {
      setHeroOpen(false);
      handleSelectFaq(null, openSlides);
    },
    goToQcm: (moduleIndex = 0, openSlides = true) => {
      setHeroOpen(false);
      handleSelectQcm(moduleIndex, openSlides);
    },
    goToNotes: () => {
      setHeroOpen(false);
      handleSelectNotes();
    },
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
      setHeroOpen(false);
      handleSelectChapter(target.chapterId, target.slideIndex);
    } else if (target.type === 'software') {
      setHeroOpen(false);
      handleSelectSoftware(target.softwareId);
    } else if (target.type === 'interface') {
      setHeroOpen(false);
      handleSelectInterface(target.slideIndex);
    } else if (target.type === 'examen-cia') {
      setHeroOpen(false);
      handleSelectExamenCia(null, target.openSlides ?? true, target.subMode);
    } else if (target.type === 'etude-cas') {
      setHeroOpen(false);
      handleSelectEtudeCas(null, target.openSlides ?? false);
    } else if (target.type === 'faq') {
      setHeroOpen(false);
      handleSelectFaq(null, target.openSlides ?? false);
    } else if (target.type === 'qcm') {
      setHeroOpen(false);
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
        className={`min-h-screen bg-[#F1F5F9] text-slate-900 transition-colors ${
          theme === 'dark' ? 'theme-dark' : ''
        }`}
      >
        {dashboardCiaMode && !interfaceMode && !examenBlancCiaMode ? (
          <main data-demo-id="page-dashboard-cia" className="min-h-screen w-full">
            <DashboardCiaView />
          </main>
        ) : (
          <>
            {/* Sticky Top Header */}
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
              <div
                className={`mx-auto flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 ${
                  isFullscreen ? 'max-w-none' : 'max-w-[1440px]'
                }`}
              >
                <div className="flex flex-wrap items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleSelectChapter('sommaire')}
                    className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B0000]"
                  >
                    <img
                      src="/assets/aistudio/logo_e4805bde.png"
                      alt="Logo E-audit learning"
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 rounded-lg object-cover shadow-xs"
                    />
                    <span className="text-base font-bold tracking-tight text-slate-900 hidden sm:inline">
                      E-audit learning
                    </span>
                  </button>

                  <PageNavigationTabs
                    variant="default"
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

                <div className="flex items-center gap-2 shrink-0">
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

                  <ToolsMenuButton variant="default" />

                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                    aria-label="Ouvrir le sommaire des chapitres"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
                  >
                    {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </header>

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
              Logiciels & Vidéos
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

          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="mb-1.5 px-3 text-[11px] font-semibold text-slate-500">
              E-CIA EXAM
            </p>
            <div className="space-y-1.5">
              <p className="px-3 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                Mode statique
              </p>
              <button
                type="button"
                onClick={() => handleSelectExamenCia(null, true, 'statique', 'cours-qcm')}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  examenCiaMode &&
                  ciaSubMode === 'statique' &&
                  ciaStaticSection === 'cours-qcm' &&
                  selectedExamenCiaGroupId === null
                    ? 'bg-[#8B0000] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Examen CIA cours integrale</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums opacity-80">
                  {EXAMEN_CIA_DATA.total_entries}
                </span>
              </button>
              <div className="grid grid-cols-2 gap-1 pl-2">
                {EXAMEN_CIA_DATA.groups.map((grp) => (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => handleSelectExamenCia(grp.id, true, 'statique', 'cours-qcm')}
                    className={`truncate rounded-md px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors ${
                      examenCiaMode &&
                      ciaSubMode === 'statique' &&
                      ciaStaticSection === 'cours-qcm' &&
                      selectedExamenCiaGroupId === grp.id
                        ? 'bg-rose-50 font-semibold text-[#8B0000]'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {grp.code} · {grp.shortTitle}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleSelectExamenCia(null, true, 'statique', 'examen-blanc')}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  examenCiaMode &&
                  ciaSubMode === 'statique' &&
                  ciaStaticSection === 'examen-blanc'
                    ? 'bg-[#8B0000] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Timer className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Examen Blanc · Partie 1</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums opacity-80">125</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectExamenCia(null, true, 'statique', 'video-login')}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  examenCiaMode &&
                  ciaSubMode === 'statique' &&
                  ciaStaticSection === 'video-login'
                    ? 'bg-[#8B0000] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Video className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Vidéos CIA (Page Login)</span>
                </span>
              </button>

              <p className="px-3 pt-1.5 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                Mode dynamique
              </p>
              <button
                type="button"
                onClick={() => handleSelectExamenCia(null, false, 'dynamique')}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  examenCiaMode && ciaSubMode === 'dynamique'
                    ? 'bg-[#8B0000] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Radio className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Cours dynamiques (API n8n)</span>
                </span>
                <span className="font-mono text-[10px] opacity-80">n8n</span>
              </button>

              <p className="px-3 pt-1.5 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                Simulation &amp; Toolbox CIA
              </p>
              <button
                type="button"
                onClick={() => handleSelectExamenBlancCia(true)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  examenBlancCiaMode
                    ? 'bg-[#8B0000] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Timer className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Examen Blanc CIA</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums opacity-80">125</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectDashboardCia()}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  dashboardCiaMode
                    ? 'bg-[#8B0000] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <BarChart3 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Dashboard CIA</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectNotes()}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  notesMode
                    ? 'bg-[#8B0000] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <StickyNote className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Mes Notes</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums opacity-80">
                  {ciaNotes.length}
                </span>
              </button>
            </div>
          </div>

          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="mb-1.5 px-3 text-[11px] font-semibold text-slate-500">
              Etude de cas - commandes
            </p>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handleSelectEtudeCas(null)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  etudeCasMode && selectedEtudeCasSoftwareId === null
                    ? 'bg-[#8B0000] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Toutes les études de cas</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums opacity-80">
                  {TOTAL_ETUDE_CAS}
                </span>
              </button>
              <div className="grid grid-cols-2 gap-1 pl-2">
                {ETUDE_CAS_DATA.softwares.map((sw) => (
                  <button
                    key={sw.id}
                    type="button"
                    onClick={() => handleSelectEtudeCas(sw.id)}
                    className={`truncate rounded-md px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors ${
                      etudeCasMode && selectedEtudeCasSoftwareId === sw.id
                        ? 'bg-rose-50 font-semibold text-[#8B0000]'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {String(sw.softwareNumber).padStart(2, '0')} · {sw.logiciel} ({sw.cases.length})
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="mb-1.5 px-3 text-[11px] font-semibold text-slate-500">
              Manuel FAQ
            </p>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handleSelectFaq(null)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  faqMode && selectedFaqDomain === null
                    ? 'bg-[#8B0000] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Top 100 Questions &amp; Réponses</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums opacity-80">100</span>
              </button>
              <div className="grid grid-cols-2 gap-1 pl-2">
                {FAQ_MANUAL_DATA.domaines.map((dom) => (
                  <button
                    key={dom.domaine_numero}
                    type="button"
                    onClick={() => handleSelectFaq(dom.domaine_numero)}
                    className={`truncate rounded-md px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors ${
                      faqMode && selectedFaqDomain === dom.domaine_numero
                        ? 'bg-rose-50 font-semibold text-[#8B0000]'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {String(dom.domaine_numero).padStart(2, '0')} ·{' '}
                    {getFaqDomainShortTitle(dom.domaine_numero, dom.titre)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="mb-1.5 px-3 text-[11px] font-semibold text-slate-500">
              QCM &amp; Évaluation
            </p>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handleSelectQcm(0, true)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  qcmMode
                    ? 'bg-[#8B0000] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">QCM interactifs ({TOTAL_QCM_QUESTIONS} questions)</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums opacity-80">
                  {QCM_MODULES.length}
                </span>
              </button>
              <div className="grid grid-cols-2 gap-1 pl-2">
                {QCM_MODULES.map((mod, idx) => (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleSelectQcm(idx, true)}
                    className={`truncate rounded-md px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors ${
                      qcmMode && activeQcmModuleIndex === idx
                        ? 'bg-rose-50 font-semibold text-[#8B0000]'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {mod.numero} · {mod.shortTitle}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* 3-Column Shell:
          1. Sommaire (Left)
          2. Informations clés (Middle lateral section)
          3. Le cours en lui-même (Right) */}
      <div
        className={`mx-auto flex flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start ${
          isFullscreen ? 'max-w-none' : 'max-w-[1440px]'
        }`}
      >
        {/* Part 1: Left Sommaire Sidebar (hidden on dedicated Examen Blanc CIA page) */}
        {!(examenBlancCiaMode && !interfaceMode) && (
        <aside className="hidden w-56 shrink-0 xl:w-60 lg:block">
          <div className="sticky top-22 space-y-4">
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
              {/* 1. Menu coulissant : Interface logicielle */}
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
                            className={`block w-full truncate rounded px-2 py-1 text-left text-[11px] transition-colors ${
                              isTopicSlideActive
                                ? 'bg-rose-50/80 font-semibold text-[#8B0000]'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                            title={topic.title}
                          >
                            <span className="mr-1 font-mono text-[10px] font-semibold text-slate-400 tabular-nums">
                              {topic.code}
                            </span>
                            <span>{topic.shortTitle}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Menu coulissant : 1. Sommaire du manuel */}
              <div className="mb-2">
                <button
                  type="button"
                  onClick={() => toggleSidebarSection('sommaire')}
                  aria-expanded={openSidebarSections.sommaire}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <span className="truncate">1. Sommaire du manuel</span>
                  {openSidebarSections.sommaire ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  )}
                </button>

                {openSidebarSections.sommaire && (
                  <div className="mt-1 space-y-1">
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
                        <div key={chap.id}>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleSelectChapter(chap.id)}
                              className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                                isActive
                                  ? 'bg-rose-50 font-semibold text-[#8B0000]'
                                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                              }`}
                            >
                              <span className="font-mono text-[11px] font-bold text-slate-400 tabular-nums">
                                {chap.number}
                              </span>
                              <span className="truncate text-xs">{chap.shortTitle}</span>
                            </button>

                            {chap.id !== 'sommaire' && (
                              <button
                                type="button"
                                onClick={() => handleToggleComplete(chap.id)}
                                title={isDone ? 'Marqué comme lu' : 'Marquer ce chapitre comme lu'}
                                aria-label={
                                  isDone
                                    ? `Retirer la validation du chapitre ${chap.shortTitle}`
                                    : `Valider le chapitre ${chap.shortTitle}`
                                }
                                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                              >
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                                ) : (
                                  <Circle className="h-4 w-4" />
                                )}
                              </button>
                            )}
                          </div>

                          {isActive && chap.id !== 'sommaire' && chap.sections.length > 0 && (
                            <div className="mt-1 ml-4 space-y-0.5 border-l border-slate-200 pl-2">
                              {chap.sections.map((sec) => (
                                <button
                                  key={sec.code + sec.slideIndex}
                                  type="button"
                                  onClick={() => handleSelectChapter(chap.id, sec.slideIndex)}
                                  className={`block w-full truncate rounded px-2 py-1 text-left text-[11px] transition-colors ${
                                    slideOpen && activeSlideIndex === sec.slideIndex
                                      ? 'bg-rose-50/80 font-semibold text-[#8B0000]'
                                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                  }`}
                                  title={`${sec.code} ${sec.title}`}
                                >
                                  <span className="mr-1 font-mono text-[10px] font-semibold text-slate-400 tabular-nums">
                                    {sec.code}
                                  </span>
                                  <span>{sec.title}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 3. Menu coulissant : Logiciels & Vidéos */}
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
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                            isSelected
                              ? 'bg-rose-50 font-semibold text-[#8B0000]'
                              : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <Video
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isSelected ? 'text-[#8B0000]' : 'text-slate-400'
                              }`}
                            />
                            <span className="truncate text-xs">{sw.shortName}</span>
                          </span>
                          {sw.videos.length > 0 && (
                            <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                              {sw.videos.length}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 4. Menu coulissant : E-CIA EXAM après Logiciels & Vidéos */}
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
                  <div className="mt-1 space-y-2">
                    {/* Section 1 : Mode statique */}
                    <div className="space-y-0.5">
                      <p className="px-2.5 pt-0.5 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                        Mode statique
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSelectExamenCia(null, true, 'statique', 'cours-qcm')}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          examenCiaMode &&
                          ciaSubMode === 'statique' &&
                          ciaStaticSection === 'cours-qcm' &&
                          selectedExamenCiaGroupId === null
                            ? 'bg-rose-50 font-semibold text-[#8B0000]'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Award
                            className={`h-3.5 w-3.5 shrink-0 ${
                              examenCiaMode &&
                              ciaSubMode === 'statique' &&
                              ciaStaticSection === 'cours-qcm'
                                ? 'text-[#8B0000]'
                                : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate text-xs">Examen CIA cours integrale</span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                          {EXAMEN_CIA_DATA.total_entries}
                        </span>
                      </button>

                      <div className="mt-1 ml-3 space-y-0.5 border-l border-slate-200 pl-2">
                        {EXAMEN_CIA_DATA.groups.map((grp) => {
                          const isGrpActive =
                            examenCiaMode &&
                            ciaSubMode === 'statique' &&
                            ciaStaticSection === 'cours-qcm' &&
                            selectedExamenCiaGroupId === grp.id;
                          return (
                            <button
                              key={grp.id}
                              type="button"
                              onClick={() =>
                                handleSelectExamenCia(grp.id, true, 'statique', 'cours-qcm')
                              }
                              className={`flex w-full items-center justify-between gap-1.5 rounded px-2 py-1 text-left text-[11px] transition-colors ${
                                isGrpActive
                                  ? 'bg-rose-50/80 font-semibold text-[#8B0000]'
                                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                              }`}
                              title={`${grp.code} — ${grp.title} (${grp.plageCodes})`}
                            >
                              <span className="truncate">
                                <span className="mr-1 font-mono text-[10px] font-semibold text-slate-400 tabular-nums">
                                  {grp.code}
                                </span>
                                <span>{grp.shortTitle}</span>
                              </span>
                              <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                                {grp.entries.length}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleSelectExamenCia(null, true, 'statique', 'examen-blanc')
                        }
                        className={`mt-1 flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          examenCiaMode &&
                          ciaSubMode === 'statique' &&
                          ciaStaticSection === 'examen-blanc'
                            ? 'bg-rose-50 font-semibold text-[#8B0000]'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Timer
                            className={`h-3.5 w-3.5 shrink-0 ${
                              examenCiaMode &&
                              ciaSubMode === 'statique' &&
                              ciaStaticSection === 'examen-blanc'
                                ? 'text-[#8B0000]'
                                : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate text-xs">Examen Blanc · Partie 1</span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                          125
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleSelectExamenCia(null, true, 'statique', 'video-login')
                        }
                        className={`mt-0.5 flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          examenCiaMode &&
                          ciaSubMode === 'statique' &&
                          ciaStaticSection === 'video-login'
                            ? 'bg-rose-50 font-semibold text-[#8B0000]'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Video
                            className={`h-3.5 w-3.5 shrink-0 ${
                              examenCiaMode &&
                              ciaSubMode === 'statique' &&
                              ciaStaticSection === 'video-login'
                                ? 'text-[#8B0000]'
                                : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate text-xs">Vidéos CIA (Page Login)</span>
                        </span>
                      </button>
                    </div>

                    {/* Section 2 : Mode dynamique (Endpoint API n8n) */}
                    <div className="border-t border-slate-100 pt-1.5 space-y-0.5">
                      <p className="px-2.5 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                        Mode dynamique
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSelectExamenCia(null, false, 'dynamique')}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          examenCiaMode && ciaSubMode === 'dynamique'
                            ? 'bg-rose-50 font-semibold text-[#8B0000]'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Radio
                            className={`h-3.5 w-3.5 shrink-0 ${
                              examenCiaMode && ciaSubMode === 'dynamique'
                                ? 'text-[#8B0000]'
                                : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate text-xs">Cours dynamiques (API n8n)</span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-slate-400">
                          n8n
                        </span>
                      </button>
                    </div>

                    {/* Section 3 : Examen Blanc & Dashboard CIA */}
                    <div className="border-t border-slate-100 pt-1.5 space-y-0.5">
                      <p className="px-2.5 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                        Simulation &amp; Toolbox
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSelectExamenBlancCia(true)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          examenBlancCiaMode
                            ? 'bg-rose-50 font-semibold text-[#8B0000]'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Timer
                            className={`h-3.5 w-3.5 shrink-0 ${
                              examenBlancCiaMode ? 'text-[#8B0000]' : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate text-xs">Examen Blanc CIA</span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                          125
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectDashboardCia()}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          dashboardCiaMode
                            ? 'bg-rose-50 font-semibold text-[#8B0000]'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <BarChart3
                            className={`h-3.5 w-3.5 shrink-0 ${
                              dashboardCiaMode ? 'text-[#8B0000]' : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate text-xs">Dashboard CIA</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectNotes()}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          notesMode
                            ? 'bg-rose-50 font-semibold text-[#8B0000]'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <StickyNote
                            className={`h-3.5 w-3.5 shrink-0 ${
                              notesMode ? 'text-[#8B0000]' : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate text-xs">Mes Notes</span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                          {ciaNotes.length}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Menu coulissant : Etude de cas - commandes après Logiciels & Vidéos */}
              <div className="mt-2 border-t border-slate-100 pt-2">
                <button
                  type="button"
                  onClick={() => toggleSidebarSection('etudesCas')}
                  aria-expanded={openSidebarSections.etudesCas}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <span className="truncate">Etude de cas - commandes</span>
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
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                        etudeCasMode && selectedEtudeCasSoftwareId === null
                          ? 'bg-rose-50 font-semibold text-[#8B0000]'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <BookOpenCheck
                          className={`h-3.5 w-3.5 shrink-0 ${
                            etudeCasMode ? 'text-[#8B0000]' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate text-xs">Par logiciel</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                        {TOTAL_ETUDE_CAS}
                      </span>
                    </button>

                    <div className="mt-1 ml-3 space-y-0.5 border-l border-slate-200 pl-2">
                      {ETUDE_CAS_DATA.softwares.map((sw) => {
                        const isSwActive =
                          etudeCasMode && selectedEtudeCasSoftwareId === sw.id;
                        return (
                          <button
                            key={sw.id}
                            type="button"
                            onClick={() => handleSelectEtudeCas(sw.id)}
                            className={`flex w-full items-center justify-between gap-1.5 rounded px-2 py-1 text-left text-[11px] transition-colors ${
                              isSwActive
                                ? 'bg-rose-50/80 font-semibold text-[#8B0000]'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                            title={sw.subtitle}
                          >
                            <span className="truncate">
                              <span className="mr-1 font-mono text-[10px] font-semibold text-slate-400 tabular-nums">
                                {String(sw.softwareNumber).padStart(2, '0')}
                              </span>
                              <span>{sw.logiciel}</span>
                            </span>
                            <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                              {sw.cases.length}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Menu coulissant : Manuel FAQ après Logiciels & Vidéos */}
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
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                        faqMode
                          ? 'bg-rose-50 font-semibold text-[#8B0000]'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <HelpCircle
                          className={`h-3.5 w-3.5 shrink-0 ${
                            faqMode ? 'text-[#8B0000]' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate text-xs">Top 100 Q&amp;R</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                        100
                      </span>
                    </button>

                    <div className="mt-1 ml-3 space-y-0.5 border-l border-slate-200 pl-2">
                      {FAQ_MANUAL_DATA.domaines.map((dom) => {
                        const isDomainActive = faqMode && selectedFaqDomain === dom.domaine_numero;
                        return (
                          <button
                            key={dom.domaine_numero}
                            type="button"
                            onClick={() => handleSelectFaq(dom.domaine_numero)}
                            className={`flex w-full items-center justify-between gap-1.5 rounded px-2 py-1 text-left text-[11px] transition-colors ${
                              isDomainActive
                                ? 'bg-rose-50/80 font-semibold text-[#8B0000]'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                            title={`${dom.titre} (${dom.plage_questions})`}
                          >
                            <span className="truncate">
                              <span className="mr-1 font-mono text-[10px] font-semibold text-slate-400 tabular-nums">
                                {String(dom.domaine_numero).padStart(2, '0')}
                              </span>
                              <span>{getFaqDomainShortTitle(dom.domaine_numero, dom.titre)}</span>
                            </span>
                            <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                              {dom.questions.length}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 5. Menu coulissant : QCM & Évaluation */}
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
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                        qcmMode
                          ? 'bg-rose-50 font-semibold text-[#8B0000]'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <ClipboardCheck
                          className={`h-3.5 w-3.5 shrink-0 ${
                            qcmMode ? 'text-[#8B0000]' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate text-xs">Tous les QCM</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                        {TOTAL_QCM_QUESTIONS}
                      </span>
                    </button>

                    <div className="mt-1 ml-3 space-y-0.5 border-l border-slate-200 pl-2">
                      {QCM_MODULES.map((mod, idx) => {
                        const isModActive = qcmMode && activeQcmModuleIndex === idx;
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            onClick={() => handleSelectQcm(idx, true)}
                            className={`flex w-full items-center justify-between gap-1.5 rounded px-2 py-1 text-left text-[11px] transition-colors ${
                              isModActive
                                ? 'bg-rose-50/80 font-semibold text-[#8B0000]'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                            title={mod.title}
                          >
                            <span className="truncate">
                              <span className="mr-1 font-mono text-[10px] font-semibold text-slate-400 tabular-nums">
                                {mod.numero}
                              </span>
                              <span>{mod.shortTitle}</span>
                            </span>
                            <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                              {mod.questions.length}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

            </nav>
          </div>
        </aside>
        )}

        {/* Part 2: Center Main Axis — Interface, FAQ, QCM, Sommaire, Cours ou Logiciel */}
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
          {dashboardCiaMode && !interfaceMode && !examenBlancCiaMode && (
            <DashboardCiaView />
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
                onBackToSommaire={() => setSelectedSoftwareId(null)}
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

        {/* Part 3: Right Lateral Axis — Informations clés (hidden on dedicated Examen Blanc CIA page) */}
        {!(examenBlancCiaMode && !interfaceMode) && (
        <div
          data-demo-id="comp-keyinfo-sidebar"
          className="w-full shrink-0 lg:sticky lg:top-22 lg:w-72 xl:w-80"
        >
          <KeyInfoSidebar />
        </div>
        )}
      </div>
          </>
        )}

      {/* Screenshot Lightbox Modal */}
      <ScreenshotViewerModal
        asset={lightboxAsset}
        onClose={() => setLightboxAsset(null)}
      />

      {/* Page Hero d'accueil */}
      {heroOpen && (
        <PageHeroOverlay
          isOpen={heroOpen}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          navigationRequest={heroNavRequest}
          onTabChange={setHeroActiveTab}
          onClose={() => {
            setHeroOpen(false);
            setHeroNavRequest(null);
          }}
        />
      )}

      {/* Vidéothèque YouTube Screen Recorder */}
      <YouTubeLibraryModal />

      {/* Paramètres des switchs des menus coulissants */}
      <SwitchSettingsModal />

      {/* Modale globale de prise de notes (Cours, QCM, Examen Blanc) */}
      <CiaNoteModal />

      {/* Panneau de discussion en direct Gemini Live */}
      <GeminiLiveDock />

      {/* Product Demo Tour Overlay */}
      <ProductDemoOverlay />

      {/* Notification non intrusive de classement vidéo */}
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
    </AppNavigationContext.Provider>
  );
}
