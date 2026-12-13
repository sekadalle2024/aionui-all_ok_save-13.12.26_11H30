import { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ChevronsDownUp,
  ChevronsUpDown,
  Copy,
  Maximize2,
  RotateCcw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import {
  ETUDE_CAS_DATA,
  EtudeCasChoiceKey,
  EtudeCasItem,
  EtudeCasSoftwareGroup,
  TOTAL_ETUDE_CAS,
  getEtudeCasKey,
} from '../data/etudeCasData';
import { EtudeCasHeroOverlay } from './EtudeCasHeroOverlay';
import { PageNavigationTabs } from './PageNavigationTabs';

interface EtudeCasViewProps {
  selectedSoftwareId: string | null;
  onSelectSoftwareId: (softwareId: string | null) => void;
  slideOpen: boolean;
  onOpenSlide: () => void;
  onCloseSlide: () => void;
  onOpenAtelier?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

const CHOICE_KEYS: EtudeCasChoiceKey[] = ['A', 'B', 'C', 'D'];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function EtudeCasView({
  selectedSoftwareId,
  onSelectSoftwareId,
  slideOpen,
  onOpenSlide,
  onCloseSlide,
  theme = 'light',
  onToggleTheme,
}: EtudeCasViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openCases, setOpenCases] = useState<Record<string, boolean>>(() => {
    const firstSw = ETUDE_CAS_DATA.softwares[0];
    const firstCase = firstSw?.cases[0];
    if (firstSw && firstCase) {
      return { [getEtudeCasKey(firstSw.id, firstCase.QCM_no)]: true };
    }
    return {};
  });
  const [selectedChoices, setSelectedChoices] = useState<Record<string, EtudeCasChoiceKey>>({});
  const [revealedCases, setRevealedCases] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showOverviewMeta, setShowOverviewMeta] = useState(false);

  const normalizedQuery = useMemo(() => normalizeText(searchQuery.trim()), [searchQuery]);

  const filteredSoftwares = useMemo(() => {
    const base =
      selectedSoftwareId === null
        ? ETUDE_CAS_DATA.softwares
        : ETUDE_CAS_DATA.softwares.filter((sw) => sw.id === selectedSoftwareId);

    return base
      .map((sw) => {
        const filteredCases = sw.cases.filter((c) => {
          if (!normalizedQuery) return true;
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
  }, [selectedSoftwareId, normalizedQuery]);

  const visibleCaseCount = useMemo(
    () => filteredSoftwares.reduce((sum, sw) => sum + sw.cases.length, 0),
    [filteredSoftwares]
  );

  const allVisibleExpanded = useMemo(() => {
    if (visibleCaseCount === 0) return false;
    return filteredSoftwares.every((sw) =>
      sw.cases.every((c) => Boolean(openCases[getEtudeCasKey(sw.id, c.QCM_no)]))
    );
  }, [filteredSoftwares, openCases, visibleCaseCount]);

  const toggleCaseOpen = (key: string) => {
    setOpenCases((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleExpandAll = () => {
    if (allVisibleExpanded) {
      setOpenCases({});
      return;
    }
    const next: Record<string, boolean> = { ...openCases };
    filteredSoftwares.forEach((sw) => {
      sw.cases.forEach((c) => {
        next[getEtudeCasKey(sw.id, c.QCM_no)] = true;
      });
    });
    setOpenCases(next);
  };

  const handleCopyWinningCommand = (key: string, commandText: string) => {
    navigator.clipboard?.writeText(commandText).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    onSelectSoftwareId(null);
  };

  const renderCaseRow = (item: EtudeCasItem, sw: EtudeCasSoftwareGroup) => {
    const caseKey = getEtudeCasKey(sw.id, item.QCM_no);
    const isExpanded = Boolean(openCases[caseKey]);
    const chosen = selectedChoices[caseKey];
    const isRevealed = Boolean(revealedCases[caseKey]);
    const isCorrect = isRevealed && chosen === item.Bonne_reponse;
    const winningCommand = item.Choix_de_reponses[item.Bonne_reponse];

    return (
      <div key={caseKey} className="bg-white transition-colors">
        <button
          type="button"
          onClick={() => toggleCaseOpen(caseKey)}
          aria-expanded={isExpanded}
          className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/80 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8B0000]"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-bold text-[#8B0000] tabular-nums">
                Cas #{String(item.QCM_no).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-700">{item.Logiciel}</span>
              <span aria-hidden="true">·</span>
              <span>
                {item.Phase} — {item.Etape_de_mission}
              </span>
              {isRevealed && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {isCorrect ? 'Corrigé · Validé' : `Corrigé · Réponse ${item.Bonne_reponse}`}
                  </span>
                </>
              )}
            </div>
            <h3 className="mt-1 text-sm font-semibold leading-snug text-slate-900">
              {item.Question}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
              {item.Etude_de_cas.replace(/\n+/g, ' ')}
            </p>
          </div>

          <span className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500">
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>

        {isExpanded && (
          <div className="space-y-4 border-t border-slate-100 bg-slate-50/50 px-5 py-5">
            {/* Context & Metadata */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span className="font-semibold text-[#8B0000]">{item.Norme_CRIPP}</span>
                <span>Cible : {item.Cible_concernee}</span>
              </div>
              <p className="text-[13px] leading-relaxed whitespace-pre-line text-slate-800">
                {item.Etude_de_cas}
              </p>
            </div>

            {/* Interactive Choices A / B / C / D */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-slate-900">{item.Question}</p>

              <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
                {CHOICE_KEYS.map((letter) => {
                  const cmdText = item.Choix_de_reponses[letter];
                  if (!cmdText) return null;
                  const isSelected = chosen === letter;
                  const isWinning = letter === item.Bonne_reponse;

                  let cardStyle = 'border-slate-200 bg-white hover:border-[#8B0000]/50';
                  let badgeStyle = 'bg-slate-100 text-slate-700';

                  if (isRevealed) {
                    if (isWinning) {
                      cardStyle = 'border-emerald-300 bg-emerald-50/70';
                      badgeStyle = 'bg-emerald-600 text-white';
                    } else if (isSelected && !isWinning) {
                      cardStyle = 'border-rose-300 bg-rose-50/70';
                      badgeStyle = 'bg-rose-600 text-white';
                    }
                  } else if (isSelected) {
                    cardStyle = 'border-[#8B0000] bg-rose-50/40';
                    badgeStyle = 'bg-[#8B0000] text-white';
                  }

                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() =>
                        setSelectedChoices((prev) => ({ ...prev, [caseKey]: letter }))
                      }
                      className={`flex flex-col rounded-xl border p-3.5 text-left transition-colors ${cardStyle}`}
                    >
                      <div className="mb-2 flex w-full items-center justify-between gap-2">
                        <span
                          className={`inline-flex h-6 min-w-6 items-center justify-center rounded-md px-2 font-mono text-xs font-bold ${badgeStyle}`}
                        >
                          Choix {letter}
                        </span>
                        {isRevealed && isWinning && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Bonne commande</span>
                          </span>
                        )}
                        {isRevealed && isSelected && !isWinning && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700">
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Incorrect</span>
                          </span>
                        )}
                      </div>
                      <pre className="w-full overflow-x-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-slate-800">
                        {cmdText}
                      </pre>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedCases((prev) => ({ ...prev, [caseKey]: true }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{isRevealed ? 'Correction affichée' : 'Corriger ce cas'}</span>
                  </button>

                  {isRevealed && (
                    <button
                      type="button"
                      onClick={() => {
                        setRevealedCases((prev) => ({ ...prev, [caseKey]: false }));
                        setSelectedChoices((prev) => {
                          const copy = { ...prev };
                          delete copy[caseKey];
                          return copy;
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Masquer / Réessayer</span>
                    </button>
                  )}
                </div>

                {isRevealed && (
                  <button
                    type="button"
                    onClick={() => handleCopyWinningCommand(caseKey, winningCommand)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] whitespace-nowrap shrink-0"
                  >
                    {copiedKey === caseKey ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Commande copiée</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#8B0000]" />
                        <span>Copier la bonne commande</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Revealed Correction: Distractor Analysis + Variable Breakdown */}
            {isRevealed && (
              <div className="space-y-4 border-t border-slate-200 pt-4">
                {/* Analyse des autres choix */}
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <h4 className="text-xs font-bold tracking-wide text-[#8B0000] uppercase">
                    Analyse des autres choix (erreurs fréquentes)
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700">
                    {Object.entries(item.Analyse_des_autres_choix).map(([choiceLabel, reason]) =>
                      reason ? (
                        <li key={choiceLabel} className="flex items-baseline gap-2">
                          <span className="shrink-0 font-mono font-bold text-slate-900">
                            {choiceLabel} :
                          </span>
                          <span>{reason}</span>
                        </li>
                      ) : null
                    )}
                  </ul>
                </div>

                {/* Explication détaillée des variables */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                    <h4 className="text-xs font-bold tracking-wide text-slate-900 uppercase">
                      Décryptage des variables de la bonne commande (Choix {item.Bonne_reponse})
                    </h4>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {item.Explication_variables_bonne_reponse.map((v, vIdx) => (
                      <div key={`${v.Commande}-${vIdx}`} className="p-4 text-xs">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-rose-50 px-2 py-0.5 font-mono font-bold text-[#8B0000]">
                            {v.Commande}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500">
                            {v['Etape de mission']}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                          <p className="leading-relaxed text-slate-700">
                            <strong className="text-slate-900">Quoi :</strong> {v.Quoi}
                          </p>
                          <p className="leading-relaxed text-slate-700">
                            <strong className="text-slate-900">Pourquoi :</strong> {v.Pourquoi}
                          </p>
                          <p className="leading-relaxed text-slate-700">
                            <strong className="text-slate-900">Comment :</strong> {v.Comment}
                          </p>
                          <p className="leading-relaxed text-slate-700">
                            <strong className="text-slate-900">Corrélation :</strong>{' '}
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
              Étude de cas — Commandes · {TOTAL_ETUDE_CAS} cas pratiques ·{' '}
              {ETUDE_CAS_DATA.softwares.length} logiciels
            </p>
            <h1 className="mt-1.5 text-balance text-2xl font-bold tracking-tight text-slate-900">
              Études de cas pratiques sur les commandes par logiciel
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              Entraînez-vous sur des situations réelles de mission (Abidjan, Dakar, Douala,
              Cotonou, Bamako, Yaoundé, Lomé, Ouagadougou) : choisissez la bonne commande selon le
              logiciel, vérifiez la correction et maîtrisez le rôle de chaque variable.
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
              onClick={() => setShowOverviewMeta((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <BookOpenCheck className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>{showOverviewMeta ? 'Masquer logiciels' : 'Logiciels couverts'}</span>
            </button>
            <PageNavigationTabs
              variant="default"
              compact
              alignMenu="right"
              tabs={[
                {
                  id: 'etude-cas',
                  label: 'Études de cas',
                  icon: <BookOpenCheck className="h-3 w-3" />,
                  active: true,
                },
              ]}
            />
          </div>
        </div>

        {showOverviewMeta && (
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 md:grid-cols-2">
            {ETUDE_CAS_DATA.softwares.map((sw) => (
              <div
                key={sw.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#8B0000]">
                    Logiciel {String(sw.softwareNumber).padStart(2, '0')} · {sw.logiciel}
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                    {sw.cases.length} {sw.cases.length > 1 ? 'cas' : 'cas'}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-900">{sw.subtitle}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{sw.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Search & Software Filter Controls */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un cas, une étape (Design, DD155, Collecte...), une variable ([Demo], [Modele]...)..."
              aria-label="Rechercher dans les études de cas"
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

          <button
            type="button"
            onClick={handleToggleExpandAll}
            disabled={visibleCaseCount === 0}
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

        {/* Software Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1.5">
          <button
            type="button"
            onClick={() => onSelectSoftwareId(null)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedSoftwareId === null
                ? 'bg-white font-semibold text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tous les logiciels ({TOTAL_ETUDE_CAS})
          </button>

          {ETUDE_CAS_DATA.softwares.map((sw) => {
            const isActive = selectedSoftwareId === sw.id;
            return (
              <button
                key={sw.id}
                type="button"
                onClick={() => onSelectSoftwareId(sw.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white font-semibold text-[#8B0000] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="font-mono tabular-nums">
                  {String(sw.softwareNumber).padStart(2, '0')}
                </span>
                {' · '}
                {sw.logiciel} ({sw.cases.length})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="tabular-nums">
            {visibleCaseCount} {visibleCaseCount > 1 ? 'études de cas affichées' : 'étude de cas affichée'} sur{' '}
            {TOTAL_ETUDE_CAS}
          </span>
          {(searchQuery || selectedSoftwareId !== null) && (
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

      {/* Case Studies List Grouped by Logiciel */}
      {filteredSoftwares.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Aucune étude de cas ne correspond à votre recherche
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Essayez un autre mot-clé ou réinitialisez les filtres pour consulter tous les logiciels.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex items-center rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white hover:bg-[#700000]"
          >
            Afficher toutes les études de cas
          </button>
        </section>
      ) : (
        <div className="space-y-4">
          {filteredSoftwares.map((sw) => (
            <section
              key={sw.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#8B0000] tabular-nums">
                    Logiciel {String(sw.softwareNumber).padStart(2, '0')} · {sw.logiciel}
                  </p>
                  <h2 className="mt-0.5 text-sm font-bold text-slate-900">{sw.subtitle}</h2>
                </div>
                <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                  {sw.cases.length} {sw.cases.length > 1 ? 'études de cas' : 'étude de cas'}
                </span>
              </div>

              <div className="divide-y divide-slate-200">
                {sw.cases.map((item) => renderCaseRow(item, sw))}
              </div>
            </section>
          ))}
        </div>
      )}

      {slideOpen && (
        <EtudeCasHeroOverlay
          isOpen={slideOpen}
          selectedSoftwareId={selectedSoftwareId}
          onSelectSoftwareId={onSelectSoftwareId}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onClose={onCloseSlide}
        />
      )}
    </div>
  );
}
