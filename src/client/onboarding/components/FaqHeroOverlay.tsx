import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  HelpCircle,
  Search,
  X,
} from 'lucide-react';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import { PageNavigationTabs } from './PageNavigationTabs';
import { ToolsMenuButton } from './ToolsMenuButton';
import {
  FAQ_MANUAL_DATA,
  FaqDomain,
  FaqQuestion,
  getFaqDomainShortTitle,
} from '../data/faqData';

interface FaqHeroOverlayProps {
  isOpen: boolean;
  selectedDomain: number | null;
  onSelectDomain: (domainNumber: number | null) => void;
  onOpenAtelier?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onClose: () => void;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function FaqHeroOverlay({
  isOpen,
  selectedDomain,
  onSelectDomain,
  theme = 'dark',
  onClose,
}: FaqHeroOverlayProps) {
  const {
    isFullscreen,
    applyAutoFullscreenForView,
    registerFullscreenHost,
    updateRecordingContext,
  } = useScreenRecorder();
  const domains = FAQ_MANUAL_DATA.domaines;
  const totalDomains = domains.length;

  const initialDomainIndex =
    selectedDomain !== null
      ? Math.max(
          0,
          domains.findIndex((d) => d.domaine_numero === selectedDomain)
        )
      : 0;

  const [domainIndex, setDomainIndex] = useState(initialDomainIndex);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [activeQuestionNumero, setActiveQuestionNumero] = useState<number>(
    domains[initialDomainIndex]?.questions[0]?.numero ?? 1
  );
  const [expandedDomainNum, setExpandedDomainNum] = useState<number | null>(
    domains[initialDomainIndex]?.domaine_numero ?? 1
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyWithCommand, setOnlyWithCommand] = useState(false);
  const [copiedNumero, setCopiedNumero] = useState<number | null>(null);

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

  const safeDomainIndex = Math.max(0, Math.min(totalDomains - 1, domainIndex));
  const activeDomain = domains[safeDomainIndex] ?? domains[0];

  const normalizedQuery = useMemo(() => normalizeText(searchQuery.trim()), [searchQuery]);

  const filteredDomains: FaqDomain[] = useMemo(() => {
    if (!normalizedQuery && !onlyWithCommand) {
      return domains;
    }
    return domains
      .map((dom) => {
        const filteredQuestions = dom.questions.filter((q) => {
          if (onlyWithCommand && !q.exemple_commande) return false;
          if (!normalizedQuery) return true;
          const haystack = normalizeText(
            `${q.code} ${q.question} ${q.reponse} ${q.exemple_commande ?? ''}`
          );
          return haystack.includes(normalizedQuery);
        });
        return { ...dom, questions: filteredQuestions };
      })
      .filter((dom) => dom.questions.length > 0);
  }, [domains, normalizedQuery, onlyWithCommand]);

  const flatFilteredItems = useMemo(() => {
    const items: { domain: FaqDomain; question: FaqQuestion }[] = [];
    filteredDomains.forEach((dom) => {
      dom.questions.forEach((q) => {
        items.push({ domain: dom, question: q });
      });
    });
    return items;
  }, [filteredDomains]);

  const activeItemIndex = flatFilteredItems.findIndex(
    (item) => item.question.numero === activeQuestionNumero
  );
  const safeActiveItemIndex = activeItemIndex >= 0 ? activeItemIndex : 0;
  const currentEntry = flatFilteredItems[safeActiveItemIndex] ?? null;

  useEffect(() => {
    if (!isOpen) return;
    if (explorerOpen && currentEntry) {
      updateRecordingContext(
        'Manuel FAQ · Explorateur',
        `${currentEntry.question.code} — Domaine ${currentEntry.domain.domaine_numero}`
      );
    } else if (activeDomain) {
      updateRecordingContext(
        'Manuel FAQ',
        `Domaine ${activeDomain.domaine_numero} (${activeDomain.plage_questions})`
      );
    }
  }, [isOpen, explorerOpen, currentEntry, activeDomain, updateRecordingContext]);

  const goToDomainSlide = (target: number) => {
    const clamped = Math.max(0, Math.min(totalDomains - 1, target));
    const targetDom = domains[clamped];
    setDomainIndex(clamped);
    if (targetDom) {
      onSelectDomain(targetDom.domaine_numero);
      setExpandedDomainNum(targetDom.domaine_numero);
      if (targetDom.questions[0]) {
        setActiveQuestionNumero(targetDom.questions[0].numero);
      }
    }
  };

  const openExplorerAt = (domIdx: number, questionNum?: number, focusSearch = false) => {
    const targetDom = domains[domIdx] ?? domains[0];
    setDomainIndex(domIdx);
    setSearchQuery('');
    setOnlyWithCommand(false);
    if (targetDom) {
      onSelectDomain(targetDom.domaine_numero);
      setExpandedDomainNum(targetDom.domaine_numero);
      setActiveQuestionNumero(questionNum ?? targetDom.questions[0]?.numero ?? 1);
    }
    setExplorerOpen(true);
    if (focusSearch) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 60);
    }
  };

  const handleCopyCommand = (q: FaqQuestion) => {
    if (!q.exemple_commande) return;
    navigator.clipboard?.writeText(q.exemple_commande).catch(() => {});
    setCopiedNumero(q.numero);
    setTimeout(() => {
      setCopiedNumero((prev) => (prev === q.numero ? null : prev));
    }, 1800);
  };

  useEffect(() => {
    if (detailScrollRef.current) {
      detailScrollRef.current.scrollTop = 0;
    }
  }, [explorerOpen, activeQuestionNumero]);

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
            setActiveQuestionNumero(next.question.numero);
            setExpandedDomainNum(next.domain.domaine_numero);
          }
        } else if (!isTyping && e.key === 'ArrowLeft' && flatFilteredItems.length > 0) {
          const prev = flatFilteredItems[safeActiveItemIndex - 1];
          if (prev) {
            e.preventDefault();
            setActiveQuestionNumero(prev.question.numero);
            setExpandedDomainNum(prev.domain.domaine_numero);
          }
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = Math.min(totalDomains - 1, safeDomainIndex + 1);
        setDomainIndex(nextIdx);
        const targetDom = domains[nextIdx];
        if (targetDom) {
          onSelectDomain(targetDom.domaine_numero);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIdx = Math.max(0, safeDomainIndex - 1);
        setDomainIndex(prevIdx);
        const targetDom = domains[prevIdx];
        if (targetDom) {
          onSelectDomain(targetDom.domaine_numero);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    explorerOpen,
    flatFilteredItems,
    safeActiveItemIndex,
    safeDomainIndex,
    totalDomains,
    domains,
    onSelectDomain,
    onClose,
  ]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 bg-[#141414] text-[#f5f5f5] ${
        explorerOpen ? 'overflow-hidden' : 'overflow-y-auto'
      } ${theme === 'light' ? 'theme-light-overlay' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Manuel FAQ — Mode plein écran"
    >
      <div
        className={`mx-auto flex flex-col items-center transition-all ${
          isFullscreen
            ? 'min-h-dvh w-full max-w-none justify-between px-3 pt-3 pb-4 sm:px-6 sm:pt-4 sm:pb-5'
            : 'min-h-screen max-w-[1320px] px-4 pt-6 pb-10 sm:px-8 sm:pt-7'
        }`}
      >
        {/* Top Row: Active Page Tab + Navigation + Brand + Tools + Close */}
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PageNavigationTabs
              variant="overlay"
              tabs={[
                {
                  id: 'faq',
                  label: 'Manuel FAQ',
                  icon: <HelpCircle className="h-3.5 w-3.5" />,
                  active: true,
                },
              ]}
            />
            <span className="hidden text-xs text-[#a8a8a8] tabular-nums xl:inline">
              {FAQ_MANUAL_DATA.total_questions} questions · {totalDomains} domaines
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#f5f5f5]">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#8B0000] to-[#ec4899] text-base font-bold text-white">
              F
            </span>
            <span className="whitespace-nowrap">Manuel FAQ</span>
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

        {/* 10 Domain Progress Bars */}
        <div
          className={`mt-6 flex w-full max-w-[620px] gap-1.5 transition-opacity ${
            explorerOpen ? 'pointer-events-none opacity-30' : ''
          }`}
          role="tablist"
          aria-label="Domaines du Manuel FAQ"
        >
          {domains.map((dom, idx) => (
            <button
              key={dom.domaine_numero}
              type="button"
              role="tab"
              aria-selected={idx === safeDomainIndex}
              aria-label={`Domaine ${dom.domaine_numero} — ${getFaqDomainShortTitle(
                dom.domaine_numero,
                dom.titre
              )}`}
              onClick={() => goToDomainSlide(idx)}
              className={`h-1.5 flex-1 cursor-pointer rounded-sm transition-colors ${
                idx === safeDomainIndex ? 'bg-[#f5f5f5]' : 'bg-[#3a3a3a] hover:bg-[#525252]'
              }`}
            />
          ))}
        </div>

        <p
          className={`mt-3 text-xs font-medium text-[#a8a8a8] tabular-nums transition-opacity ${
            explorerOpen ? 'pointer-events-none opacity-30' : ''
          }`}
        >
          Domaine {safeDomainIndex + 1} sur {totalDomains} · {activeDomain.plage_questions}
        </p>

        {/* Main Sliding Carousel Stage */}
        <div
          className={`relative mt-4 flex w-full flex-1 min-h-0 flex-col ${
            isFullscreen ? 'max-w-none' : 'max-w-[1160px] justify-center'
          }`}
        >
          <button
            type="button"
            disabled={safeDomainIndex === 0}
            onClick={() => goToDomainSlide(safeDomainIndex - 1)}
            aria-label="Domaine FAQ précédent"
            className={`absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5] shadow-lg transition-colors md:inline-flex ${
              isFullscreen ? 'left-3 md:left-4' : '-left-2 md:-left-5'
            } ${
              safeDomainIndex === 0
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
                goToDomainSlide(safeDomainIndex + (diff < 0 ? 1 : -1));
              }
              touchStartX.current = null;
            }}
          >
            <div
              className={`flex transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
                isFullscreen ? 'flex-1 min-h-0 items-stretch' : ''
              }`}
              style={{ transform: `translateX(-${safeDomainIndex * 100}%)` }}
            >
              {domains.map((dom, domIdx) => {
                const commandCount = dom.questions.filter((q) =>
                  Boolean(q.exemple_commande)
                ).length;
                const shortTitle = getFaqDomainShortTitle(dom.domaine_numero, dom.titre);

                return (
                  <section
                    key={dom.domaine_numero}
                    className={`grid w-full shrink-0 grid-cols-1 md:grid-cols-2 ${
                      isFullscreen
                        ? 'min-h-full md:min-h-[540px]'
                        : 'min-h-[480px] md:min-h-[520px]'
                    }`}
                  >
                    {/* Left Panel: Interactive Question Preview List */}
                    <div className="flex flex-col justify-between border-b border-[#2c2c2c] bg-[#141414]/85 p-6 sm:p-8 md:border-r md:border-b-0">
                      <div className="min-h-0 flex-1 flex flex-col">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#a8a8a8] tabular-nums">
                          <span className="font-mono font-bold tracking-wider text-[#ec4899] uppercase">
                            Domaine {String(dom.domaine_numero).padStart(2, '0')} ·{' '}
                            {dom.plage_questions}
                          </span>
                          <span>{dom.questions.length} questions</span>
                        </div>

                        <p className="mt-2 text-xs font-medium text-[#d4d4d4]">
                          Accès direct aux questions de ce domaine :
                        </p>

                        <div
                          className={`mt-3 space-y-2 overflow-y-auto pr-1 ${
                            isFullscreen ? 'max-h-[52dvh]' : 'max-h-[330px]'
                          }`}
                        >
                          {dom.questions.map((q) => (
                            <button
                              key={q.numero}
                              type="button"
                              onClick={() => openExplorerAt(domIdx, q.numero)}
                              className="group flex w-full items-center gap-3 rounded-xl border border-[#2c2c2c] bg-[#1e1e1e] px-3.5 py-2.5 text-left transition-colors hover:border-[#ec4899]"
                            >
                              <span className="inline-flex h-6 min-w-8 shrink-0 items-center justify-center rounded-md bg-[#2c2c2c] px-1.5 font-mono text-[11px] font-bold text-[#f5f5f5] tabular-nums group-hover:bg-[#ec4899] group-hover:text-white">
                                {q.code}
                              </span>
                              <span className="min-w-0 flex-1 truncate text-xs font-medium text-[#e5e5e5] group-hover:text-white">
                                {q.question}
                              </span>
                              {q.exemple_commande && (
                                <span className="shrink-0 font-mono text-[10px] font-semibold text-[#ec4899]">
                                  CMD
                                </span>
                              )}
                              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#737373] transition-transform group-hover:translate-x-0.5 group-hover:text-[#ec4899]" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between rounded-xl border border-[#2c2c2c] bg-[#1e1e1e] px-4 py-2.5 text-xs tabular-nums">
                        <span className="text-[#a8a8a8]">
                          Plage couverte :{' '}
                          <strong className="text-[#f5f5f5]">{dom.plage_questions}</strong>
                        </span>
                        <span className="font-semibold text-[#ec4899]">
                          {commandCount} {commandCount > 1 ? 'commandes' : 'commande'}
                        </span>
                      </div>
                    </div>

                    {/* Right Panel: Domain Presentation & Actions */}
                    <div className="flex flex-col justify-center gap-4 p-7 sm:p-10 lg:px-12">
                      <span className="text-xs font-bold tracking-wider text-[#ec4899] uppercase">
                        DOMAINE {String(dom.domaine_numero).padStart(2, '0')} · {shortTitle}
                      </span>

                      <h2 className="text-balance text-2xl leading-tight font-bold text-[#f5f5f5] sm:text-[28px]">
                        {dom.titre}
                      </h2>

                      <p className="text-sm leading-relaxed text-[#a8a8a8] sm:text-base">
                        Réponses officielles du Manuel FAQ ({FAQ_MANUAL_DATA.version}) pour la
                        tranche {dom.plage_questions}.
                      </p>

                      <ul className="space-y-2">
                        <li className="flex items-start gap-2.5 text-sm leading-snug text-[#e5e5e5]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ec4899]" />
                          <span>
                            {dom.questions.length} questions-réponses structurées ({dom.plage_questions})
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5 text-sm leading-snug text-[#e5e5e5]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ec4899]" />
                          <span>
                            {commandCount > 0
                              ? `${commandCount} exemples de commandes E-audit prêts à copier`
                              : 'Bonnes pratiques et repères méthodologiques officiels'}
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5 text-sm leading-snug text-[#e5e5e5]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ec4899]" />
                          <span>
                            Recherche instantanée et menu coulissant sur les 100 questions
                          </span>
                        </li>
                      </ul>

                      <div className="inline-flex items-baseline gap-2.5 self-start rounded-xl border border-[#2c2c2c] bg-[#141414]/60 px-3.5 py-2 text-xs text-[#a8a8a8]">
                        <strong className="text-xl font-bold text-[#f5f5f5] tabular-nums">
                          {dom.questions.length}
                        </strong>
                        <span>questions dans ce domaine</span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => openExplorerAt(domIdx)}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#ec4899] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#db2777] whitespace-nowrap shrink-0"
                        >
                          <span>Consulter ce domaine</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => openExplorerAt(domIdx, undefined, true)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#ec4899] px-4 py-2.5 text-xs font-bold text-[#f5f5f5] transition-colors hover:bg-[#ec4899] hover:text-white whitespace-nowrap shrink-0"
                        >
                          <Search className="h-3.5 w-3.5" />
                          <span>Rechercher (Top 100)</span>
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
            disabled={safeDomainIndex === totalDomains - 1}
            onClick={() => goToDomainSlide(safeDomainIndex + 1)}
            aria-label="Domaine FAQ suivant"
            className={`absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5] shadow-lg transition-colors md:inline-flex ${
              isFullscreen ? 'right-3 md:right-4' : '-right-2 md:-right-5'
            } ${
              safeDomainIndex === totalDomains - 1
                ? 'cursor-not-allowed opacity-35'
                : 'hover:border-[#ec4899] hover:bg-[#ec4899] hover:text-white'
            } ${explorerOpen ? 'pointer-events-none opacity-30' : ''}`}
          >
            <ArrowRight className="h-5 w-5" />
          </button>

          {/* Full-Screen FAQ Explorer with Collapsible Domain & Question Menu */}
          {explorerOpen && (
            <div
              className={`fixed z-50 mx-auto flex flex-col overflow-hidden bg-[#1e1e1e] ${
                isFullscreen
                  ? 'inset-0 max-w-none rounded-none border-0'
                  : 'inset-1.5 max-w-[1520px] rounded-2xl border border-[#2c2c2c] shadow-[0_0_0_100vmax_rgba(0,0,0,0.78)] sm:inset-3'
              }`}
              role="dialog"
              aria-modal="true"
              aria-label="Explorateur complet du Manuel FAQ"
            >
              {/* Explorer Header */}
              <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#2c2c2c] px-5 py-3.5 sm:px-6">
                <div className="min-w-0">
                  <span className="block text-xs font-bold tracking-wider text-[#ec4899] uppercase tabular-nums">
                    {currentEntry
                      ? `Domaine ${String(currentEntry.domain.domaine_numero).padStart(2, '0')} · ${
                          currentEntry.domain.plage_questions
                        }`
                      : `Manuel FAQ · ${FAQ_MANUAL_DATA.total_questions} questions`}
                  </span>
                  <h3 className="truncate text-base font-bold text-[#f5f5f5] sm:text-lg">
                    {currentEntry ? currentEntry.domain.titre : 'Top 100 Questions & Réponses'}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <PageNavigationTabs
                    variant="overlay"
                    compact
                    alignMenu="right"
                    tabs={[
                      {
                        id: 'faq-explorer',
                        label: 'Manuel FAQ',
                        icon: <HelpCircle className="h-3 w-3" />,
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
                    <span>Domaines</span>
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

              {/* Explorer Body: Search + Collapsible Sliding Sidebar + Detail View */}
              <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-hidden md:grid-cols-[310px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
                {/* Left Sliding Collapsible Menu */}
                <aside className="flex min-h-0 max-h-52 flex-col overflow-hidden border-b border-[#2c2c2c] bg-[#141414]/60 md:h-full md:max-h-none md:border-r md:border-b-0">
                  <div className="shrink-0 space-y-2 border-b border-[#2c2c2c] p-3">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#a8a8a8]" />
                      <input
                        ref={searchInputRef}
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Rechercher (Q33, FRAP, CTR...)"
                        aria-label="Rechercher dans les 100 questions FAQ"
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

                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setOnlyWithCommand((prev) => !prev)}
                        className={`rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                          onlyWithCommand
                            ? 'border-[#ec4899] bg-[#ec4899]/15 text-[#ec4899]'
                            : 'border-[#2c2c2c] bg-[#1e1e1e] text-[#a8a8a8] hover:text-white'
                        }`}
                      >
                        Avec commande
                      </button>
                      <span className="font-mono text-[#a8a8a8] tabular-nums">
                        {flatFilteredItems.length} / {FAQ_MANUAL_DATA.total_questions}
                      </span>
                    </div>
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
                    {filteredDomains.length === 0 ? (
                      <div className="rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] p-4 text-center text-xs text-[#a8a8a8]">
                        <p>Aucun résultat trouvé.</p>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setOnlyWithCommand(false);
                          }}
                          className="mt-2 font-semibold text-[#ec4899] hover:underline"
                        >
                          Réinitialiser
                        </button>
                      </div>
                    ) : (
                      filteredDomains.map((dom) => {
                        const isFiltering = Boolean(normalizedQuery || onlyWithCommand);
                        const isExpanded = isFiltering || expandedDomainNum === dom.domaine_numero;
                        const isCurrentDom =
                          currentEntry?.domain.domaine_numero === dom.domaine_numero;

                        return (
                          <div key={dom.domaine_numero} className="mb-2 last:mb-0">
                            <button
                              type="button"
                              onClick={() => {
                                if (isFiltering) {
                                  if (dom.questions[0]) {
                                    setActiveQuestionNumero(dom.questions[0].numero);
                                  }
                                  return;
                                }
                                setExpandedDomainNum((prev) =>
                                  prev === dom.domaine_numero ? null : dom.domaine_numero
                                );
                              }}
                              aria-expanded={isExpanded}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                                isCurrentDom
                                  ? 'bg-[#262626] text-white'
                                  : 'text-[#d4d4d4] hover:bg-[#242424] hover:text-white'
                              }`}
                            >
                              <span className="truncate">
                                <span className="mr-1.5 font-mono text-[11px] text-[#ec4899] tabular-nums">
                                  {String(dom.domaine_numero).padStart(2, '0')}
                                </span>
                                <span>
                                  {getFaqDomainShortTitle(dom.domaine_numero, dom.titre)}
                                </span>
                              </span>
                              <span className="flex shrink-0 items-center gap-1.5">
                                <span className="font-mono text-[10px] text-[#a8a8a8] tabular-nums">
                                  {dom.questions.length}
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
                                {dom.questions.map((q) => {
                                  const isSelectedQ =
                                    currentEntry?.question.numero === q.numero;
                                  return (
                                    <button
                                      key={q.numero}
                                      type="button"
                                      onClick={() => {
                                        setActiveQuestionNumero(q.numero);
                                        const foundIdx = domains.findIndex(
                                          (d) => d.domaine_numero === dom.domaine_numero
                                        );
                                        if (foundIdx >= 0) {
                                          setDomainIndex(foundIdx);
                                          onSelectDomain(dom.domaine_numero);
                                        }
                                      }}
                                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                                        isSelectedQ
                                          ? 'bg-[#ec4899] font-bold text-white'
                                          : 'text-[#d4d4d4] hover:bg-[#2c2c2c]'
                                      }`}
                                    >
                                      <span className="truncate">
                                        <span className="mr-1 font-mono text-[10px] opacity-85 tabular-nums">
                                          {q.code}
                                        </span>
                                        <span>{q.question}</span>
                                      </span>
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
                    <>
                      <div
                        ref={detailScrollRef}
                        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 pb-8 sm:p-8 sm:pb-10"
                      >
                        <div className="space-y-5">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#a8a8a8]">
                              <span className="font-mono font-bold text-[#ec4899] tabular-nums">
                                {currentEntry.question.code}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                Domaine {String(currentEntry.domain.domaine_numero).padStart(2, '0')} —{' '}
                                {getFaqDomainShortTitle(
                                  currentEntry.domain.domaine_numero,
                                  currentEntry.domain.titre
                                )}
                              </span>
                              {currentEntry.question.exemple_commande && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-semibold text-[#ec4899]">
                                    Exemple de commande inclus
                                  </span>
                                </>
                              )}
                            </div>

                            <h4 className="mt-2 text-lg leading-snug font-bold text-[#f5f5f5] sm:text-xl">
                              {currentEntry.question.question}
                            </h4>
                          </div>

                          <div className="rounded-xl border border-[#2c2c2c] bg-[#141414] px-5 py-4 text-sm leading-relaxed text-[#e5e5e5] sm:text-[15px]">
                            <p className="whitespace-pre-line">{currentEntry.question.reponse}</p>
                          </div>

                          {currentEntry.question.exemple_commande && (
                            <div className="rounded-xl border border-[#2c2c2c] bg-[#0d0d0d] p-4 text-[#f5f5f5]">
                              <div className="mb-2.5 flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[#ec4899]">
                                  Exemple de commande E-audit
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyCommand(currentEntry.question)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0"
                                >
                                  {copiedNumero === currentEntry.question.numero ? (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                                      <span>Copié</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3.5 w-3.5" />
                                      <span>Copier la commande</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[#e5e5e5] sm:text-[13px]">
                                {currentEntry.question.exemple_commande}
                              </pre>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#2c2c2c] bg-[#1e1e1e] px-5 py-3.5 sm:px-8">
                        <button
                          type="button"
                          disabled={safeActiveItemIndex === 0}
                          onClick={() => {
                            const prev = flatFilteredItems[safeActiveItemIndex - 1];
                            if (prev) {
                              setActiveQuestionNumero(prev.question.numero);
                              setExpandedDomainNum(prev.domain.domaine_numero);
                              const dIdx = domains.findIndex(
                                (d) => d.domaine_numero === prev.domain.domaine_numero
                              );
                              if (dIdx >= 0) setDomainIndex(dIdx);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] px-3.5 py-2 text-xs font-medium text-[#f5f5f5] transition-colors whitespace-nowrap shrink-0 ${
                            safeActiveItemIndex === 0
                              ? 'cursor-not-allowed opacity-35'
                              : 'hover:border-[#ec4899]'
                          }`}
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          <span>Question précédente</span>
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
                              setActiveQuestionNumero(next.question.numero);
                              setExpandedDomainNum(next.domain.domaine_numero);
                              const dIdx = domains.findIndex(
                                (d) => d.domaine_numero === next.domain.domaine_numero
                              );
                              if (dIdx >= 0) setDomainIndex(dIdx);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] px-3.5 py-2 text-xs font-medium text-[#f5f5f5] transition-colors whitespace-nowrap shrink-0 ${
                            safeActiveItemIndex >= flatFilteredItems.length - 1
                              ? 'cursor-not-allowed opacity-35'
                              : 'hover:border-[#ec4899]'
                          }`}
                        >
                          <span>Question suivante</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="my-auto p-6 text-center text-sm text-[#a8a8a8]">
                      Sélectionnez une question dans le menu coulissant à gauche ou ajustez votre
                      recherche.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Footer Controls */}
        <div
          className={`mt-4 flex w-full flex-wrap items-center justify-between gap-3 transition-opacity ${
            isFullscreen ? 'max-w-none' : 'max-w-[1160px]'
          } ${explorerOpen ? 'pointer-events-none opacity-30' : ''}`}
        >
          <button
            type="button"
            disabled={safeDomainIndex === 0}
            onClick={() => goToDomainSlide(safeDomainIndex - 1)}
            className={`rounded-lg border border-[#2c2c2c] px-5 py-2.5 text-sm font-medium text-[#f5f5f5] transition-colors whitespace-nowrap shrink-0 ${
              safeDomainIndex === 0 ? 'cursor-not-allowed opacity-35' : 'hover:border-[#ec4899]'
            }`}
          >
            Retour
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#2c2c2c] px-4 py-2.5 text-sm font-medium text-[#d4d4d4] transition-colors hover:border-[#f5f5f5] hover:text-white whitespace-nowrap shrink-0"
            >
              Vue liste FAQ
            </button>

            <button
              type="button"
              onClick={() => {
                if (safeDomainIndex === totalDomains - 1) {
                  onClose();
                } else {
                  goToDomainSlide(safeDomainIndex + 1);
                }
              }}
              className="rounded-lg bg-[#ec4899] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#db2777] whitespace-nowrap shrink-0"
            >
              {safeDomainIndex === totalDomains - 1 ? 'Terminer' : 'Suivant'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
