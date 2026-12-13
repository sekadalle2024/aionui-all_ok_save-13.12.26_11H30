import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Edit3,
  NotebookPen,
  Plus,
  Save,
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

const SOURCE_OPTIONS: { value: CiaNoteSourceType; label: string }[] = [
  { value: 'cours', label: 'Cours' },
  { value: 'qcm', label: 'QCM' },
  { value: 'examen-blanc', label: 'Examen Blanc' },
  { value: 'libre', label: 'Note libre' },
];

const TAG_OPTIONS: { value: CiaNoteTag; label: string }[] = [
  { value: 'synthese', label: 'Synthèse' },
  { value: 'important', label: 'Important' },
  { value: 'a_revoir', label: 'À revoir' },
  { value: 'astuce', label: 'Astuce' },
];

export function CiaNoteModal() {
  const nav = useAppNavigation();
  const {
    notes,
    addNote,
    updateNote,
    deleteNote,
    noteComposerOpen,
    noteComposerContext,
    closeNoteComposer,
  } = useCiaToolbox();

  const [sourceType, setSourceType] = useState<CiaNoteSourceType>('libre');
  const [partie, setPartie] = useState('Partie 1');
  const [section, setSection] = useState('Général');
  const [chapitre, setChapitre] = useState('Notes personnelles');
  const [titre, setTitre] = useState('');
  const [itemCode, setItemCode] = useState('');
  const [tag, setTag] = useState<CiaNoteTag>('synthese');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!noteComposerOpen || !noteComposerContext) return;
    setSavedNotice(null);

    if (noteComposerContext.editingNoteId) {
      const existing = notes.find((n) => n.id === noteComposerContext.editingNoteId);
      if (existing) {
        setEditingId(existing.id);
        setSourceType(existing.sourceType);
        setPartie(existing.partie);
        setSection(existing.section);
        setChapitre(existing.chapitre);
        setTitre(existing.titre);
        setItemCode(existing.itemCode ?? '');
        setTag(existing.tag);
        setContent(existing.content);
        return;
      }
    }

    setEditingId(null);
    setSourceType(noteComposerContext.sourceType ?? 'libre');
    setPartie(noteComposerContext.partie ?? 'Partie 1');
    setSection(noteComposerContext.section ?? 'Général');
    setChapitre(noteComposerContext.chapitre ?? 'Notes personnelles');
    setTitre(noteComposerContext.titre ?? 'Note de révision');
    setItemCode(noteComposerContext.itemCode ?? '');
    setTag('synthese');
    setContent('');
  }, [noteComposerOpen, noteComposerContext, notes]);

  useEffect(() => {
    if (!noteComposerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeNoteComposer();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [noteComposerOpen, closeNoteComposer]);

  const linkedNotes = useMemo(() => {
    if (!noteComposerContext) return [];
    const targetId = noteComposerContext.itemId;
    const targetCode = noteComposerContext.itemCode;
    if (!targetId && !targetCode) return [];
    return notes.filter(
      (n) =>
        (targetId && n.itemId === targetId) ||
        (targetCode && n.itemCode === targetCode && n.sourceType === noteComposerContext.sourceType)
    );
  }, [notes, noteComposerContext]);

  if (!noteComposerOpen || !noteComposerContext) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;

    if (editingId) {
      updateNote(editingId, {
        sourceType,
        partie: partie.trim() || 'Partie 1',
        section: section.trim() || 'Général',
        chapitre: chapitre.trim() || 'Notes personnelles',
        titre: titre.trim() || 'Note de révision',
        tag,
        content: trimmed,
      });
      setSavedNotice('Note mise à jour.');
      setEditingId(null);
      setContent('');
    } else {
      addNote({
        sourceType,
        itemId: noteComposerContext.itemId,
        itemCode: itemCode.trim() || undefined,
        partie: partie.trim() || 'Partie 1',
        section: section.trim() || 'Général',
        chapitre: chapitre.trim() || 'Notes personnelles',
        titre: titre.trim() || 'Note de révision',
        tag,
        content: trimmed,
      });
      setSavedNotice('Note enregistrée dans votre carnet.');
      setContent('');
    }
  };

  const handleLoadForEdit = (note: CiaUserNote) => {
    setEditingId(note.id);
    setSourceType(note.sourceType);
    setPartie(note.partie);
    setSection(note.section);
    setChapitre(note.chapitre);
    setTitre(note.titre);
    setItemCode(note.itemCode ?? '');
    setTag(note.tag);
    setContent(note.content);
    setSavedNotice(null);
  };

  const renderSourceIcon = (type: CiaNoteSourceType) => {
    if (type === 'cours') return <BookOpen className="h-3.5 w-3.5 text-[#8B0000]" />;
    if (type === 'qcm') return <ClipboardCheck className="h-3.5 w-3.5 text-[#8B0000]" />;
    if (type === 'examen-blanc') return <Timer className="h-3.5 w-3.5 text-[#8B0000]" />;
    return <StickyNote className="h-3.5 w-3.5 text-[#8B0000]" />;
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Prendre une note CIA"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          closeNoteComposer();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-rose-50 text-[#8B0000]">
              <NotebookPen className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1 text-[#8B0000]">
                  {renderSourceIcon(sourceType)}
                  <span className="uppercase">{sourceType}</span>
                </span>
                {itemCode && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-bold text-slate-800">{itemCode}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{notes.length} note(s) au total</span>
              </div>
              <h2 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                {editingId ? 'Modifier la note' : 'Prendre une note de révision'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {nav && (
              <button
                type="button"
                onClick={() => {
                  closeNoteComposer();
                  nav.goToNotes();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap cursor-pointer"
              >
                <StickyNote className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>Page Notes ({notes.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={closeNoteComposer}
              aria-label="Fermer"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-[#8B0000] hover:text-[#8B0000] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          {/* Context Fields */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Nature</label>
              <select
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value as CiaNoteSourceType)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-800 focus:border-[#8B0000] focus:bg-white focus:outline-none"
              >
                {SOURCE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Partie</label>
              <input
                type="text"
                value={partie}
                onChange={(e) => setPartie(e.target.value)}
                placeholder="Ex. Partie 1"
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-[#8B0000] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Section</label>
              <input
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="Ex. Section A"
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-[#8B0000] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Chapitre</label>
              <input
                type="text"
                value={chapitre}
                onChange={(e) => setChapitre(e.target.value)}
                placeholder="Ex. A1 — Trois Lignes IIA"
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-[#8B0000] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600">
                Titre (Cours ou Question)
              </label>
              <input
                type="text"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                placeholder="Titre du point de cours ou de la question..."
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 focus:border-[#8B0000] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Code référence
              </label>
              <input
                type="text"
                value={itemCode}
                onChange={(e) => setItemCode(e.target.value)}
                placeholder="Ex. A1.1, EB1-012"
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-900 focus:border-[#8B0000] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Tag selector */}
          <div>
            <span className="block text-[11px] font-semibold text-slate-600">Catégorie</span>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {TAG_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTag(opt.value)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    tag === opt.value
                      ? 'border-[#8B0000] bg-[#8B0000] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Note content */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600">
              Votre note personnelle
            </label>
            <textarea
              rows={5}
              required
              autoFocus
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Saisissez vos points clés, astuces d'examen, pièges à éviter ou synthèse..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#8B0000] focus:bg-white focus:outline-none"
            />
          </div>

          {savedNotice && (
            <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
              <span>{savedNotice}</span>
              {nav && (
                <button
                  type="button"
                  onClick={() => {
                    closeNoteComposer();
                    nav.goToNotes();
                  }}
                  className="text-emerald-900 underline cursor-pointer"
                >
                  Ouvrir mes notes →
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setContent('');
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Nouvelle note à la place</span>
              </button>
            ) : (
              <span className="text-[11px] text-slate-500">
                Enregistrement automatique dans votre espace local.
              </span>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeNoteComposer}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Fermer
              </button>
              <button
                type="submit"
                disabled={!content.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#700000] disabled:opacity-45 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{editingId ? 'Mettre à jour' : 'Enregistrer la note'}</span>
              </button>
            </div>
          </div>

          {/* Existing Notes on this exact item */}
          {linkedNotes.length > 0 && (
            <div className="border-t border-slate-200 pt-4">
              <p className="text-xs font-bold text-slate-800">
                Notes déjà associées à cet élément ({linkedNotes.length})
              </p>
              <div className="mt-2 space-y-2">
                {linkedNotes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="font-semibold text-[#8B0000] uppercase">{n.tag}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono tabular-nums">
                          {new Date(n.updatedAt).toLocaleString('fr-FR')}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleLoadForEdit(n)}
                          title="Modifier cette note"
                          className="rounded p-1 text-slate-500 hover:bg-white hover:text-[#8B0000] cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteNote(n.id)}
                          title="Supprimer cette note"
                          className="rounded p-1 text-slate-500 hover:bg-white hover:text-[#8B0000] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 whitespace-pre-line text-slate-800">{n.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
