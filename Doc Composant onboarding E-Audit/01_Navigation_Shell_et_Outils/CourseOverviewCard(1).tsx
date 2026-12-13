import { ArrowRight, CheckCircle2, Circle, Compass, ListTree, Play, StickyNote } from 'lucide-react';
import { useCiaToolbox } from '../contexts/CiaToolboxContext';
import { CHAPTERS, ChapterId } from '../data/suiteData';

interface CourseOverviewCardProps {
  chapterId: ChapterId;
  previewImage: string;
  previewAlt: string;
  isCompleted?: boolean;
  defaultSlideIndex?: number;
  onToggleComplete?: () => void;
  onOpenCourse: (slideIndex?: number) => void;
  onSelectChapter?: (id: ChapterId, slideIndex?: number) => void;
}

export function CourseOverviewCard({
  chapterId,
  previewImage,
  previewAlt,
  isCompleted = false,
  defaultSlideIndex = 0,
  onToggleComplete,
  onOpenCourse,
}: CourseOverviewCardProps) {
  const { openNoteComposer } = useCiaToolbox();
  const current = CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0];

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="flex flex-col justify-between md:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-[#8B0000] tabular-nums">
                  Cours {current.number}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-slate-700">{current.manualRef}</span>
                <span aria-hidden="true">·</span>
                <span>{current.duration}</span>
              </div>

              <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                {current.title}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{current.subtitle}</p>
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <Compass className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>Objectifs de ce cours ({current.targetAudience})</span>
              </p>
              <ul className="space-y-1.5">
                {current.keyTakeaways.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs leading-relaxed text-slate-600"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B0000]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onOpenCourse(defaultSlideIndex)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#8B0000] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Ouvrir le cours ({current.sections.length} sections)</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  openNoteComposer({
                    sourceType: 'cours',
                    itemId: `chapitre:${current.id}`,
                    itemCode: `Cours ${current.number}`,
                    partie: 'Manuel E-audit',
                    section: current.manualRef,
                    chapitre: `Cours ${current.number} — ${current.shortTitle}`,
                    titre: current.title,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000]/40 hover:bg-rose-50/50 hover:text-[#8B0000] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <StickyNote className="h-3.5 w-3.5 text-[#8B0000]" />
                <span>Note</span>
              </button>

              {onToggleComplete && (
                <button
                  type="button"
                  onClick={onToggleComplete}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isCompleted
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {isCompleted ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Chapitre maîtrisé</span>
                    </>
                  ) : (
                    <>
                      <Circle className="h-3.5 w-3.5 text-slate-400" />
                      <span>Marquer ce chapitre lu</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 md:col-span-5">
            <img
              src={previewImage}
              alt={previewAlt}
              referrerPolicy="no-referrer"
              className="h-full min-h-[220px] w-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      {current.sections.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-6 py-3.5">
            <div className="flex items-center gap-2">
              <ListTree className="h-4 w-4 text-[#8B0000]" />
              <h2 className="text-sm font-bold text-slate-900">
                Sommaire détaillé de ce cours
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {current.sections.length} sections
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {current.sections.map((sec) => (
              <div
                key={`${sec.code}-${sec.slideIndex}`}
                className="flex w-full items-center justify-between gap-3 px-6 py-3 transition-colors hover:bg-rose-50/50"
              >
                <button
                  type="button"
                  onClick={() => onOpenCourse(sec.slideIndex)}
                  className="flex min-w-0 flex-1 items-baseline gap-3 text-left cursor-pointer"
                >
                  <span className="shrink-0 font-mono text-xs font-bold text-[#8B0000] tabular-nums">
                    {sec.code}
                  </span>
                  <span className="text-xs font-medium text-slate-800 sm:text-sm">
                    {sec.title}
                  </span>
                </button>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      openNoteComposer({
                        sourceType: 'cours',
                        itemId: `cours:${current.id}:${sec.code}`,
                        itemCode: sec.code,
                        partie: 'Manuel E-audit',
                        section: current.manualRef,
                        chapitre: `Cours ${current.number} — ${current.shortTitle}`,
                        titre: sec.title,
                      })
                    }
                    title="Prendre une note sur cette section"
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:border-[#8B0000]/40 hover:bg-rose-50 hover:text-[#8B0000] whitespace-nowrap cursor-pointer"
                  >
                    <StickyNote className="h-3 w-3 text-[#8B0000]" />
                    <span>Note</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCourse(sec.slideIndex)}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#8B0000] whitespace-nowrap cursor-pointer"
                  >
                    <span>Lire</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
