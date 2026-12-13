import { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Download,
  Edit3,
  FileText,
  NotebookPen,
  Plus,
  RotateCcw,
  Save,
  Search,
  StickyNote,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { useAppNavigation } from '../contexts/AppNavigationContext';
import {
  CiaNoteSourceType,
  CiaNoteTag,
  CiaUserNote,
  useCiaToolbox,
} from '../contexts/CiaToolboxContext';
import { PageNavigationTabs } from './PageNavigationTabs';

const SOURCE_LABELS: Record<CiaNoteSourceType, string> = {
  cours: 'Cours',
  qcm: 'QCM',
  'examen-blanc': 'Examen Blanc',
  libre: 'Note libre',
};

const TAG_LABELS: Record<CiaNoteTag, string> = {
  synthese: 'Synthèse',
  important: 'Important',
  a_revoir: 'À revoir',
  astuce: 'Astuce',
};

export function NotesView() {
  const nav = useAppNavigation();
  const {
    notes,
    updateNote,
    deleteNote,
    openNoteComposer,
    exportNotesMarkdown,
    exportNotesCsv,
  } = useCiaToolbox();

  const [viewMode, setViewMode] = useState<'integralite' | 'fiches'>('integralite');
  const [sourceFilter, setSourceFilter] = useState<'all' | CiaNoteSourceType>('all');
  const [partieFilter, setPartieFilter] = useState<string>('all');
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [chapitreFilter, setChapitreFilter] = useState<string>('all');
  const [titreFilter, setTitreFilter] = useState<string>('all');
  const [tagFilter, setTagFilter] = useState<'all' | CiaNoteTag>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineEditText, setInlineEditText] = useState('');
  const [inlineEditTag, setInlineEditTag] = useState<CiaNoteTag>('synthese');
  const [inlineEditTitle, setInlineEditTitle] = useState('');

  const availableParties = useMemo(
    () => Array.from(new Set(notes.map((n) => n.partie).filter(Boolean))).sort(),
    [notes]
  );

  const availableSections = useMemo(() => {
    const scoped =
      partieFilter === 'all' ? notes : notes.filter((n) => n.partie === partieFilter);
    return Array.from(new Set(scoped.map((n) => n.section).filter(Boolean))).sort();
  }, [notes, partieFilter]);

  const availableChapitres = useMemo(() => {
    const scoped = notes.filter((n) => {
      if (partieFilter !== 'all' && n.partie !== partieFilter) return false;
      if (sectionFilter !== 'all' && n.section !== sectionFilter) return false;
      return true;
    });
    return Array.from(new Set(scoped.map((n) => n.chapitre).filter(Boolean))).sort();
  }, [notes, partieFilter, sectionFilter]);

  const availableTitres = useMemo(() => {
    const scoped = notes.filter((n) => {
      if (partieFilter !== 'all' && n.partie !== partieFilter) return false;
      if (sectionFilter !== 'all' && n.section !== sectionFilter) return false;
      if (chapitreFilter !== 'all' && n.chapitre !== chapitreFilter) return false;
      return true;
    });
    return Array.from(new Set(scoped.map((n) => n.titre).filter(Boolean))).sort();
  }, [notes, partieFilter, sectionFilter, chapitreFilter]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (sourceFilter !== 'all' && n.sourceType !== sourceFilter) return false;
      if (partieFilter !== 'all' && n.partie !== partieFilter) return false;
      if (sectionFilter !== 'all' && n.section !== sectionFilter) return false;
      if (chapitreFilter !== 'all' && n.chapitre !== chapitreFilter) return false;
      if (titreFilter !== 'all' && n.titre !== titreFilter) return false;
      if (tagFilter !== 'all' && n.tag !== tagFilter) return false;
      if (!q) return true;
      const hay =
        `${n.titre} ${n.content} ${n.partie} ${n.section} ${n.chapitre} ${n.itemCode ?? ''} ${SOURCE_LABELS[n.sourceType]} ${TAG_LABELS[n.tag]}`.toLowerCase();
      return hay.includes(q);
    });
  }, [
    notes,
    sourceFilter,
    partieFilter,
    sectionFilter,
    chapitreFilter,
    titreFilter,
    tagFilter,
    searchQuery,
  ]);

  const countsBySource = useMemo(() => {
    return {
      cours: notes.filter((n) => n.sourceType === 'cours').length,
      qcm: notes.filter((n) => n.sourceType === 'qcm').length,
      'examen-blanc': notes.filter((n) => n.sourceType === 'examen-blanc').length,
      libre: notes.filter((n) => n.sourceType === 'libre').length,
    };
  }, [notes]);

  const hasActiveFilters =
    sourceFilter !== 'all' ||
    partieFilter !== 'all' ||
    sectionFilter !== 'all' ||
    chapitreFilter !== 'all' ||
    titreFilter !== 'all' ||
    tagFilter !== 'all' ||
    Boolean(searchQuery.trim());

  const resetFilters = () => {
    setSourceFilter('all');
    setPartieFilter('all');
    setSectionFilter('all');
    setChapitreFilter('all');
    setTitreFilter('all');
    setTagFilter('all');
    setSearchQuery('');
  };

  const startInlineEdit = (note: CiaUserNote) => {
    setInlineEditId(note.id);
    setInlineEditText(note.content);
    setInlineEditTag(note.tag);
    setInlineEditTitle(note.titre);
  };

  const saveInlineEdit = (id: string) => {
    if (!inlineEditText.trim()) return;
    updateNote(id, {
      content: inlineEditText.trim(),
      tag: inlineEditTag,
      titre: inlineEditTitle.trim() || 'Note de révision',
    });
    setInlineEditId(null);
  };

  const renderSourceIcon = (type: CiaNoteSourceType) => {
    if (type === 'cours') return <BookOpen className="h-3.5 w-3.5 text-[#8B0000]" />;
    if (type === 'qcm') return <ClipboardCheck className="h-3.5 w-3.5 text-[#8B0000]" />;
    if (type === 'examen-blanc') return <Timer className="h-3.5 w-3.5 text-[#8B0000]" />;
    return <StickyNote className="h-3.5 w-3.5 text-[#8B0000]" />;
  };

  return (
    <div className="space-y-5">
      {/* Header Overview Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#8B0000]">
                <NotebookPen className="h-3.5 w-3.5" />
                <span>Carnet de révision CIA &amp; E-audit</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{notes.length} note(s) enregistrée(s)</span>
              <span aria-hidden="true">·</span>
              <span>{countsBySource.cours} Cours</span>
              <span aria-hidden="true">·</span>
              <span>{countsBySource.qcm} QCM</span>
              <span aria-hidden="true">·</span>
              <span>{countsBySource['examen-blanc']} Examen Blanc</span>
            </div>

            <h1 className="mt-1.5 text-balance text-2xl font-bold tracking-tight text-slate-900">
              Mes Notes de Cours &amp; Questions QCM
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              Centralisez vos annotations prises depuis les cours, les QCM ou l’Examen Blanc.
              Consultez-les en intégralité ou filtrez par partie, section, chapitre et titre.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openNoteComposer({ sourceType: 'libre' })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Nouvelle note</span>
            </button>

            {notes.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => exportNotesMarkdown(filteredNotes)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 text-[#8B0000]" />
                  <span>Export .md</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportNotesCsv(filteredNotes)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#8B0000]" />
                  <span>Export CSV</span>
                </button>
              </>
            )}

            {nav && (
              <button
                type="button"
                onClick={() => nav.goToDashboardCia()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BarChart3 className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>Dashboard CIA</span>
              </button>
            )}

            <PageNavigationTabs
              variant="default"
              compact
              alignMenu="right"
              tabs={[
                {
                  id: 'notes',
                  label: 'Mes Notes',
                  icon: <StickyNote className="h-3 w-3" />,
                  active: true,
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Filters & View Mode Panel */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher dans vos notes (mot-clé, norme, code question, chapitre)..."
              aria-label="Rechercher dans mes notes"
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

          {/* Reading mode switch: En intégralité vs Fiches */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="tablist"
              aria-label="Mode d'affichage des notes"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'integralite'}
                onClick={() => setViewMode('integralite')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'integralite'
                    ? 'bg-[#8B0000] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                En intégralité
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'fiches'}
                onClick={() => setViewMode('fiches')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'fiches'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Vue fiches
              </button>
            </div>
          </div>
        </div>

        {/* Nature filter tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1.5">
          {(
            [
              { id: 'all', label: `Toutes (${notes.length})` },
              { id: 'cours', label: `Cours (${countsBySource.cours})` },
              { id: 'qcm', label: `QCM (${countsBySource.qcm})` },
              {
                id: 'examen-blanc',
                label: `Examen Blanc (${countsBySource['examen-blanc']})`,
              },
              { id: 'libre', label: `Libres (${countsBySource.libre})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSourceFilter(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sourceFilter === item.id
                  ? 'bg-white font-semibold text-[#8B0000] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Cascading dropdown filters: Partie, Section, Chapitre, Titre, Tag */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <select
            aria-label="Filtrer par partie"
            value={partieFilter}
            onChange={(e) => {
              setPartieFilter(e.target.value);
              setSectionFilter('all');
              setChapitreFilter('all');
              setTitreFilter('all');
            }}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-[#8B0000] focus:bg-white focus:outline-none cursor-pointer"
          >
            <option value="all">Partie : Toutes</option>
            {availableParties.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrer par section"
            value={sectionFilter}
            onChange={(e) => {
              setSectionFilter(e.target.value);
              setChapitreFilter('all');
              setTitreFilter('all');
            }}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-[#8B0000] focus:bg-white focus:outline-none cursor-pointer"
          >
            <option value="all">Section : Toutes</option>
            {availableSections.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrer par chapitre"
            value={chapitreFilter}
            onChange={(e) => {
              setChapitreFilter(e.target.value);
              setTitreFilter('all');
            }}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-[#8B0000] focus:bg-white focus:outline-none cursor-pointer"
          >
            <option value="all">Chapitre : Tous</option>
            {availableChapitres.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrer par titre"
            value={titreFilter}
            onChange={(e) => setTitreFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-[#8B0000] focus:bg-white focus:outline-none cursor-pointer"
          >
            <option value="all">Titre : Tous</option>
            {availableTitres.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrer par catégorie"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value as 'all' | CiaNoteTag)}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-[#8B0000] focus:bg-white focus:outline-none cursor-pointer"
          >
            <option value="all">Catégorie : Toutes</option>
            {(Object.keys(TAG_LABELS) as CiaNoteTag[]).map((k) => (
              <option key={k} value={k}>
                {TAG_LABELS[k]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="tabular-nums">
            <strong className="text-slate-900">{filteredNotes.length}</strong> note(s) affichée(s)
            {notes.length > 0 ? ` sur ${notes.length}` : ''}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-[#8B0000] hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Réinitialiser les filtres</span>
            </button>
          )}
        </div>
      </section>

      {/* Notes Content */}
      {notes.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-rose-50 text-[#8B0000]">
            <NotebookPen className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900">
            Votre carnet de notes est vide pour le moment
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-slate-600">
            Cliquez sur le bouton « Note » présent sur les fiches de cours, les questions QCM,
            l’Examen Blanc ou dans la Toolbox CIA pour mémoriser vos synthèses et points clés.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => openNoteComposer({ sourceType: 'libre' })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#700000] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Prendre ma première note</span>
            </button>
            {nav && (
              <button
                type="button"
                onClick={() => nav.goToExamenCia('statique', false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>Aller aux cours E-CIA</span>
              </button>
            )}
          </div>
        </section>
      ) : filteredNotes.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Aucune note ne correspond aux filtres sélectionnés
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white hover:bg-[#700000] cursor-pointer"
          >
            Afficher toutes les notes ({notes.length})
          </button>
        </section>
      ) : viewMode === 'integralite' ? (
        /* Mode En intégralité : lecture continue et complète de toutes les notes filtrées */
        <section className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
          {filteredNotes.map((note, idx) => {
            const isEditing = inlineEditId === note.id;
            return (
              <article key={note.id} className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-bold text-[#8B0000] tabular-nums">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        {renderSourceIcon(note.sourceType)}
                        <span>{SOURCE_LABELS[note.sourceType]}</span>
                      </span>
                      {note.itemCode && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-semibold text-slate-800">
                            {note.itemCode}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{note.partie}</span>
                      <span aria-hidden="true">·</span>
                      <span>{note.section}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-700">{note.chapitre}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#8B0000]">
                        {TAG_LABELS[note.tag]}
                      </span>
                    </div>

                    {isEditing ? (
                      <input
                        type="text"
                        value={inlineEditTitle}
                        onChange={(e) => setInlineEditTitle(e.target.value)}
                        className="mt-2 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-900 focus:border-[#8B0000] focus:bg-white focus:outline-none"
                      />
                    ) : (
                      <h2 className="mt-1.5 text-base font-bold text-slate-900">{note.titre}</h2>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="mr-1 font-mono text-[11px] text-slate-400 tabular-nums">
                      {new Date(note.updatedAt).toLocaleString('fr-FR')}
                    </span>
                    <button
                      type="button"
                      onClick={() => startInlineEdit(note)}
                      title="Modifier cette note"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Modifier</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNote(note.id)}
                      title="Supprimer cette note"
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-rose-300 hover:text-[#8B0000] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="mt-3 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(Object.keys(TAG_LABELS) as CiaNoteTag[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setInlineEditTag(k)}
                          className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                            inlineEditTag === k
                              ? 'border-[#8B0000] bg-[#8B0000] text-white'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          {TAG_LABELS[k]}
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={4}
                      value={inlineEditText}
                      onChange={(e) => setInlineEditText(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-900 focus:border-[#8B0000] focus:bg-white focus:outline-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setInlineEditId(null)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        onClick={() => saveInlineEdit(note.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#8B0000] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#700000] cursor-pointer"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Enregistrer</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50/60 p-4 text-sm leading-relaxed whitespace-pre-line text-slate-800">
                    {note.content}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      ) : (
        /* Vue fiches : grille synthétique */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredNotes.map((note) => {
            const isEditing = inlineEditId === note.id;
            return (
              <article
                key={note.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#8B0000]">
                      {renderSourceIcon(note.sourceType)}
                      <span>{SOURCE_LABELS[note.sourceType]}</span>
                      {note.itemCode ? ` · ${note.itemCode}` : ''}
                    </span>
                    <span className="font-semibold text-slate-600">{TAG_LABELS[note.tag]}</span>
                  </div>

                  <p className="mt-1 text-[11px] text-slate-500">
                    {note.partie} · {note.section} · {note.chapitre}
                  </p>

                  <h3 className="mt-1.5 text-sm font-bold text-slate-900">{note.titre}</h3>

                  {isEditing ? (
                    <div className="mt-3 space-y-2">
                      <textarea
                        rows={4}
                        value={inlineEditText}
                        onChange={(e) => setInlineEditText(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-900 focus:border-[#8B0000] focus:bg-white focus:outline-none"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setInlineEditId(null)}
                          className="rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 cursor-pointer"
                        >
                          Annuler
                        </button>
                        <button
                          type="button"
                          onClick={() => saveInlineEdit(note.id)}
                          className="rounded bg-[#8B0000] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                        >
                          Enregistrer
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2.5 text-xs leading-relaxed whitespace-pre-line text-slate-700">
                      {note.content}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                  <span className="font-mono tabular-nums">
                    {new Date(note.updatedAt).toLocaleString('fr-FR')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startInlineEdit(note)}
                      className="rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNote(note.id)}
                      aria-label="Supprimer cette note"
                      className="rounded border border-slate-200 p-1 text-slate-400 hover:border-rose-300 hover:text-[#8B0000] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
