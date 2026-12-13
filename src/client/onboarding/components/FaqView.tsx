import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  ChevronsDownUp,
  ChevronsUpDown,
  Copy,
  HelpCircle,
  Maximize2,
  Search,
  X,
} from 'lucide-react';
import {
  FAQ_MANUAL_DATA,
  FaqDomain,
  FaqQuestion,
  getFaqDomainShortTitle,
} from '../data/faqData';
import { FaqHeroOverlay } from './FaqHeroOverlay';
import { PageNavigationTabs } from './PageNavigationTabs';

interface FaqViewProps {
  selectedDomain: number | null;
  onSelectDomain: (domainNumber: number | null) => void;
  slideOpen: boolean;
  onOpenSlide: () => void;
  onCloseSlide: () => void;
  onOpenAtelier?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function FaqView({
  selectedDomain,
  onSelectDomain,
  slideOpen,
  onOpenSlide,
  onCloseSlide,
  theme = 'light',
  onToggleTheme,
}: FaqViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyWithCommand, setOnlyWithCommand] = useState(false);
  const [openQuestions, setOpenQuestions] = useState<Record<number, boolean>>({ 1: true });
  const [copiedNumero, setCopiedNumero] = useState<number | null>(null);
  const [showMetaDetails, setShowMetaDetails] = useState(false);

  const normalizedQuery = useMemo(() => normalizeText(searchQuery.trim()), [searchQuery]);

  const totalWithCommands = useMemo(
    () =>
      FAQ_MANUAL_DATA.domaines.reduce(
        (acc, dom) => acc + dom.questions.filter((q) => Boolean(q.exemple_commande)).length,
        0
      ),
    []
  );

  const filteredDomains = useMemo(() => {
    const activeDomains =
      selectedDomain === null
        ? FAQ_MANUAL_DATA.domaines
        : FAQ_MANUAL_DATA.domaines.filter((d) => d.domaine_numero === selectedDomain);

    return activeDomains
      .map((dom) => {
        const questions = dom.questions.filter((q) => {
          if (onlyWithCommand && !q.exemple_commande) return false;
          if (!normalizedQuery) return true;
          const haystack = normalizeText(
            `${q.code} ${q.question} ${q.reponse} ${q.exemple_commande ?? ''}`
          );
          return haystack.includes(normalizedQuery);
        });
        return { ...dom, questions };
      })
      .filter((dom) => dom.questions.length > 0);
  }, [selectedDomain, onlyWithCommand, normalizedQuery]);

  const visibleQuestionCount = useMemo(
    () => filteredDomains.reduce((sum, dom) => sum + dom.questions.length, 0),
    [filteredDomains]
  );

  const allVisibleExpanded = useMemo(() => {
    if (visibleQuestionCount === 0) return false;
    return filteredDomains.every((dom) => dom.questions.every((q) => Boolean(openQuestions[q.numero])));
  }, [filteredDomains, openQuestions, visibleQuestionCount]);

  const toggleQuestion = (numero: number) => {
    setOpenQuestions((prev) => ({ ...prev, [numero]: !prev[numero] }));
  };

  const handleToggleExpandAll = () => {
    if (allVisibleExpanded) {
      setOpenQuestions({});
      return;
    }
    const nextState: Record<number, boolean> = { ...openQuestions };
    filteredDomains.forEach((dom) => {
      dom.questions.forEach((q) => {
        nextState[q.numero] = true;
      });
    });
    setOpenQuestions(nextState);
  };

  const handleCopyCommand = (q: FaqQuestion) => {
    if (!q.exemple_commande) return;
    navigator.clipboard?.writeText(q.exemple_commande).catch(() => {});
    setCopiedNumero(q.numero);
    setTimeout(() => {
      setCopiedNumero((prev) => (prev === q.numero ? null : prev));
    }, 1800);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setOnlyWithCommand(false);
    onSelectDomain(null);
  };

  const renderQuestionRow = (q: FaqQuestion, dom: FaqDomain) => {
    const isExpanded = Boolean(openQuestions[q.numero]);
    const hasCommand = Boolean(q.exemple_commande);

    return (
      <div key={q.numero} className="bg-white transition-colors">
        <button
          type="button"
          onClick={() => toggleQuestion(q.numero)}
          aria-expanded={isExpanded}
          className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/80 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8B0000]"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-bold text-[#8B0000] tabular-nums">{q.code}</span>
              <span aria-hidden="true">·</span>
              <span>
                Domaine {String(dom.domaine_numero).padStart(2, '0')} —{' '}
                {getFaqDomainShortTitle(dom.domaine_numero, dom.titre)}
              </span>
              {hasCommand && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-700">Exemple de commande inclus</span>
                </>
              )}
            </div>
            <h3 className="mt-1 text-sm font-semibold leading-snug text-slate-900">
              {q.question}
            </h3>
          </div>

          <span className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500">
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>

