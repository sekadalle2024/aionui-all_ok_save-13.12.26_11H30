import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Crosshair,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LayoutPanelLeft,
  LayoutPanelTop,
  Link2,
  MousePointerClick,
  PanelLeft,
  PanelRight,
  Search,
  Sparkles,
  Table2,
  UserCheck,
  Workflow,
  X,
  ZoomIn,
} from 'lucide-react';
import { DemoDockPosition, useProductDemo } from '../contexts/ProductDemoContext';
import {
  DemoTargetRole,
  PRODUCT_DEMO_CATEGORIES,
  PRODUCT_DEMO_ITEMS,
  PRODUCT_DEMO_MAP,
  ProductDemoCategoryId,
  ProductDemoItem,
} from '../data/productDemoData';

const DEMO_TARGET_ROLES: DemoTargetRole[] = [
  'Responsable audit interne',
  'Chef de mission audit interne',
  'Auditeur interne senior',
  'Directeur de l’audit interne',
  'Manager audit groupe',
  'Responsable service inspection',
];

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

interface HoverInspectTarget {
  demoId: string;
  rect: SpotlightRect;
  title: string;
}

function measureElementRect(el: HTMLElement): SpotlightRect | null {
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return null;
  if (r.bottom < 0 || r.right < 0 || r.top > window.innerHeight || r.left > window.innerWidth) {
    return null;
  }
  return {
    top: r.top,
    left: r.left,
    width: r.width,
    height: r.height,
    right: r.right,
    bottom: r.bottom,
  };
}

function findBestVisibleTarget(demoId: string): HTMLElement | null {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>(`[data-demo-id="${demoId}"]`)
  );
  if (nodes.length === 0) return null;

  let best: HTMLElement | null = null;
  let bestScore = -1;

  for (const node of nodes) {
    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      continue;
    }
    const r = node.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) continue;
    const score = r.width * r.height;
    if (score > bestScore) {
      bestScore = score;
      best = node;
    }
  }
  return best;
}

