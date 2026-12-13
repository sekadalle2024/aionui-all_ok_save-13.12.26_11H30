import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ExternalLink,
  ListTree,
  Mail,
  MessageCircle,
  Play,
  Terminal,
  Users,
  Video,
} from 'lucide-react';
import { CHAPTERS, ChapterId, SoftwareId, SUITE_SOFTWARES, TARGET_ROLES } from '../data/suiteData';
import { CourseSlideItem, CourseSlideWindow } from './CourseSlideWindow';
import type { LightboxAsset } from './ScreenshotViewerModal';

interface SommaireViewProps {
  completedChapters: ChapterId[];
  onToggleComplete: (id: ChapterId) => void;
  onSelectChapter: (id: ChapterId, slideIndex?: number) => void;
  onSelectSoftware: (id: SoftwareId) => void;
  onOpenLightbox: (asset: LightboxAsset) => void;
  slideOpen: boolean;
  activeSlideIndex: number;
  onOpenSlide: (index: number) => void;
  onCloseSlide: () => void;
  onChangeSlide: (index: number) => void;
}

export function SommaireView({
  completedChapters,
  onToggleComplete,
  onSelectChapter,
  onSelectSoftware,
  onOpenLightbox,
  slideOpen,
  activeSlideIndex,
  onOpenSlide,
  onCloseSlide,
  onChangeSlide,
}: SommaireViewProps) {
  const [selectedRoleId, setSelectedRoleId] = useState<string>(TARGET_ROLES[0].id);
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    suite: true,
    demarrer: true,
    commandes: true,
    parcours: true,
    revision: true,
    perfectionnement: true,
    atelier: false,
  });

  const selectedRole = TARGET_ROLES.find((r) => r.id === selectedRoleId) ?? TARGET_ROLES[0];
  const trainingChapters = CHAPTERS.filter((c) => c.id !== 'sommaire');
  const totalSections = trainingChapters.reduce((acc, c) => acc + c.sections.length, 0);

  const toggleExpand = (id: string) => {
    setExpandedChapters((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    for (const c of trainingChapters) {
      next[c.id] = expand;
    }
    setExpandedChapters(next);
  };

  const slides: CourseSlideItem[] = [
    {
      id: 'sommaire-fonctionnement',
      title: 'Comment lire ce manuel et utiliser E-audit au quotidien',
      subtitle: 'Parties 1 à 9 + Guide complet du menu Démarrer : aucun prérequis technique',
      content: (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-white p-5 lg:grid-cols-4">
            <div className="space-y-1">
              <p className="text-xl font-bold text-slate-900 tabular-nums">6 logiciels</p>
              <p className="text-xs text-slate-600">1 seule méthode CRIPP (Préparer, Réaliser, Conclure)</p>
            </div>
            <div className="space-y-1">
              <p className="text-xl font-bold text-slate-900 tabular-nums">900+ modes</p>
              <p className="text-xs text-slate-600">Commandes pré-écrites dans le bouton Démarrer</p>
            </div>
            <div className="space-y-1">
              <p className="text-xl font-bold text-slate-900 tabular-nums">3 jours vs 2 sem.</p>
              <p className="text-xs text-slate-600">+40 % de missions dans le plan annuel</p>
            </div>
            <div className="space-y-1">
              <p className="text-xl font-bold text-slate-900 tabular-nums">{totalSections} sections</p>
              <p className="text-xs text-slate-600">Parties 1 à 9 &amp; Guide complet Démarrer</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h3 className="text-base font-bold text-slate-900">
                Ce que vous trouverez dans chaque chapitre de formation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Ce manuel interactif intègre intégralement les 9 parties du manuel de prise en main
                et le Guide complet du menu Démarrer : chaque étape vous donne une{' '}
                <strong className="font-semibold text-slate-900">situation de terrain</strong>, la{' '}
                <strong className="font-semibold text-slate-900">commande à copier</strong>,
                l’explication de chaque variable, les{' '}
                <strong className="font-semibold text-slate-900">erreurs à éviter</strong>, l’astuce
                de l’expert et un{' '}
                <strong className="font-semibold text-slate-900">exercice pratique</strong>.
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <Play className="h-5 w-5 text-[#8B0000]" />
                  <h3 className="text-base font-semibold text-slate-900">
                    Option 1 : Le bouton guidé « Démarrer »
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Situé juste sous la zone de saisie du Chat, le bouton{' '}
                  <strong className="font-semibold text-slate-900">Démarrer</strong> ouvre un menu à
                  4 niveaux : Logiciel → Phase → Étape → Mode. En quatre clics, une commande prête à
                  adapter s’affiche.
                </p>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => onSelectChapter('demarrer')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8B0000] hover:underline whitespace-nowrap"
                >
                  <span>Ouvrir Cours 02 : Bouton Démarrer</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <Terminal className="h-5 w-5 text-[#8B0000]" />
                  <h3 className="text-base font-semibold text-slate-900">
                    Option 2 : Les Commandes écrites ([Variable] = valeur)
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Modifiez les variables fixes entre crochets :{' '}
                  <code className="font-mono text-xs text-slate-800">[Processus]</code>,{' '}
                  <code className="font-mono text-xs text-slate-800">[Modele]</code>,{' '}
                  <code className="font-mono text-xs text-slate-800">[Extension]</code>,{' '}
                  <code className="font-mono text-xs text-slate-800">[Directive]</code> ou combinez
                  plusieurs options plus vite sur vos processus récurrents.
                </p>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => onSelectChapter('commandes')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8B0000] hover:underline whitespace-nowrap"
                >
                  <span>Ouvrir Cours 03 : Commandes &amp; Syntaxe</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'sommaire-profils',
      title: 'Votre parcours selon votre fonction',
      subtitle: 'Directeur d’audit, Manager, Auditeur senior ou Responsable inspection',
      content: (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-center">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-[#8B0000]" />
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Sélectionnez votre profil métier
                </h3>
                <p className="text-xs text-slate-600">
                  Découvrez les modules prioritaires et un cas d’usage immédiat pour votre poste.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1">
              {TARGET_ROLES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedRoleId === role.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {role.role.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Priorité métier</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{selectedRole.focus}</p>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-medium text-slate-500">Logiciels recommandés</p>
              <p className="mt-1 text-sm font-semibold text-[#8B0000]">
                {selectedRole.recommendedModules.join(' · ')}
              </p>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-medium text-slate-500">Exemple concret d’utilisation</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                {selectedRole.concreteUseCase}
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'sommaire-communaute',
      title: 'Accompagnement & Ressources officielles',
      subtitle: 'Webinaires, support WhatsApp, Guide PDF Menu Démarrer & réseaux',
      content: (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-xs text-slate-700">
          <div className="flex items-start gap-2.5">
            <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8B0000]" />
            <div>
              <p className="font-semibold text-slate-900">Mobile &amp; WhatsApp Webinaire</p>
              <p className="mt-0.5 font-mono tabular-nums text-slate-600">+225 05 44 13 07 98</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 border-t border-slate-100 pt-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#8B0000]" />
            <div>
              <p className="font-semibold text-slate-900">Contacts E-mail</p>
              <p className="mt-0.5 font-mono text-slate-600">
                ohada.save@gmail.com · ohada.finance@gmail.com
              </p>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-3">
            <p className="font-semibold text-slate-900">Chaînes &amp; Réseaux</p>
            <p className="mt-0.5 text-slate-600">
              YouTube IA AUDIT · LinkedIn SEKA DALLE · Telegram FORMATION AUDIT · TikTok FORMATION_AUDIT
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* General Presentation */}
      <section className="grid grid-cols-1 gap-5 rounded-xl border border-slate-200 bg-white p-6 md:grid-cols-12">
        <div className="flex flex-col justify-between md:col-span-7">
          <div>
            <p className="text-xs font-semibold text-[#8B0000]">
              Manuel de Formation Officiel · Parties 1 à 9 &amp; Guide Complet Menu Démarrer
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
              Sommaire complet : maîtrisez la suite E-audit étape par étape
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              Retrouvez l’intégralité des {totalSections} sections issues des 3 manuels de
              formation : présentation des 6 logiciels, guide du bouton Démarrer (&gt; 900 modes),
              syntaxe des commandes, conduite de mission (Parties 4 à 6), E-révision (Partie 7),
              pilotage et formation des juniors (Parties 8 &amp; 9).
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectChapter('suite')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap"
            >
              <span>Commencer par la Partie 1</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenSlide(0)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>Introduction rapide</span>
            </button>
            <a
              href="/assets/aistudio/Guide_menu_demarrer_V1_935e024d.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-semibold text-[#8B0000] hover:underline whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Guide PDF officiel</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onOpenLightbox({
              title: 'Espace de travail E-audit et Menu Démarrer',
              subtitle: 'Interface réelle · Sidebar, Chat & Cascade Démarrer',
              imagePath: '/assets/ressources/M1.png',
              caption:
                'L’auditeur accède à ses dossiers, sa Database et au menu « ▷ Démarrer » juste sous la zone de saisie des commandes.',
              commandUsed: '/Demarrer E-audit pro',
            })
          }
          className="group overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-left md:col-span-5"
        >
          <img
            src="/assets/ressources/M1.png"
            alt="Aperçu réel de l’interface principale E-audit et du bouton Démarrer"
            referrerPolicy="no-referrer"
            className="h-52 w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </button>
      </section>

      {/* Detailed Structured Table of Contents (All Chapters + Numbered Sub-sections) */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <ListTree className="h-4 w-4 text-[#8B0000]" />
            <h2 className="text-base font-bold text-slate-900">
              Table des matières détaillée ({trainingChapters.length} chapitres · {totalSections} sections)
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => expandAll(true)}
              className="rounded border border-slate-200 px-2.5 py-1 font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
            >
              Tout déplier
            </button>
            <button
              type="button"
              onClick={() => expandAll(false)}
              className="rounded border border-slate-200 px-2.5 py-1 font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
            >
              Tout réduire
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {trainingChapters.map((chapter) => {
            const isDone = completedChapters.includes(chapter.id);
            const isExpanded = !!expandedChapters[chapter.id];

            return (
              <div key={chapter.id} className="px-6 py-4">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-[#8B0000] tabular-nums">
                        Cours {chapter.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-700">{chapter.manualRef}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{chapter.duration}</span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-slate-900">{chapter.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {chapter.subtitle}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleExpand(chapter.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" />
                          <span>Titres ({chapter.sections.length})</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" />
                          <span>Titres ({chapter.sections.length})</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleComplete(chapter.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        isDone
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                          <span>Maîtrisé</span>
                        </>
                      ) : (
                        <>
                          <Circle className="h-3.5 w-3.5 text-slate-400" />
                          <span>Marquer lu</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectChapter(chapter.id, 0)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8B0000] whitespace-nowrap"
                    >
                      <span>Ouvrir</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {isExpanded && chapter.sections.length > 0 && (
                  <div className="mt-3.5 ml-1 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50/60">
                    {chapter.sections.map((sec) => (
                      <button
                        key={`${chapter.id}-${sec.code}-${sec.slideIndex}`}
                        type="button"
                        onClick={() => onSelectChapter(chapter.id, sec.slideIndex)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-xs transition-colors hover:bg-rose-50/70"
                      >
                        <span className="flex min-w-0 items-baseline gap-2.5">
                          <span className="shrink-0 font-mono font-bold text-[#8B0000] tabular-nums">
                            {sec.code}
                          </span>
                          <span className="font-medium text-slate-800">{sec.title}</span>
                        </span>
                        <span className="shrink-0 font-medium text-slate-500 whitespace-nowrap">
                          Ouvrir →
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Dedicated Software Presentations & YouTube Training Videos Section in Sommaire */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Présentation par Logiciel &amp; Vidéos YouTube
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Sélectionnez un logiciel pour ouvrir sa présentation générale et accéder à ses vidéos.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {SUITE_SOFTWARES.length} logiciels
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {SUITE_SOFTWARES.map((sw) => (
            <div
              key={sw.id}
              className="flex flex-col justify-between gap-4 px-6 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{sw.name}</h3>
                  {sw.videos.length > 0 && (
                    <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                      · {sw.videos.length} vidéo{sw.videos.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-600">{sw.tagline}</p>
              </div>

              <button
                type="button"
                onClick={() => onSelectSoftware(sw.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0"
              >
                {sw.videos.length > 0 && <Video className="h-3.5 w-3.5 text-[#8B0000]" />}
                <span>
                  {sw.videos.length > 0 ? 'Présentation & vidéos' : 'Présentation'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <CourseSlideWindow
        isOpen={slideOpen}
        chapterNumber="00"
        chapterTitle="Introduction & Sommaire"
        slides={slides}
        activeSlideIndex={activeSlideIndex}
        onChangeSlide={onChangeSlide}
        onClose={onCloseSlide}
        chapterId="sommaire"
        isCompleted={false}
        onMarkCompleted={() => {}}
        nextChapterLabel="Cours 01 : La Suite E-audit"
        onGoNextChapter={() => onSelectChapter('suite')}
      />
    </div>
  );
}
