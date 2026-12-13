import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  RotateCcw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import { PageNavigationTabs } from './PageNavigationTabs';
import { ToolsMenuButton } from './ToolsMenuButton';
import {
  ETUDE_CAS_DATA,
  EtudeCasChoiceKey,
  EtudeCasItem,
  EtudeCasSoftwareGroup,
  TOTAL_ETUDE_CAS,
  getEtudeCasKey,
} from '../data/etudeCasData';

interface EtudeCasHeroOverlayProps {
  isOpen: boolean;
  selectedSoftwareId: string | null;
  onSelectSoftwareId: (softwareId: string | null) => void;
  onOpenAtelier?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onClose: () => void;
}

const CHOICE_KEYS: EtudeCasChoiceKey[] = ['A', 'B', 'C', 'D'];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function EtudeCasHeroOverlay({
  isOpen,
  selectedSoftwareId,
  onSelectSoftwareId,
  theme = 'dark',
  onClose,
}: EtudeCasHeroOverlayProps) {
  const {
    isFullscreen,
    applyAutoFullscreenForView,
    registerFullscreenHost,
    updateRecordingContext,
  } = useScreenRecorder();
  const softwares = ETUDE_CAS_DATA.softwares;
  const totalSoftwares = softwares.length;

  const initialSwIdx =
    selectedSoftwareId !== null
      ? Math.max(
          0,
          softwares.findIndex((s) => s.id === selectedSoftwareId)
        )
      : 0;

  const [softwareIndex, setSoftwareIndex] = useState(initialSwIdx);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [activeCaseKey, setActiveCaseKey] = useState<string>(() => {
    const sw = softwares[initialSwIdx] ?? softwares[0];
    return sw && sw.cases[0] ? getEtudeCasKey(sw.id, sw.cases[0].QCM_no) : '';
  });
  const [expandedSwId, setExpandedSwId] = useState<string | null>(
    softwares[initialSwIdx]?.id ?? softwares[0]?.id ?? null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChoices, setSelectedChoices] = useState<Record<string, EtudeCasChoiceKey>>({});
  const [revealedCases, setRevealedCases] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const touchStartX = useRef<number | null>(null);
  const detailScrollRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      applyAutoFullscreenForView();
      registerFullscreenHost(overlayRef.current);
    } else {
      registerFullscreenHost(null);
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    }
    return () => {
      registerFullscreenHost(null);
    };
  }, [isOpen, applyAutoFullscreenForView, registerFullscreenHost]);

  const safeSwIndex = Math.max(0, Math.min(totalSoftwares - 1, softwareIndex));
  const activeSoftware = softwares[safeSwIndex] ?? softwares[0];

  const normalizedQuery = useMemo(() => normalizeText(searchQuery.trim()), [searchQuery]);

  const filteredSoftwares: EtudeCasSoftwareGroup[] = useMemo(() => {
    if (!normalizedQuery) return softwares;
    return softwares
      .map((sw) => {
        const filteredCases = sw.cases.filter((c) => {
          const haystack = normalizeText(
            `${c.Logiciel} ${c.Phase} ${c.Etape_de_mission} ${c.Norme_CRIPP} ${c.Cible_concernee} ${
              c.Etude_de_cas
            } ${c.Question} ${Object.values(c.Choix_de_reponses).join(' ')} ${c.Explication_variables_bonne_reponse
              .map((v) => `${v.Commande} ${v.Quoi} ${v.Pourquoi}`)
              .join(' ')}`
          );
          return haystack.includes(normalizedQuery);
        });
        return { ...sw, cases: filteredCases };
      })
      .filter((sw) => sw.cases.length > 0);
  }, [softwares, normalizedQuery]);

  const flatFilteredItems = useMemo(() => {
    const items: { software: EtudeCasSoftwareGroup; item: EtudeCasItem; key: string }[] = [];
    filteredSoftwares.forEach((sw) => {
      sw.cases.forEach((c) => {
        items.push({ software: sw, item: c, key: getEtudeCasKey(sw.id, c.QCM_no) });
      });
    });
    return items;
  }, [filteredSoftwares]);

  const activeItemIndex = flatFilteredItems.findIndex((entry) => entry.key === activeCaseKey);
  const safeActiveItemIndex = activeItemIndex >= 0 ? activeItemIndex : 0;
  const currentEntry = flatFilteredItems[safeActiveItemIndex] ?? null;

  useEffect(() => {
    if (!isOpen) return;
    if (explorerOpen && currentEntry) {
      updateRecordingContext(
        'Études de cas · Explorateur',
        `Cas #${currentEntry.item.QCM_no} — ${currentEntry.software.logiciel}`
      );
    } else if (activeSoftware) {
      updateRecordingContext('Études de cas · Commandes', activeSoftware.logiciel);
    }
  }, [isOpen, explorerOpen, currentEntry, activeSoftware, updateRecordingContext]);

  const goToSoftwareSlide = (target: number) => {
    const clamped = Math.max(0, Math.min(totalSoftwares - 1, target));
    const targetSw = softwares[clamped];
    setSoftwareIndex(clamped);
    if (targetSw) {
      onSelectSoftwareId(targetSw.id);
      setExpandedSwId(targetSw.id);
      if (targetSw.cases[0]) {
        setActiveCaseKey(getEtudeCasKey(targetSw.id, targetSw.cases[0].QCM_no));
      }
    }
  };

  const openExplorerAt = (swIdx: number, targetCaseKey?: string, focusSearch = false) => {
    const targetSw = softwares[swIdx] ?? softwares[0];
    setSoftwareIndex(swIdx);
    setSearchQuery('');
    if (targetSw) {
      onSelectSoftwareId(targetSw.id);
      setExpandedSwId(targetSw.id);
      setActiveCaseKey(
        targetCaseKey ??
          (targetSw.cases[0] ? getEtudeCasKey(targetSw.id, targetSw.cases[0].QCM_no) : '')
      );
    }
    setExplorerOpen(true);
    if (focusSearch) {
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 60);
    }
  };

  const handleCopyCommand = (key: string, commandText: string) => {
    navigator.clipboard?.writeText(commandText).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  useEffect(() => {
    if (detailScrollRef.current) {
      detailScrollRef.current.scrollTop = 0;
    }
  }, [explorerOpen, activeCaseKey]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      const isTyping = targetTag === 'INPUT' || targetTag === 'TEXTAREA';

      if (explorerOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setExplorerOpen(false);
        } else if (!isTyping && e.key === 'ArrowRight' && flatFilteredItems.length > 0) {
          const next = flatFilteredItems[safeActiveItemIndex + 1];
          if (next) {
            e.preventDefault();
            setActiveCaseKey(next.key);
            setExpandedSwId(next.software.id);
          }
        } else if (!isTyping && e.key === 'ArrowLeft' && flatFilteredItems.length > 0) {
          const prev = flatFilteredItems[safeActiveItemIndex - 1];
          if (prev) {
            e.preventDefault();
            setActiveCaseKey(prev.key);
            setExpandedSwId(prev.software.id);
          }
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = Math.min(totalSoftwares - 1, safeSwIndex + 1);
        setSoftwareIndex(nextIdx);
        const nextSw = softwares[nextIdx];
        if (nextSw) onSelectSoftwareId(nextSw.id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIdx = Math.max(0, safeSwIndex - 1);
        setSoftwareIndex(prevIdx);
        const prevSw = softwares[prevIdx];
        if (prevSw) onSelectSoftwareId(prevSw.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    explorerOpen,
    flatFilteredItems,
    safeActiveItemIndex,
    safeSwIndex,
    totalSoftwares,
    softwares,
    onSelectSoftwareId,
    onClose,
  ]);

  if (!isOpen) return null;

  const correctedCount = Object.values(revealedCases).filter(Boolean).length;

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 bg-[#141414] text-[#f5f5f5] ${
        explorerOpen ? 'overflow-hidden' : 'overflow-y-auto'
      } ${theme === 'light' ? 'theme-light-overlay' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Étude de cas Commandes — Mode plein écran"
    >
      <div
        className={`mx-auto flex flex-col items-center transition-all ${
          isFullscreen
            ? 'min-h-dvh w-full max-w-none justify-between px-3 pt-3 pb-4 sm:px-6 sm:pt-4 sm:pb-5'
            : 'min-h-screen max-w-[1320px] px-4 pt-6 pb-10 sm:px-8 sm:pt-7'
        }`}
      >
        {/* Top Row */}
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PageNavigationTabs
              variant="overlay"
              tabs={[
                {
                  id: 'etude-cas',
                  label: 'Études de cas',
                  icon: <BookOpenCheck className="h-3.5 w-3.5" />,
                  active: true,
                },
              ]}
            />
            <span className="hidden text-xs text-[#a8a8a8] tabular-nums xl:inline">
              {TOTAL_ETUDE_CAS} études de cas · {totalSoftwares} logiciels
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#f5f5f5]">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#8B0000] to-[#ec4899] text-base font-bold text-white">
              C
            </span>
            <span className="whitespace-nowrap">Étude de cas · Commandes</span>
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <ToolsMenuButton variant="overlay" />
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] hover:text-white whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" />
              <span>Fermer</span>
            </button>
          </div>
        </div>

        {/* Software Progress Bars */}
        <div
          className={`mt-6 flex w-full max-w-[440px] gap-2 transition-opacity ${
            explorerOpen ? 'pointer-events-none opacity-30' : ''
          }`}
          role="tablist"
          aria-label="Logiciels couverts par les études de cas"
        >
          {softwares.map((sw, idx) => (
            <button
              key={sw.id}
              type="button"
              role="tab"
              aria-selected={idx === safeSwIndex}
              aria-label={`Logiciel ${sw.softwareNumber} — ${sw.logiciel}`}
              onClick={() => goToSoftwareSlide(idx)}
              className={`h-1.5 flex-1 cursor-pointer rounded-sm transition-colors ${
                idx === safeSwIndex ? 'bg-[#f5f5f5]' : 'bg-[#3a3a3a] hover:bg-[#525252]'
              }`}
            />
          ))}
        </div>

        <p
          className={`mt-3 text-xs font-medium text-[#a8a8a8] tabular-nums transition-opacity ${
            explorerOpen ? 'pointer-events-none opacity-30' : ''
          }`}
        >
          Logiciel {safeSwIndex + 1} sur {totalSoftwares} · {activeSoftware.logiciel}
        </p>

        {/* Main Sliding Carousel Stage */}
        <div
          className={`relative mt-4 flex w-full flex-1 min-h-0 flex-col ${
            isFullscreen ? 'max-w-none' : 'max-w-[1160px] justify-center'
          }`}
        >
          <button
            type="button"
            disabled={safeSwIndex === 0}
            onClick={() => goToSoftwareSlide(safeSwIndex - 1)}
            aria-label="Logiciel précédent"
            className={`absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5] shadow-lg transition-colors md:inline-flex ${
              isFullscreen ? 'left-3 md:left-4' : '-left-2 md:-left-5'
            } ${
              safeSwIndex === 0
                ? 'cursor-not-allowed opacity-35'
                : 'hover:border-[#ec4899] hover:bg-[#ec4899] hover:text-white'
            } ${explorerOpen ? 'pointer-events-none opacity-30' : ''}`}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div
            className={`flex flex-col overflow-hidden rounded-2xl border border-[#2c2c2c] bg-[#1e1e1e] ${
              isFullscreen ? 'flex-1 min-h-0' : ''
            }`}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const diff = e.changedTouches[0].clientX - touchStartX.current;
              if (Math.abs(diff) > 50) {
                goToSoftwareSlide(safeSwIndex + (diff < 0 ? 1 : -1));
              }
              touchStartX.current = null;
            }}
          >
            <div
              className={`flex transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
                isFullscreen ? 'flex-1 min-h-0 items-stretch' : ''
              }`}
              style={{ transform: `translateX(-${safeSwIndex * 100}%)` }}
            >
              {softwares.map((sw, swIdx) => {
                const uniqueSteps = Array.from(new Set(sw.cases.map((c) => c.Etape_de_mission)));
                const swCorrected = sw.cases.filter((c) =>
                  Boolean(revealedCases[getEtudeCasKey(sw.id, c.QCM_no)])
                ).length;

                return (
                  <section
                    key={sw.id}
                    className={`grid w-full shrink-0 grid-cols-1 md:grid-cols-2 ${
                      isFullscreen
                        ? 'min-h-full md:min-h-[540px]'
                        : 'min-h-[480px] md:min-h-[520px]'
                    }`}
                  >
                    {/* Left Panel: Case Study Preview List for This Software */}
                    <div className="flex flex-col justify-between border-b border-[#2c2c2c] bg-[#141414]/85 p-6 sm:p-8 md:border-r md:border-b-0">
                      <div className="flex min-h-0 flex-1 flex-col">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#a8a8a8] tabular-nums">
                          <span className="font-mono font-bold tracking-wider text-[#ec4899] uppercase">
                            Logiciel {String(sw.softwareNumber).padStart(2, '0')} · {sw.logiciel}
                          </span>
                          <span>
                            {sw.cases.length} {sw.cases.length > 1 ? 'cas pratiques' : 'cas pratique'}
                          </span>
                        </div>

                        <p className="mt-2 text-xs font-medium text-[#d4d4d4]">
                          Accès direct aux études de cas de {sw.logiciel} :
                        </p>

                        <div
                          className={`mt-3 space-y-2 overflow-y-auto pr-1 ${
                            isFullscreen ? 'max-h-[52dvh]' : 'max-h-[330px]'
                          }`}
                        >
                          {sw.cases.map((c) => {
                            const cKey = getEtudeCasKey(sw.id, c.QCM_no);
                            const isDone = Boolean(revealedCases[cKey]);
                            return (
                              <button
                                key={cKey}
                                type="button"
                                onClick={() => openExplorerAt(swIdx, cKey)}
                                className="group flex w-full items-center gap-3 rounded-xl border border-[#2c2c2c] bg-[#1e1e1e] px-3.5 py-2.5 text-left transition-colors hover:border-[#ec4899]"
                              >
                                <span
                                  className={`inline-flex h-6 min-w-9 shrink-0 items-center justify-center rounded-md px-1.5 font-mono text-[11px] font-bold tabular-nums ${
                                    isDone
                                      ? 'bg-emerald-950 text-emerald-400'
                                      : 'bg-[#2c2c2c] text-[#f5f5f5] group-hover:bg-[#ec4899] group-hover:text-white'
                                  }`}
                                >
                                  #{String(c.QCM_no).padStart(2, '0')}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-semibold text-[#e5e5e5] group-hover:text-white">
                                    {c.Etape_de_mission} · {c.Phase}
                                  </p>
                                  <p className="truncate text-[11px] text-[#8a8a8a]">{c.Question}</p>
                                </div>
                                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#737373] transition-transform group-hover:translate-x-0.5 group-hover:text-[#ec4899]" />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between rounded-xl border border-[#2c2c2c] bg-[#1e1e1e] px-4 py-2.5 text-xs tabular-nums">
                        <span className="text-[#a8a8a8]">
                          Étapes couvertes :{' '}
                          <strong className="text-[#f5f5f5]">{uniqueSteps.length}</strong>
                        </span>
                        <span className="font-semibold text-[#ec4899]">
                          {swCorrected} / {sw.cases.length} corrigés
                        </span>
                      </div>
                    </div>

                    {/* Right Panel: Software Overview & Actions */}
                    <div className="flex flex-col justify-center gap-4 p-7 sm:p-10 lg:px-12">
                      <span className="text-xs font-bold tracking-wider text-[#ec4899] uppercase">
                        LOGICIEL {String(sw.softwareNumber).padStart(2, '0')} · {sw.logiciel}
                      </span>

                      <h2 className="text-balance text-2xl leading-tight font-bold text-[#f5f5f5] sm:text-[28px]">
                        {sw.subtitle}
                      </h2>

                      <p className="text-sm leading-relaxed text-[#a8a8a8] sm:text-base">
                        {sw.description}
                      </p>

                      <ul className="space-y-2">
                        <li className="flex items-start gap-2.5 text-sm leading-snug text-[#e5e5e5]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ec4899]" />
                          <span>
                            Étapes couvertes : {uniqueSteps.join(', ')}
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5 text-sm leading-snug text-[#e5e5e5]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ec4899]" />
                          <span>
                            QCM de mise en situation réelle (choix A, B, C, D) avec correction à
                            la demande
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5 text-sm leading-snug text-[#e5e5e5]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ec4899]" />
                          <span>
                            Analyse des pièges et explication détaillée variable par variable
                          </span>
                        </li>
                      </ul>

                      <div className="inline-flex items-baseline gap-2.5 self-start rounded-xl border border-[#2c2c2c] bg-[#141414]/60 px-3.5 py-2 text-xs text-[#a8a8a8]">
                        <strong className="text-xl font-bold text-[#f5f5f5] tabular-nums">
                          {sw.cases.length}
                        </strong>
                        <span>
                          {sw.cases.length > 1 ? 'études de cas interactives' : 'étude de cas interactive'}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => openExplorerAt(swIdx)}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#ec4899] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#db2777] whitespace-nowrap shrink-0"
                        >
                          <span>Explorer {sw.logiciel}</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => openExplorerAt(swIdx, undefined, true)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#ec4899] px-4 py-2.5 text-xs font-bold text-[#f5f5f5] transition-colors hover:bg-[#ec4899] hover:text-white whitespace-nowrap shrink-0"
                        >
                          <Search className="h-3.5 w-3.5" />
                          <span>Rechercher un cas</span>
                        </button>
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={safeSwIndex === totalSoftwares - 1}
            onClick={() => goToSoftwareSlide(safeSwIndex + 1)}
            aria-label="Logiciel suivant"
            className={`absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5] shadow-lg transition-colors md:inline-flex ${
              isFullscreen ? 'right-3 md:right-4' : '-right-2 md:-right-5'
            } ${
              safeSwIndex === totalSoftwares - 1
                ? 'cursor-not-allowed opacity-35'
                : 'hover:border-[#ec4899] hover:bg-[#ec4899] hover:text-white'
            } ${explorerOpen ? 'pointer-events-none opacity-30' : ''}`}
          >
            <ArrowRight className="h-5 w-5" />
          </button>

          {/* Full-Screen Explorer with Collapsible Sidebar Grouped by Logiciel */}
          {explorerOpen && (
            <div
              className={`fixed z-50 mx-auto flex flex-col overflow-hidden bg-[#1e1e1e] ${
                isFullscreen
                  ? 'inset-0 max-w-none rounded-none border-0'
                  : 'inset-1.5 max-w-[1520px] rounded-2xl border border-[#2c2c2c] shadow-[0_0_0_100vmax_rgba(0,0,0,0.78)] sm:inset-3'
              }`}
              role="dialog"
              aria-modal="true"
              aria-label="Explorateur des études de cas par logiciel"
            >
              {/* Explorer Header */}
              <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#2c2c2c] px-5 py-3.5 sm:px-6">
                <div className="min-w-0">
                  <span className="block text-xs font-bold tracking-wider text-[#ec4899] uppercase tabular-nums">
                    {currentEntry
                      ? `${currentEntry.software.logiciel} · ${currentEntry.item.Phase} · ${currentEntry.item.Etape_de_mission}`
                      : `Études de cas · ${TOTAL_ETUDE_CAS} cas`}
                  </span>
                  <h3 className="truncate text-base font-bold text-[#f5f5f5] sm:text-lg">
                    {currentEntry
                      ? `Cas #${String(currentEntry.item.QCM_no).padStart(2, '0')} — ${
                          currentEntry.item.Etape_de_mission
                        }`
                      : 'Études de cas pratiques par logiciel'}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <PageNavigationTabs
                    variant="overlay"
                    compact
                    alignMenu="right"
                    tabs={[
                      {
                        id: 'etude-cas-explorer',
                        label: 'Études de cas',
                        icon: <BookOpenCheck className="h-3 w-3" />,
                        active: true,
                      },
                    ]}
                  />

                  <ToolsMenuButton variant="overlay" />

                  <button
                    type="button"
                    onClick={() => setExplorerOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Logiciels</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#ec4899] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#db2777] whitespace-nowrap shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Fermer</span>
                  </button>
                </div>
              </div>

              {/* Explorer Body */}
              <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-hidden md:grid-cols-[310px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
                {/* Left Sliding Collapsible Software & Case Menu */}
                <aside className="flex min-h-0 max-h-52 flex-col overflow-hidden border-b border-[#2c2c2c] bg-[#141414]/60 md:h-full md:max-h-none md:border-r md:border-b-0">
                  <div className="shrink-0 space-y-2 border-b border-[#2c2c2c] p-3">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#a8a8a8]" />
                      <input
                        ref={searchInputRef}
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Rechercher (DD155, Design, Collecte...)"
                        aria-label="Rechercher une étude de cas"
                        className="h-9 w-full rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] pr-8 pl-8 text-xs text-[#f5f5f5] placeholder:text-[#737373] focus:border-[#ec4899] focus:outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Effacer la recherche"
                          className="absolute top-1/2 right-2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-[#a8a8a8] hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#a8a8a8]">
                      <span className="tabular-nums">
                        {correctedCount} / {TOTAL_ETUDE_CAS} corrigés
                      </span>
                      <span className="font-mono tabular-nums">
                        {flatFilteredItems.length} / {TOTAL_ETUDE_CAS}
                      </span>
                    </div>
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
                    {filteredSoftwares.length === 0 ? (
                      <div className="rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] p-4 text-center text-xs text-[#a8a8a8]">
                        <p>Aucun cas trouvé.</p>
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="mt-2 font-semibold text-[#ec4899] hover:underline"
                        >
                          Réinitialiser
                        </button>
                      </div>
                    ) : (
                      filteredSoftwares.map((sw) => {
                        const isFiltering = Boolean(normalizedQuery);
                        const isExpanded = isFiltering || expandedSwId === sw.id;
                        const isCurrentSw = currentEntry?.software.id === sw.id;

                        return (
                          <div key={sw.id} className="mb-2 last:mb-0">
                            <button
                              type="button"
                              onClick={() => {
                                if (isFiltering) {
                                  if (sw.cases[0]) {
                                    setActiveCaseKey(getEtudeCasKey(sw.id, sw.cases[0].QCM_no));
                                  }
                                  return;
                                }
                                setExpandedSwId((prev) => (prev === sw.id ? null : sw.id));
                              }}
                              aria-expanded={isExpanded}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                                isCurrentSw
                                  ? 'bg-[#262626] text-white'
                                  : 'text-[#d4d4d4] hover:bg-[#242424] hover:text-white'
                              }`}
                            >
                              <span className="truncate">
                                <span className="mr-1.5 font-mono text-[11px] text-[#ec4899] tabular-nums">
                                  {String(sw.softwareNumber).padStart(2, '0')}
                                </span>
                                <span>{sw.logiciel}</span>
                              </span>
                              <span className="flex shrink-0 items-center gap-1.5">
                                <span className="font-mono text-[10px] text-[#a8a8a8] tabular-nums">
                                  {sw.cases.length}
                                </span>
                                {isExpanded ? (
                                  <ChevronDown className="h-3.5 w-3.5 text-[#a8a8a8]" />
                                ) : (
                                  <ChevronRight className="h-3.5 w-3.5 text-[#a8a8a8]" />
                                )}
                              </span>
                            </button>

                            {isExpanded && (
                              <div className="mt-1 ml-2 space-y-1 border-l border-[#2c2c2c] pl-2">
                                {sw.cases.map((c) => {
                                  const key = getEtudeCasKey(sw.id, c.QCM_no);
                                  const isSelectedCase = currentEntry?.key === key;
                                  const isCaseCorrected = Boolean(revealedCases[key]);
                                  return (
                                    <button
                                      key={key}
                                      type="button"
                                      onClick={() => {
                                        setActiveCaseKey(key);
                                        const foundIdx = softwares.findIndex(
                                          (s) => s.id === sw.id
                                        );
                                        if (foundIdx >= 0) {
                                          setSoftwareIndex(foundIdx);
                                          onSelectSoftwareId(sw.id);
                                        }
                                      }}
                                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                                        isSelectedCase
                                          ? 'bg-[#ec4899] font-bold text-white'
                                          : 'text-[#d4d4d4] hover:bg-[#2c2c2c]'
                                      }`}
                                    >
                                      <span className="truncate">
                                        <span className="mr-1 font-mono text-[10px] opacity-85 tabular-nums">
                                          #{String(c.QCM_no).padStart(2, '0')}
                                        </span>
                                        <span>{c.Etape_de_mission}</span>
                                      </span>
                                      {isCaseCorrected && (
                                        <Check
                                          className={`h-3 w-3 shrink-0 ${
                                            isSelectedCase ? 'text-white' : 'text-emerald-400'
                                          }`}
                                        />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </aside>

                {/* Right Detail Panel */}
                <div className="flex min-h-0 h-full flex-col overflow-hidden">
                  {currentEntry ? (
                    (() => {
                      const { item, key } = currentEntry;
                      const chosen = selectedChoices[key];
                      const isRevealed = Boolean(revealedCases[key]);
                      const isCorrect = isRevealed && chosen === item.Bonne_reponse;
                      const winningCommand = item.Choix_de_reponses[item.Bonne_reponse];

                      return (
                        <>
                          <div
                            ref={detailScrollRef}
                            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 pb-8 sm:p-8 sm:pb-10"
                          >
                            <div className="space-y-5">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#a8a8a8]">
                              <span className="font-mono font-bold text-[#ec4899] tabular-nums">
                                CAS #{String(item.QCM_no).padStart(2, '0')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#f5f5f5]">{item.Logiciel}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.Norme_CRIPP}</span>
                            </div>

                            <p className="mt-1 text-xs text-[#a8a8a8]">
                              Cible : {item.Cible_concernee}
                            </p>

                            {/* Mise en situation */}
                            <div className="mt-4 rounded-xl border border-[#2c2c2c] bg-[#141414] px-5 py-4 text-sm leading-relaxed text-[#e5e5e5]">
                              <p className="mb-1.5 text-[11px] font-bold tracking-wider text-[#ec4899] uppercase">
                                Mise en situation
                              </p>
                              <p className="whitespace-pre-line">{item.Etude_de_cas}</p>
                            </div>

                            <h4 className="mt-5 text-lg leading-snug font-bold text-[#f5f5f5] sm:text-xl">
                              {item.Question}
                            </h4>
                          </div>

                          {/* Choices A / B / C / D */}
                          <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                            {CHOICE_KEYS.map((letter) => {
                              const cmdText = item.Choix_de_reponses[letter];
                              if (!cmdText) return null;
                              const isSelected = chosen === letter;
                              const isWinning = letter === item.Bonne_reponse;

                              let cardStyle =
                                'border-[#2c2c2c] bg-[#141414] hover:border-[#ec4899]';
                              let badgeStyle = 'bg-[#2c2c2c] text-[#f5f5f5]';

                              if (isRevealed) {
                                if (isWinning) {
                                  cardStyle = 'border-emerald-500/70 bg-emerald-950/60';
                                  badgeStyle = 'bg-emerald-600 text-white';
                                } else if (isSelected && !isWinning) {
                                  cardStyle = 'border-rose-500/70 bg-rose-950/60';
                                  badgeStyle = 'bg-rose-600 text-white';
                                }
                              } else if (isSelected) {
                                cardStyle = 'border-[#ec4899] bg-[#ec4899]/15';
                                badgeStyle = 'bg-[#ec4899] text-white';
                              }

                              return (
                                <button
                                  key={letter}
                                  type="button"
                                  onClick={() =>
                                    setSelectedChoices((prev) => ({ ...prev, [key]: letter }))
                                  }
                                  className={`flex flex-col rounded-xl border p-4 text-left transition-colors ${cardStyle}`}
                                >
                                  <div className="mb-2.5 flex w-full items-center justify-between gap-2">
                                    <span
                                      className={`inline-flex h-6 min-w-14 items-center justify-center rounded-md px-2 font-mono text-xs font-bold ${badgeStyle}`}
                                    >
                                      Choix {letter}
                                    </span>

                                    {isRevealed && isWinning && (
                                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                                        <CheckCircle2 className="h-4 w-4" />
                                        <span>Bonne réponse</span>
                                      </span>
                                    )}
                                    {isRevealed && isSelected && !isWinning && (
                                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-400">
                                        <XCircle className="h-4 w-4" />
                                        <span>Votre choix (incorrect)</span>
                                      </span>
                                    )}
                                  </div>
                                  <pre className="w-full overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#e5e5e5]">
                                    {cmdText}
                                  </pre>
                                </button>
                              );
                            })}
                          </div>

                          {/* Action Row: Corriger / Copier */}
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedCases((prev) => ({ ...prev, [key]: true }))
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#ec4899] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#db2777] whitespace-nowrap shrink-0"
                              >
                                <Check className="h-3.5 w-3.5" />
                                <span>{isRevealed ? 'Corrigé affiché' : 'Corriger'}</span>
                              </button>

                              {isRevealed && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRevealedCases((prev) => ({ ...prev, [key]: false }));
                                    setSelectedChoices((prev) => {
                                      const copy = { ...prev };
                                      delete copy[key];
                                      return copy;
                                    });
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  <span>Réessayer</span>
                                </button>
                              )}
                            </div>

                            {isRevealed && (
                              <button
                                type="button"
                                onClick={() => handleCopyCommand(key, winningCommand)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#141414] px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0"
                              >
                                {copiedKey === key ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                                    <span>Commande copiée</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5 text-[#ec4899]" />
                                    <span>Copier la bonne commande</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>

                          {/* Revealed Correction Panel */}
                          {isRevealed && (
                            <div className="space-y-4">
                              {/* Verdict + Winning Command Box */}
                              <div
                                className={`rounded-xl border px-5 py-4 ${
                                  isCorrect
                                    ? 'border-emerald-500/70 bg-emerald-950/60 text-emerald-100'
                                    : 'border-[#2c2c2c] bg-[#0d0d0d] text-[#f5f5f5]'
                                }`}
                              >
                                <p
                                  className={`text-xs font-bold uppercase ${
                                    isCorrect ? 'text-emerald-400' : 'text-[#ec4899]'
                                  }`}
                                >
                                  {isCorrect
                                    ? `Exact ! Choix ${item.Bonne_reponse} est la bonne commande`
                                    : `Correction — La bonne commande est le Choix ${item.Bonne_reponse}`}
                                </p>
                                <pre className="mt-2.5 overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#e5e5e5]">
                                  {winningCommand}
                                </pre>
                              </div>

                              {/* Analyse des autres choix */}
                              <div className="rounded-xl border border-[#2c2c2c] bg-[#141414] p-4">
                                <h5 className="text-xs font-bold tracking-wider text-[#ec4899] uppercase">
                                  Pourquoi les autres choix sont incorrects
                                </h5>
                                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#d4d4d4]">
                                  {Object.entries(item.Analyse_des_autres_choix).map(
                                    ([label, reason]) =>
                                      reason ? (
                                        <li key={label} className="flex items-baseline gap-2">
                                          <span className="shrink-0 font-mono font-bold text-[#f5f5f5]">
                                            {label} :
                                          </span>
                                          <span>{reason}</span>
                                        </li>
                                      ) : null
                                  )}
                                </ul>
                              </div>

                              {/* Décryptage complet des variables */}
                              <div className="overflow-hidden rounded-xl border border-[#2c2c2c] bg-[#141414]">
                                <div className="border-b border-[#2c2c2c] px-4 py-3">
                                  <h5 className="text-xs font-bold tracking-wider text-[#ec4899] uppercase">
                                    Décryptage variable par variable de la bonne commande
                                  </h5>
                                </div>
                                <div className="divide-y divide-[#2c2c2c]">
                                  {item.Explication_variables_bonne_reponse.map((v, vIdx) => (
                                    <div key={`${v.Commande}-${vIdx}`} className="p-4 text-xs">
                                      <div className="mb-2 flex flex-wrap items-center gap-2">
                                        <span className="rounded-md bg-[#262626] px-2.5 py-0.5 font-mono font-bold text-[#ec4899]">
                                          {v.Commande}
                                        </span>
                                        <span className="text-[11px] text-[#a8a8a8]">
                                          {v['Etape de mission']}
                                        </span>
                                      </div>
                                      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                                        <p className="leading-relaxed text-[#d4d4d4]">
                                          <strong className="text-[#f5f5f5]">Quoi :</strong>{' '}
                                          {v.Quoi}
                                        </p>
                                        <p className="leading-relaxed text-[#d4d4d4]">
                                          <strong className="text-[#f5f5f5]">Pourquoi :</strong>{' '}
                                          {v.Pourquoi}
                                        </p>
                                        <p className="leading-relaxed text-[#d4d4d4]">
                                          <strong className="text-[#f5f5f5]">Comment :</strong>{' '}
                                          {v.Comment}
                                        </p>
                                        <p className="leading-relaxed text-[#d4d4d4]">
                                          <strong className="text-[#f5f5f5]">Corrélation :</strong>{' '}
                                          {v['Correlation avec les autres Commandes']}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                            </div>
                          </div>

                          {/* Case Prev / Next Footer */}
                          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#2c2c2c] bg-[#1e1e1e] px-5 py-3.5 sm:px-8">
                            <button
                              type="button"
                              disabled={safeActiveItemIndex === 0}
                              onClick={() => {
                                const prev = flatFilteredItems[safeActiveItemIndex - 1];
                                if (prev) {
                                  setActiveCaseKey(prev.key);
                                  setExpandedSwId(prev.software.id);
                                  const sIdx = softwares.findIndex(
                                    (s) => s.id === prev.software.id
                                  );
                                  if (sIdx >= 0) setSoftwareIndex(sIdx);
                                }
                              }}
                              className={`inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] px-3.5 py-2 text-xs font-medium text-[#f5f5f5] transition-colors whitespace-nowrap shrink-0 ${
                                safeActiveItemIndex === 0
                                  ? 'cursor-not-allowed opacity-35'
                                  : 'hover:border-[#ec4899]'
                              }`}
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                              <span>Cas précédent</span>
                            </button>

                            <span className="font-mono text-xs text-[#a8a8a8] tabular-nums">
                              {safeActiveItemIndex + 1} / {flatFilteredItems.length}
                            </span>

                            <button
                              type="button"
                              disabled={safeActiveItemIndex >= flatFilteredItems.length - 1}
                              onClick={() => {
                                const next = flatFilteredItems[safeActiveItemIndex + 1];
                                if (next) {
                                  setActiveCaseKey(next.key);
                                  setExpandedSwId(next.software.id);
                                  const sIdx = softwares.findIndex(
                                    (s) => s.id === next.software.id
                                  );
                                  if (sIdx >= 0) setSoftwareIndex(sIdx);
                                }
                              }}
                              className={`inline-flex items-center gap-1.5 rounded-lg bg-[#ec4899] px-3.5 py-2 text-xs font-bold text-white transition-colors whitespace-nowrap shrink-0 ${
                                safeActiveItemIndex >= flatFilteredItems.length - 1
                                  ? 'cursor-not-allowed opacity-35'
                                  : 'hover:bg-[#db2777]'
                              }`}
                            >
                              <span>Cas suivant</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      );
                    })()
                  ) : (
                    <div className="flex flex-1 items-center justify-center p-6 text-sm text-[#a8a8a8]">
                      Sélectionnez une étude de cas dans le menu latéral.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Prev / Next Software Navigation */}
        <div
          className={`mt-4 flex w-full flex-wrap items-center justify-between gap-3 transition-opacity ${
            isFullscreen ? 'max-w-none' : 'max-w-[1160px]'
          } ${explorerOpen ? 'pointer-events-none opacity-30' : ''}`}
        >
          <button
            type="button"
            disabled={safeSwIndex === 0}
            onClick={() => goToSoftwareSlide(safeSwIndex - 1)}
            className={`inline-flex items-center gap-2 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-5 py-2.5 text-sm font-medium text-[#f5f5f5] transition-colors whitespace-nowrap shrink-0 ${
              safeSwIndex === 0 ? 'cursor-not-allowed opacity-35' : 'hover:border-[#525252]'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Logiciel précédent</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-4 py-2.5 text-xs font-semibold text-[#d4d4d4] transition-colors hover:border-[#ec4899] hover:text-white whitespace-nowrap shrink-0"
            >
              Vue liste complète
            </button>

            <button
              type="button"
              onClick={() => openExplorerAt(safeSwIndex)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#ec4899] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#db2777] whitespace-nowrap shrink-0"
            >
              <span>Ouvrir l’explorateur</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
