import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpenCheck,
  Check,
  ChevronDown,
  Compass,
  ClipboardCheck,
  HelpCircle,
  Home,
  Monitor,
  Presentation,
  Radio,
  StickyNote,
  Table2,
  Terminal,
  Timer,
  Video,
} from 'lucide-react';
import { AppMainPageId, useAppNavigation } from '../contexts/AppNavigationContext';

export interface PageTabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  active?: boolean;
  onClick?: () => void;
}

interface PageNavigationTabsProps {
  tabs: PageTabItem[];
  variant?: 'overlay' | 'default';
  compact?: boolean;
  alignMenu?: 'left' | 'right';
}

interface MainPageDestination {
  id: AppMainPageId;
  label: string;
  hint: string;
  icon: ReactNode;
  action: () => void;
}

export function PageNavigationTabs({
  tabs,
  variant = 'overlay',
  compact = false,
  alignMenu = 'left',
}: PageNavigationTabsProps) {
  const nav = useAppNavigation();
  const [navOpen, setNavOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!navOpen) return;
    const handleMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setNavOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setNavOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [navOpen]);

  const isOverlay = variant === 'overlay';

  const mainDestinations: MainPageDestination[] = nav
    ? [
        {
          id: 'hero-presentation',
          label: 'Page Hero · Présentation',
          hint: 'Suite E-audit & démos',
          icon: <Presentation className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.openHeroTab('presentation'),
        },
        {
          id: 'hero-atelier-live',
          label: 'Atelier Live',
          hint: 'Tables & menu contextuel',
          icon: <Table2 className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.openHeroTab('atelier-live'),
        },
        {
          id: 'hero-atelier-pratique',
          label: 'Atelier pratique',
          hint: 'Chat & exécution n8n',
          icon: <Terminal className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.openHeroTab('atelier-pratique'),
        },
        {
          id: 'sommaire',
          label: 'Accueil & Sommaire',
          hint: 'Vue générale du manuel',
          icon: <Home className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.goToChapter('sommaire'),
        },
        {
          id: 'interface',
          label: 'Guide Interface',
          hint: 'Boutons & espace de travail',
          icon: <Monitor className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.goToInterface(),
        },
        {
          id: 'examen-cia-statique',
          label: 'E-CIA EXAM · Statique',
          hint: 'Fiches de cours & QCM CIA',
          icon: <Award className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.goToExamenCia('statique', true),
        },
        {
          id: 'examen-cia-dynamique',
          label: 'E-CIA EXAM · Dynamique',
          hint: 'Flux temps réel API n8n',
          icon: <Radio className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.goToExamenCia('dynamique', false),
        },
        {
          id: 'examen-cia-video-login',
          label: 'E-CIA EXAM · Vidéos (Page Login)',
          hint: 'Ouvrir la page Login Vidéo CIA',
          icon: <Video className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.goToExamenCia('statique', true, 'video-login'),
        },
        {
          id: 'examen-blanc-cia',
          label: 'Examen Blanc CIA',
          hint: 'Partie 1 · 125 Q · 2 h 30',
          icon: <Timer className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.goToExamenBlancCia(true),
        },
        {
          id: 'dashboard-cia',
          label: 'Dashboard CIA & Toolbox',
          hint: 'Métriques par activité, partie, chapitre',
          icon: <BarChart3 className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.goToDashboardCia(),
        },
        {
          id: 'etude-cas',
          label: 'Études de cas · Commandes',
          hint: 'Cas pratiques par logiciel',
          icon: <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.goToEtudeCas(true),
        },
        {
          id: 'faq',
          label: 'Manuel FAQ (Top 100)',
          hint: '10 domaines de réponses',
          icon: <HelpCircle className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.goToFaq(true),
        },
        {
          id: 'qcm',
          label: 'QCM & Évaluation',
          hint: 'Modules en liste unique',
          icon: <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.goToQcm(0, true),
        },
        {
          id: 'notes',
          label: 'Mes Notes',
          hint: 'Notes de cours, QCM & filtres',
          icon: <StickyNote className="h-3.5 w-3.5 shrink-0" />,
          action: () => nav.goToNotes(),
        },
      ]
    : [];

  const runAndClose = (fn: () => void) => {
    setNavOpen(false);
    fn();
  };

  return (
    <div ref={containerRef} className="relative inline-flex max-w-full">
      <div
        role="tablist"
        aria-label="Navigation des pages"
        data-demo-id="comp-header-nav"
        className={`inline-flex flex-wrap items-center gap-1 rounded-lg border p-1 ${
          isOverlay
            ? 'border-[#2c2c2c] bg-[#1e1e1e]'
            : 'border-slate-200 bg-slate-100'
        }`}
      >
        {tabs.map((tab) => {
          const isActive = Boolean(tab.active) && !navOpen;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={Boolean(tab.active)}
              data-demo-id={tab.active ? 'sub-nav-tab-active' : undefined}
              onClick={() => {
                setNavOpen(false);
                tab.onClick?.();
              }}
              className={`inline-flex items-center gap-1.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 ${
                compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
              } ${
                tab.onClick ? 'cursor-pointer' : 'cursor-default'
              } ${
                isActive
                  ? isOverlay
                    ? 'bg-[#ec4899] text-white'
                    : 'bg-[#8B0000] text-white shadow-xs'
                  : tab.active && navOpen
                    ? isOverlay
                      ? 'bg-[#2c2c2c] text-[#f5f5f5]'
                      : 'bg-white text-slate-900 shadow-xs'
                    : isOverlay
                      ? 'text-[#d4d4d4] hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}

        {nav && (
          <button
            type="button"
            role="tab"
            aria-expanded={navOpen}
            aria-haspopup="menu"
            data-demo-id="btn-nav-dropdown"
            onClick={() => setNavOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
            } ${
              navOpen
                ? isOverlay
                  ? 'bg-[#ec4899] text-white'
                  : 'bg-[#8B0000] text-white shadow-xs'
                : isOverlay
                  ? 'text-[#d4d4d4] hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
            <span>Navigation</span>
            <ChevronDown
              className={`h-3 w-3 transition-transform ${navOpen ? 'rotate-180' : ''}`}
            />
          </button>
        )}
      </div>

      {navOpen && nav && (
        <div
          role="menu"
          aria-label="Accéder aux autres pages principales"
          className={`absolute top-full z-[90] mt-1.5 w-76 max-w-[90vw] max-h-[75vh] overflow-y-auto rounded-xl border p-1.5 shadow-2xl ${
            alignMenu === 'right' ? 'right-0' : 'left-0'
          } ${
            isOverlay
              ? 'border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5]'
              : 'border-slate-200 bg-white text-slate-800 ring-1 ring-slate-900/10'
          }`}
        >
          <div
            className={`px-2.5 py-1.5 text-[10.5px] font-bold tracking-wider uppercase ${
              isOverlay ? 'text-[#a8a8a8]' : 'text-slate-400'
            }`}
          >
            Pages principales
          </div>

          <div className="flex flex-col gap-0.5">
            {mainDestinations.map((item) => {
              const isCurrent = nav.currentPageId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => runAndClose(item.action)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? isOverlay
                        ? 'bg-[#ec4899]/15 text-white'
                        : 'bg-rose-50 text-[#8B0000]'
                      : isOverlay
                        ? 'text-[#f5f5f5] hover:bg-[#2c2c2c]'
                        : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={
                        isCurrent
                          ? isOverlay
                            ? 'text-[#ec4899]'
                            : 'text-[#8B0000]'
                          : isOverlay
                            ? 'text-[#a8a8a8]'
                            : 'text-slate-500'
                      }
                    >
                      {item.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold">
                        {item.label}
                      </span>
                      <span
                        className={`block truncate text-[10.5px] ${
                          isOverlay ? 'text-[#a8a8a8]' : 'text-slate-500'
                        }`}
                      >
                        {item.hint}
                      </span>
                    </span>
                  </span>
                  {isCurrent && (
                    <Check
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isOverlay ? 'text-[#ec4899]' : 'text-[#8B0000]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