        {isExpanded && (
          <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4 space-y-3">
            <p className="text-[13px] leading-relaxed text-slate-700 whitespace-pre-line">
              {q.reponse}
            </p>

            {q.exemple_commande && (
              <div className="rounded-lg border border-slate-200 bg-slate-900 p-3.5 text-slate-100">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-300">
                    Exemple de commande E-audit
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCommand(q)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
                  >
                    {copiedNumero === q.numero ? (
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
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
                  {q.exemple_commande}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header / Overview Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#8B0000]">
              Manuel FAQ Officiel · {FAQ_MANUAL_DATA.total_questions} questions-réponses ·{' '}
              {FAQ_MANUAL_DATA.total_domaines} domaines
            </p>
            <h1 className="mt-1.5 text-balance text-2xl font-bold tracking-tight text-slate-900">
              Top 100 Questions &amp; Réponses sur la Suite E-audit
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              Retrouvez les réponses officielles sur les 6 logiciels, le menu Démarrer, les
              boutons de l’interface, les variables de commande, E-audit pro, E-révision et les
              bonnes pratiques conformes aux normes du CRIPP.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSlide}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Mode plein écran</span>
            </button>
            <button
              type="button"
              onClick={() => setShowMetaDetails((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>{showMetaDetails ? 'Masquer objectifs' : 'Public & objectifs'}</span>
            </button>
            <PageNavigationTabs
              variant="default"
              compact
              alignMenu="right"
              tabs={[
                {
                  id: 'faq',
                  label: 'Manuel FAQ',
                  icon: <HelpCircle className="h-3 w-3" />,
                  active: true,
                },
              ]}
            />
          </div>
        </div>

        {showMetaDetails && (
          <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 md:grid-cols-2">
            <div>
              <h2 className="text-xs font-bold text-slate-900">Public cible</h2>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {FAQ_MANUAL_DATA.public_cible.map((role) => (
                  <li key={role} className="flex items-baseline gap-2">
                    <span className="text-[#8B0000]" aria-hidden="true">
                      •
                    </span>
                    <span>{role}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-900">Objectifs de ce manuel FAQ</h2>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {FAQ_MANUAL_DATA.objectifs.map((obj) => (
                  <li key={obj} className="flex items-baseline gap-2">
                    <span className="text-[#8B0000]" aria-hidden="true">
                      •
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* Search & Filter Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par mot-clé, variable ([Command], FRAP, CRIPP...) ou numéro (Q33)..."
              aria-label="Rechercher dans les 100 questions FAQ"
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pr-9 pl-10 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#8B0000] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Effacer la recherche"
                className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setOnlyWithCommand((prev) => !prev)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                onlyWithCommand
                  ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Avec commande ({totalWithCommands})
            </button>

            <button
              type="button"
              onClick={handleToggleExpandAll}
              disabled={visibleQuestionCount === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              {allVisibleExpanded ? (
                <>
                  <ChevronsDownUp className="h-3.5 w-3.5" />
                  <span>Tout replier</span>
                </>
              ) : (
                <>
                  <ChevronsUpDown className="h-3.5 w-3.5" />
                  <span>Tout déplier</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Domain Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1.5">
          <button
            type="button"
            onClick={() => onSelectDomain(null)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedDomain === null
                ? 'bg-white font-semibold text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tous les domaines ({FAQ_MANUAL_DATA.total_questions})
          </button>

          {FAQ_MANUAL_DATA.domaines.map((dom) => {
            const isActive = selectedDomain === dom.domaine_numero;
            return (
              <button
                key={dom.domaine_numero}
                type="button"
                onClick={() => onSelectDomain(dom.domaine_numero)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white font-semibold text-[#8B0000] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="font-mono tabular-nums">
                  {String(dom.domaine_numero).padStart(2, '0')}
                </span>
                {' · '}
                {getFaqDomainShortTitle(dom.domaine_numero, dom.titre)}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="tabular-nums">
            {visibleQuestionCount}{' '}
            {visibleQuestionCount > 1 ? 'questions affichées' : 'question affichée'} sur{' '}
            {FAQ_MANUAL_DATA.total_questions}
          </span>
          {(searchQuery || onlyWithCommand || selectedDomain !== null) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-semibold text-[#8B0000] hover:underline"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      </section>

      {/* Questions List Grouped by Domain */}
      {filteredDomains.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Aucune question ne correspond à votre recherche
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Essayez un autre mot-clé ou réinitialisez les filtres pour consulter les 100
            questions-réponses.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex items-center rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white hover:bg-[#700000]"
          >
            Afficher les 100 questions
          </button>
        </section>
      ) : (
        <div className="space-y-4">
          {filteredDomains.map((dom) => (
            <section
              key={dom.domaine_numero}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#8B0000] tabular-nums">
                    Domaine {String(dom.domaine_numero).padStart(2, '0')} · {dom.plage_questions}
                  </p>
                  <h2 className="mt-0.5 text-sm font-bold text-slate-900">{dom.titre}</h2>
                </div>
                <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                  {dom.questions.length} {dom.questions.length > 1 ? 'questions' : 'question'}
                </span>
              </div>

              <div className="divide-y divide-slate-200">
                {dom.questions.map((q) => renderQuestionRow(q, dom))}
              </div>
            </section>
          ))}
        </div>
      )}

      {slideOpen && (
        <FaqHeroOverlay
          isOpen={slideOpen}
          selectedDomain={selectedDomain}
          onSelectDomain={onSelectDomain}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onClose={onCloseSlide}
        />
      )}
    </div>
  );
}