export function ProductDemoOverlay() {
  const {
    isOpen,
    activeItemId,
    activeItem,
    activeIndex,
    totalItems,
    dockPosition,
    sidebarOpen,
    pickMode,
    closeDemo,
    selectItem,
    nextItem,
    prevItem,
    setDockPosition,
    toggleSidebar,
    togglePickMode,
  } = useProductDemo();

  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null);
  const [hoverInspect, setHoverInspect] = useState<HoverInspectTarget | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | DemoTargetRole>('all');
  const [copiedCmdId, setCopiedCmdId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [zoomedImage, setZoomedImage] = useState<{ url: string; caption: string } | null>(null);
  const [openCategories, setOpenCategories] = useState<Record<ProductDemoCategoryId, boolean>>({
    pages: true,
    'composants-principaux': true,
    'composants-speciaux': true,
    workflow: true,
    'etapes-mission': true,
  });
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    nom: true,
    description: true,
    pourquoi: false,
    fonctionnement: false,
    exemple: true,
    tables: true,
    workflow: true,
    correlation: true,
  });

  // Reset sensible section expansion whenever user changes item
  useEffect(() => {
    if (!isOpen) return;
    setOpenSections({
      nom: true,
      description: true,
      pourquoi: false,
      fonctionnement: false,
      exemple: true,
      tables: true,
      workflow: true,
      correlation: true,
    });
    setZoomedImage(null);
  }, [isOpen, activeItemId]);

  const handleCopyCommand = useCallback((cmdKey: string, text: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedCmdId(cmdKey);
    window.setTimeout(() => {
      setCopiedCmdId((prev) => (prev === cmdKey ? null : prev));
    }, 2000);
  }, []);

  // Measure target DOM element smoothly
  const refreshSpotlight = useCallback(() => {
    if (!isOpen || activeItem.isPage) {
      setSpotlightRect(null);
      return;
    }
    const target = findBestVisibleTarget(activeItem.demoSelectorId);
    if (!target) {
      setSpotlightRect(null);
      return;
    }
    setSpotlightRect(measureElementRect(target));
  }, [isOpen, activeItem.isPage, activeItem.demoSelectorId]);

  useEffect(() => {
    if (!isOpen || activeItem.isPage) {
      setSpotlightRect(null);
      return;
    }

    const scrollTimer = window.setTimeout(() => {
      const target = findBestVisibleTarget(activeItem.demoSelectorId);
      if (target) {
        const rect = target.getBoundingClientRect();
        const isInView =
          rect.top >= 16 &&
          rect.bottom <= window.innerHeight - 16 &&
          rect.left >= 16 &&
          rect.right <= window.innerWidth - 16;
        if (!isInView) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        }
      }
      refreshSpotlight();
    }, 110);

    let rafId = 0;
    const scheduleMeasure = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(refreshSpotlight);
    };

    window.addEventListener('resize', scheduleMeasure);
    window.addEventListener('scroll', scheduleMeasure, true);
    const intervalId = window.setInterval(refreshSpotlight, 350);

    return () => {
      window.clearTimeout(scrollTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('scroll', scheduleMeasure, true);
      window.clearInterval(intervalId);
    };
  }, [isOpen, activeItem.isPage, activeItem.demoSelectorId, refreshSpotlight]);

  // Keyboard navigation when Product Demo is open
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (zoomedImage) {
          setZoomedImage(null);
        } else {
          closeDemo();
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextItem();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevItem();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, zoomedImage, closeDemo, nextItem, prevItem]);

  // Click-to-inspect ("par défaut cliquer sur un élément désiré")
  useEffect(() => {
    if (!isOpen || !pickMode) {
      setHoverInspect(null);
      return;
    }

    const findInteractiveDemoAncestor = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof HTMLElement)) return null;
      if (target.closest('[data-demo-ui="true"]')) return null;
      return target.closest<HTMLElement>('[data-demo-id]');
    };

    const handleMouseMove = (e: MouseEvent) => {
      const el = findInteractiveDemoAncestor(e.target);
      if (!el) {
        setHoverInspect(null);
        return;
      }
      const demoId = el.getAttribute('data-demo-id');
      if (!demoId || !PRODUCT_DEMO_MAP[demoId]) {
        setHoverInspect(null);
        return;
      }
      const rect = measureElementRect(el);
      if (!rect) {
        setHoverInspect(null);
        return;
      }
      setHoverInspect({
        demoId,
        rect,
        title: PRODUCT_DEMO_MAP[demoId].title,
      });
    };

    const handleCaptureClick = (e: MouseEvent) => {
      const el = findInteractiveDemoAncestor(e.target);
      if (!el) return;
      const demoId = el.getAttribute('data-demo-id');
      if (!demoId || !PRODUCT_DEMO_MAP[demoId]) return;

      e.preventDefault();
      e.stopPropagation();
      selectItem(demoId, { navigate: false });
      setHoverInspect(null);
    };

    document.addEventListener('mousemove', handleMouseMove, true);
    document.addEventListener('click', handleCaptureClick, true);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove, true);
      document.removeEventListener('click', handleCaptureClick, true);
    };
  }, [isOpen, pickMode, selectItem]);

  // Filter items for Left Sommaire sidebar (supports keyword + persona/role + West African city search)
  const filteredByCategory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const map: Record<ProductDemoCategoryId, ProductDemoItem[]> = {
      pages: [],
      'composants-principaux': [],
      'composants-speciaux': [],
      workflow: [],
      'etapes-mission': [],
    };
    for (const item of PRODUCT_DEMO_ITEMS) {
      if (roleFilter !== 'all' && item.practicalExample?.role !== roleFilter) {
        continue;
      }
      if (q) {
        const ex = item.practicalExample;
        const hay = `${item.title} ${item.subtitle} ${item.subGroupLabel} ${item.softwareBadge ?? ''} ${item.hierarchyPath} ${ex?.role ?? ''} ${ex?.cityCountry ?? ''} ${ex?.personaName ?? ''} ${ex?.scenario ?? ''} ${ex?.commandSample ?? ''}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      map[item.categoryId].push(item);
    }
    return map;
  }, [searchQuery, roleFilter]);

  const totalFilteredCount = useMemo(
    () =>
      Object.values(filteredByCategory).reduce((sum, list) => sum + list.length, 0),
    [filteredByCategory]
  );

  if (!isOpen) return null;

  // Blur cutout coordinates (not applied if activeItem.isPage === true!)
  const shouldBlurBackground = !activeItem.isPage;
  const pad = 8;
  const cut = spotlightRect
    ? {
        top: Math.max(0, spotlightRect.top - pad),
        left: Math.max(0, spotlightRect.left - pad),
        right: Math.min(window.innerWidth, spotlightRect.right + pad),
        bottom: Math.min(window.innerHeight, spotlightRect.bottom + pad),
      }
    : null;

  // Compute drawer positioning class to never collide with Left Sommaire sidebar
  const getDrawerClassName = (pos: DemoDockPosition): string => {
    if (pos === 'top') {
      return sidebarOpen
        ? 'fixed top-4 right-4 left-4 lg:left-[316px] lg:right-4 mx-auto max-w-[740px] min-h-[38vh] max-h-[60vh]'
        : 'fixed top-4 left-1/2 -translate-x-1/2 w-[min(94vw,740px)] min-h-[38vh] max-h-[60vh]';
    }
    if (pos === 'left') {
      return sidebarOpen
        ? 'fixed top-1/2 -translate-y-1/2 left-4 lg:left-[316px] w-[min(92vw,390px)] lg:w-[25vw] min-w-[300px] max-w-[430px] min-h-[52vh] max-h-[74vh]'
        : 'fixed top-1/2 -translate-y-1/2 left-4 w-[min(92vw,390px)] lg:w-[25vw] min-w-[300px] max-w-[430px] min-h-[52vh] max-h-[74vh]';
    }
    // default 'right'
    return 'fixed top-1/2 -translate-y-1/2 right-4 w-[min(92vw,390px)] lg:w-[25vw] min-w-[300px] max-w-[430px] min-h-[52vh] max-h-[74vh]';
  };

  const toggleSection = (secId: string) => {
    setOpenSections((prev) => ({ ...prev, [secId]: !prev[secId] }));
  };

  const expandAllSections = () => {
    const next: Record<string, boolean> = {};
    for (const sec of activeItem.accordionSections) {
      next[sec.id] = true;
    }
    setOpenSections(next);
  };

  const collapseAllSections = () => {
    const next: Record<string, boolean> = {};
    for (const sec of activeItem.accordionSections) {
      next[sec.id] = sec.id === 'nom';
    }
    setOpenSections(next);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-[110]">
      {/* 1. Selective Backdrop Blur (ONLY when !activeItem.isPage) */}
      {shouldBlurBackground && cut && (
        <>
          {/* Top strip */}
          <div
            aria-hidden="true"
            style={{ top: 0, left: 0, right: 0, height: `${cut.top}px` }}
            className="pointer-events-none fixed z-[110] bg-slate-950/50 backdrop-blur-[5px] transition-all duration-200"
          />
          {/* Bottom strip */}
          <div
            aria-hidden="true"
            style={{ top: `${cut.bottom}px`, left: 0, right: 0, bottom: 0 }}
            className="pointer-events-none fixed z-[110] bg-slate-950/50 backdrop-blur-[5px] transition-all duration-200"
          />
          {/* Left strip */}
          <div
            aria-hidden="true"
            style={{
              top: `${cut.top}px`,
              left: 0,
              width: `${cut.left}px`,
              height: `${Math.max(0, cut.bottom - cut.top)}px`,
            }}
            className="pointer-events-none fixed z-[110] bg-slate-950/50 backdrop-blur-[5px] transition-all duration-200"
          />
          {/* Right strip */}
          <div
            aria-hidden="true"
            style={{
              top: `${cut.top}px`,
              left: `${cut.right}px`,
              right: 0,
              height: `${Math.max(0, cut.bottom - cut.top)}px`,
            }}
            className="pointer-events-none fixed z-[110] bg-slate-950/50 backdrop-blur-[5px] transition-all duration-200"
          />
          {/* Crisp Spotlight Frame around presented element */}
          <div
            aria-hidden="true"
            style={{
              top: `${cut.top}px`,
              left: `${cut.left}px`,
              width: `${Math.max(0, cut.right - cut.left)}px`,
              height: `${Math.max(0, cut.bottom - cut.top)}px`,
            }}
            className="pointer-events-none fixed z-[111] rounded-xl ring-2 ring-[#ec4899] ring-offset-2 ring-offset-transparent shadow-[0_0_0_1px_rgba(255,255,255,0.28)] transition-all duration-200"
          >
            <div className="absolute -top-7 left-0 inline-flex items-center gap-1.5 rounded-md bg-[#7f1d1d] px-2.5 py-1 text-[11px] font-semibold text-white shadow-md">
              <Sparkles className="h-3 w-3 text-rose-200" />
              <span className="max-w-[260px] truncate">{activeItem.title}</span>
            </div>
          </div>
        </>
      )}

      {/* Full backdrop blur + crisp unblurred Spotlight Preview card when element isn't mounted live on screen */}
      {shouldBlurBackground && !cut && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[110] bg-slate-950/55 backdrop-blur-[5px]"
          />
          <div
            data-demo-ui="true"
            className={`pointer-events-auto fixed top-1/2 -translate-y-1/2 z-[112] hidden md:flex flex-col rounded-2xl border border-slate-700/80 bg-white/98 text-slate-900 shadow-2xl overflow-hidden max-w-[430px] w-[30vw] ${
              dockPosition === 'left'
                ? 'right-8'
                : sidebarOpen
                  ? 'left-[324px]'
                  : 'left-10'
            }`}
          >
            <div className="flex items-center justify-between gap-2 bg-[#7f1d1d] px-4 py-3 text-white">
              <div className="flex items-center gap-2 min-w-0">
                {activeItem.categoryId === 'workflow' ? (
                  <Workflow className="h-4 w-4 shrink-0 text-rose-200" />
                ) : (
                  <Table2 className="h-4 w-4 shrink-0 text-rose-200" />
                )}
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold">{activeItem.title}</div>
                  <div className="truncate text-[10.5px] text-rose-200">
                    {activeItem.hierarchyPath}
                  </div>
                </div>
              </div>
            </div>
            <div className="p-4 space-y-3 text-xs max-h-[68vh] overflow-y-auto">
              <p className="leading-relaxed text-slate-600">{activeItem.subtitle}</p>
              {activeItem.practicalExample && (
                <div className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-3 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10.5px] font-semibold text-[#7a0e1a]">
                    <span>{activeItem.practicalExample.role}</span>
                    <span className="text-rose-300">·</span>
                    <span className="text-slate-600 font-medium">
                      {activeItem.practicalExample.cityCountry}
                    </span>
                    <span className="text-rose-300">·</span>
                    <span className="text-slate-800">{activeItem.practicalExample.personaName}</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-700">
                    {activeItem.practicalExample.scenario}
                  </p>
                </div>
              )}
              {activeItem.accordionSections
                .filter((s) => s.kind === 'tables' || s.kind === 'workflow')
                .map((sec) => (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5"
                  >
                    <div className="font-semibold text-slate-800">{sec.title}</div>
                    {sec.bullets && (
                      <ul className="space-y-1 text-[11px] text-slate-600">
                        {sec.bullets.map((b, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B0000]" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </>
      )}

      {/* Hover Inspector Box for Pick Mode */}
      {pickMode && hoverInspect && hoverInspect.demoId !== activeItem.demoSelectorId && (
        <div
          aria-hidden="true"
          style={{
            top: `${hoverInspect.rect.top - 3}px`,
            left: `${hoverInspect.rect.left - 3}px`,
            width: `${hoverInspect.rect.width + 6}px`,
            height: `${hoverInspect.rect.height + 6}px`,
          }}
          className="pointer-events-none fixed z-[113] rounded-lg border-2 border-dashed border-amber-400 bg-amber-400/10"
        >
          <span className="absolute -top-6 left-0 rounded bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-amber-300 shadow whitespace-nowrap">
            Cliquer pour expliquer · {hoverInspect.title}
          </span>
        </div>
      )}

      {/* 2. Left Hierarchical Sommaire Sidebar (Modélisé sur DEMO_B) */}
      {sidebarOpen && (
        <aside
          data-demo-ui="true"
          aria-label="Sommaire du Product Demo Tour"
          className="pointer-events-auto fixed top-3 bottom-3 left-3 z-[115] flex w-[285px] max-w-[82vw] flex-col overflow-hidden rounded-2xl border border-[#2c2c2c] bg-[#161616] text-[#f5f5f5] shadow-2xl"
        >
          {/* Sidebar Header */}
          <div className="flex items-center justify-between gap-2 border-b border-[#2c2c2c] bg-[#1b1b1b] px-3.5 py-3">
            <div className="flex items-center gap-2 min-w-0">
              <FolderTree className="h-4 w-4 shrink-0 text-[#ec4899]" />
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-white">Sommaire Demo</div>
                <div className="text-[10.5px] text-[#a8a8a8] tabular-nums">
                  Élément {activeIndex + 1} / {totalItems}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleSidebar}
              title="Masquer le sommaire"
              aria-label="Masquer le sommaire"
              className="rounded-lg border border-[#2c2c2c] p-1 text-[#a8a8a8] transition-colors hover:border-[#444] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Search input & West Africa Role Filter (DEMO_B style) */}
          <div className="border-b border-[#2c2c2c] p-2.5 space-y-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#737373]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher composant, Dakar, DD155..."
                className="w-full rounded-lg border border-[#2c2c2c] bg-[#101010] py-1.5 pr-7 pl-8 text-xs text-white placeholder-[#737373] focus:border-[#ec4899] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer la recherche"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-[#737373] hover:text-white cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="relative">
              <UserCheck className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#a8a8a8]" />
              <select
                aria-label="Filtrer par profil métier"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'all' | DemoTargetRole)}
                className="w-full appearance-none rounded-lg border border-[#2c2c2c] bg-[#101010] py-1.5 pr-7 pl-8 text-[11px] text-[#e5e5e5] focus:border-[#ec4899] focus:outline-none cursor-pointer"
              >
                <option value="all">Tous les profils métier (CI / Afrique Ouest)</option>
                {DEMO_TARGET_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-[#737373]" />
            </div>
          </div>

          {/* Hierarchical Accordion Sommaire Tree */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {totalFilteredCount === 0 && (
              <div className="rounded-xl border border-[#262626] bg-[#1a1a1a] p-3 text-center space-y-2">
                <p className="text-[11px] text-[#a8a8a8]">
                  Aucun composant ne correspond à ce filtre.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setRoleFilter('all');
                  }}
                  className="rounded-lg border border-[#323232] bg-[#222] px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#ec4899] cursor-pointer"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            )}
            {PRODUCT_DEMO_CATEGORIES.map((cat) => {
              const items = filteredByCategory[cat.id];
              if (items.length === 0) return null;
              const isCatOpen =
                Boolean(searchQuery.trim()) || roleFilter !== 'all' || openCategories[cat.id];

              return (
                <div
                  key={cat.id}
                  className="rounded-xl border border-[#262626] bg-[#1a1a1a] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenCategories((prev) => ({
                        ...prev,
                        [cat.id]: !prev[cat.id],
                      }))
                    }
                    className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-[11.5px] font-bold text-[#f5f5f5] hover:bg-[#222] cursor-pointer"
                  >
                    <span className="truncate">{cat.title}</span>
                    <span className="flex items-center gap-1.5 shrink-0 text-[10.5px] font-normal text-[#a8a8a8] tabular-nums">
                      <span>{items.length}</span>
                      {isCatOpen ? (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>

                  {isCatOpen && (
                    <div className="border-t border-[#242424] bg-[#141414] py-1 px-1 space-y-0.5">
                      {items.map((item) => {
                        const isSelected = item.id === activeItem.id;
                        const isIndented =
                          item.kind === 'subcomponent' || item.kind === 'button';
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => selectItem(item.id, { navigate: true })}
                            className={`flex w-full items-start gap-2 rounded-lg py-1.5 pr-2 text-left transition-colors cursor-pointer ${
                              isIndented ? 'pl-5' : 'pl-2'
                            } ${
                              isSelected
                                ? 'bg-[#333645] text-white font-semibold'
                                : 'text-[#b8b8b8] hover:bg-[#1f1f1f] hover:text-white'
                            }`}
                          >
                            <span
                              className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                                isSelected
                                  ? 'bg-[#ec4899]'
                                  : item.isPage
                                    ? 'bg-sky-400/70'
                                    : 'bg-[#525252]'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[11.5px] leading-snug">
                                {item.title}
                              </div>
                              <div className="truncate text-[10px] text-[#7c7c7c]">
                                {item.softwareBadge
                                  ? item.softwareBadge
                                  : item.subGroupLabel}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sommaire Bottom Arrow Navigation (lié au sommaire, modèle DEMO_B) */}
          <div className="flex items-center justify-between gap-2 border-t border-[#2c2c2c] bg-[#1b1b1b] px-3 py-2.5">
            <button
              type="button"
              onClick={prevItem}
              className="inline-flex items-center gap-1 rounded-lg border border-[#323232] bg-[#222] px-2.5 py-1.5 text-[11px] font-semibold text-[#e5e5e5] transition-colors hover:border-[#ec4899] hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Préc.</span>
            </button>
            <span className="font-mono text-[11px] text-[#a8a8a8] tabular-nums">
              {activeIndex + 1} / {totalItems}
            </span>
            <button
              type="button"
              onClick={nextItem}
              className="inline-flex items-center gap-1 rounded-lg border border-[#323232] bg-[#222] px-2.5 py-1.5 text-[11px] font-semibold text-[#e5e5e5] transition-colors hover:border-[#ec4899] hover:text-white cursor-pointer"
            >
              <span>Suiv.</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </aside>
      )}

      {/* 3. Sliding Explanation Drawer (~25% width, 50%-75% height, Dock Gauche/Haut/Droite, Accordéon DEMO_A) */}
      <section
        data-demo-ui="true"
        aria-label={`Explication Product Demo : ${activeItem.title}`}
        className={`pointer-events-auto z-[120] flex flex-col overflow-hidden rounded-2xl border border-[#6b0f1a]/60 bg-white text-slate-900 shadow-2xl transition-all duration-200 ${getDrawerClassName(
          dockPosition
        )}`}
      >
        {/* Burgundy Header (Modélisé exactement sur DEMO_A) */}
        <header className="flex items-start justify-between gap-3 bg-[#7a0e1a] px-4 py-3 text-white shrink-0">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/95 text-[#7a0e1a] shadow-xs">
              <Layers className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold leading-tight text-white">
                {activeItem.title}
              </h2>
              <p className="mt-0.5 truncate text-[11px] text-rose-200/90">
                {activeItem.hierarchyPath} ·{' '}
                {activeItem.isPage ? 'Page (sans flou)' : 'Élément ciblé'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDemo}
            aria-label="Fermer Product Demo"
            className="rounded-lg border border-white/25 bg-white/10 p-1.5 text-white transition-colors hover:bg-white/20 cursor-pointer shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </header>

        {/* Controls Bar: Dock Gauche/Haut/Droite + Sommaire Toggle + Cibler au clic */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-100 bg-rose-50/60 px-3.5 py-2 text-[11px] shrink-0">
          <div className="inline-flex items-center rounded-lg border border-rose-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setDockPosition('left')}
              title="Ancrer le menu à gauche"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold transition-colors cursor-pointer ${
                dockPosition === 'left'
                  ? 'bg-[#7a0e1a] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PanelLeft className="h-3 w-3" />
              <span>Gauche</span>
            </button>
            <button
              type="button"
              onClick={() => setDockPosition('top')}
              title="Ancrer le menu en haut"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold transition-colors cursor-pointer ${
                dockPosition === 'top'
                  ? 'bg-[#7a0e1a] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutPanelTop className="h-3 w-3" />
              <span>Haut</span>
            </button>
            <button
              type="button"
              onClick={() => setDockPosition('right')}
              title="Ancrer le menu à droite"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold transition-colors cursor-pointer ${
                dockPosition === 'right'
                  ? 'bg-[#7a0e1a] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PanelRight className="h-3 w-3" />
              <span>Droite</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSidebar}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-semibold transition-colors cursor-pointer ${
                sidebarOpen
                  ? 'border-[#7a0e1a]/40 bg-[#7a0e1a]/10 text-[#7a0e1a]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <LayoutPanelLeft className="h-3 w-3" />
              <span>Sommaire</span>
            </button>

            <button
              type="button"
              onClick={togglePickMode}
              title="Cliquer directement sur n'importe quel composant à l'écran pour l'expliquer"
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-semibold transition-colors cursor-pointer ${
                pickMode
                  ? 'border-amber-400 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              <Crosshair className="h-3 w-3" />
              <span>Cibler</span>
            </button>
          </div>
        </div>

        {/* Subtitle + Expand/Collapse Micro-actions */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-white px-4 py-2 text-[11px] shrink-0">
          <span className="truncate font-medium text-slate-600">
            {activeItem.subtitle}
          </span>
          <div className="flex items-center gap-2 shrink-0 text-[10.5px]">
            <button
              type="button"
              onClick={expandAllSections}
              className="font-semibold text-[#7a0e1a] hover:underline cursor-pointer"
            >
              Tout ouvrir
            </button>
            <span className="text-slate-300">·</span>
            <button
              type="button"
              onClick={collapseAllSections}
              className="font-medium text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
            >
              Réduire
            </button>
          </div>
        </div>

        {/* Scrollable Accordion Explanation Sections (Modélisé sur DEMO_A) */}
        <div className="flex-1 overflow-y-auto bg-white p-3.5 space-y-2.5">
          {pickMode && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
              <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                Cliquez directement sur un élément surligné de l’écran ou utilisez le Sommaire.
              </span>
            </div>
          )}

          {activeItem.accordionSections.map((section) => {
            const isExpanded = Boolean(openSections[section.id]);
            return (
              <div
                key={section.id}
                className="overflow-hidden rounded-xl border border-[#7a0e1a]/25 bg-white transition-colors"
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleSection(section.id)}
                  className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-bold text-[#4a0e17] transition-colors hover:bg-rose-50/60 cursor-pointer"
                >
                  <span className="truncate">{section.title}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#7a0e1a] transition-transform duration-150 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="border-t border-rose-100 bg-rose-50/25 px-3.5 py-2.5 text-xs text-slate-700 space-y-2">
                    {section.content && (
                      <p className="leading-relaxed text-slate-700">
                        {section.content}
                      </p>
                    )}

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="space-y-1.5">
                        {section.bullets.map((bullet, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-[11.5px] leading-snug text-slate-700"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7a0e1a]" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.codeSnippet && (
                      <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-2.5 font-mono text-[10.5px] text-slate-100">
                        {section.codeSnippet}
                      </pre>
                    )}

                    {section.kind === 'exemple' && section.example && (
                      <div className="space-y-2.5 pt-0.5">
                        {/* Unboxed Persona & West Africa Context Metadata */}
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-semibold text-[#7a0e1a]">
                          <span>{section.example.role}</span>
                          <span className="text-rose-300">·</span>
                          <span className="font-medium text-slate-600">
                            {section.example.cityCountry}
                          </span>
                          <span className="text-rose-300">·</span>
                          <span className="text-slate-800">{section.example.personaName}</span>
                        </div>

                        {/* Mise en situation */}
                        <div className="rounded-xl border border-slate-200 bg-white p-2.5 space-y-1">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Mise en situation
                          </div>
                          <p className="text-[11.5px] leading-relaxed text-slate-700">
                            {section.example.scenario}
                          </p>
                        </div>

                        {/* Numbered interaction steps */}
                        {section.example.actionSteps.length > 0 && (
                          <div className="space-y-1">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Interaction simple
                            </div>
                            <ol className="space-y-1.5">
                              {section.example.actionSteps.map((step, sIdx) => (
                                <li
                                  key={sIdx}
                                  className="flex items-start gap-2 text-[11.5px] leading-snug text-slate-700"
                                >
                                  <span className="mt-0.5 shrink-0 font-mono text-[10.5px] font-bold text-[#7a0e1a] tabular-nums">
                                    {sIdx + 1}.
                                  </span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}

                        {/* Expected result */}
                        <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 px-2.5 py-2 text-[11px] leading-snug text-emerald-950">
                          <span className="font-bold">Résultat attendu : </span>
                          <span>{section.example.expectedResult}</span>
                        </div>

                        {/* Optional copyable command sample */}
                        {section.example.commandSample && (
                          <div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
                            <div className="flex items-center justify-between border-b border-slate-800 px-2.5 py-1.5 text-[10px] text-slate-300">
                              <span className="font-mono font-semibold">
                                Commande prête à coller
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyCommand(
                                    `${activeItem.id}-cmd`,
                                    section.example!.commandSample!
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-100 transition-colors hover:border-slate-500 hover:bg-slate-700 cursor-pointer"
                              >
                                {copiedCmdId === `${activeItem.id}-cmd` ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-400" />
                                    <span>Copié</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    <span>Copier</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="overflow-x-auto p-2.5 font-mono text-[10.5px] leading-relaxed text-slate-100 whitespace-pre-wrap">
                              {section.example.commandSample}
                            </pre>
                          </div>
                        )}

                        {/* Optional verified illustration with click-to-zoom & fallback */}
                        {section.example.imageUrl && (
                          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                            {!failedImages[section.example.imageUrl] ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setZoomedImage({
                                    url: section.example!.imageUrl!,
                                    caption: section.example!.imageCaption || activeItem.title,
                                  })
                                }
                                title="Cliquer pour agrandir l'illustration"
                                className="group relative block w-full text-left cursor-pointer"
                              >
                                <img
                                  src={section.example.imageUrl}
                                  alt={
                                    section.example.imageCaption ||
                                    `Illustration pratique : ${activeItem.title}`
                                  }
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setFailedImages((prev) => ({
                                      ...prev,
                                      [section.example!.imageUrl!]: true,
                                    }))
                                  }
                                  className="max-h-[160px] w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.01]"
                                />
                                <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-slate-900/80 px-2 py-1 text-[10px] font-semibold text-white shadow">
                                  <ZoomIn className="h-3 w-3" />
                                  <span>Agrandir</span>
                                </span>
                              </button>
                            ) : (
                              <div className="flex items-center gap-2 bg-slate-50 px-3 py-3 text-[11px] text-slate-500">
                                <ImageIcon className="h-4 w-4 shrink-0 text-slate-400" />
                                <span>Illustration indisponible en aperçu local.</span>
                              </div>
                            )}
                            {section.example.imageCaption && (
                              <div className="border-t border-slate-100 px-2.5 py-1.5 text-[10.5px] text-slate-600">
                                {section.example.imageCaption}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {section.correlatedIds && section.correlatedIds.length > 0 && (
                      <div className="flex flex-col gap-1.5 pt-1">
                        {section.correlatedIds.map((corrId) => {
                          const target = PRODUCT_DEMO_MAP[corrId];
                          if (!target) return null;
                          return (
                            <button
                              key={corrId}
                              type="button"
                              onClick={() => selectItem(target.id, { navigate: true })}
                              className="flex w-full items-center justify-between gap-2 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-left text-[11px] font-semibold text-[#7a0e1a] transition-colors hover:border-[#7a0e1a] hover:bg-rose-50 cursor-pointer"
                            >
                              <span className="flex items-center gap-1.5 min-w-0">
                                <Link2 className="h-3 w-3 shrink-0" />
                                <span className="truncate">{target.title}</span>
                              </span>
                              <ArrowRight className="h-3 w-3 shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Burgundy Footer with Arrow Controls & Close (Modélisé sur DEMO_A & DEMO_B) */}
        <footer className="flex items-center justify-between gap-2 bg-[#7a0e1a] px-3.5 py-2.5 text-xs text-white shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={prevItem}
              className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Précédent</span>
            </button>
            <span className="px-1.5 font-mono text-[11px] text-rose-100 tabular-nums">
              {activeIndex + 1} / {totalItems}
            </span>
            <button
              type="button"
              onClick={nextItem}
              className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <span>Suivant</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={closeDemo}
            className="rounded-lg border border-white/30 bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/25 cursor-pointer"
          >
            Fermer
          </button>
        </footer>
      </section>

      {/* 4. Zoomed Illustration Modal */}
      {zoomedImage && (
        <div
          data-demo-ui="true"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedImage.caption}
          onClick={() => setZoomedImage(null)}
          className="pointer-events-auto fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-4 py-2.5 text-xs text-white">
              <span className="truncate font-semibold">{zoomedImage.caption}</span>
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                aria-label="Fermer l'aperçu agrandi"
                className="rounded-lg border border-slate-700 bg-slate-800 p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-auto bg-slate-950 p-2">
              <img
                src={zoomedImage.url}
                alt={zoomedImage.caption}
                referrerPolicy="no-referrer"
                className="max-h-[78vh] w-auto rounded-lg object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
