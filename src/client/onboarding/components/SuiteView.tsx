import { useState } from 'react';
import { BookOpen, Check, Clock, ExternalLink, Lightbulb, Maximize2, ShieldCheck, Video } from 'lucide-react';
import { BESOIN_LOGICIEL_TABLE } from '../data/manualContentData';
import { ChapterId, SUITE_SOFTWARES } from '../data/suiteData';
import { CourseOverviewCard } from './CourseOverviewCard';
import { CourseSlideItem, CourseSlideWindow } from './CourseSlideWindow';
import type { LightboxAsset } from './ScreenshotViewerModal';

interface SuiteViewProps {
  onSelectChapter: (id: ChapterId) => void;
  onOpenLightbox: (asset: LightboxAsset) => void;
  onMarkCompleted: (id: ChapterId) => void;
  onToggleComplete: (id: ChapterId) => void;
  isCompleted: boolean;
  slideOpen: boolean;
  activeSlideIndex: number;
  onOpenSlide: (index: number) => void;
  onCloseSlide: () => void;
  onChangeSlide: (index: number) => void;
}

const CRIPP_STEPS_TABLE = [
  { etape: 'Programme de travail', norme: '13.6 Programme de travail' },
  { etape: 'Feuille de couverture', norme: '14.6 Documentation relative à la mission' },
  { etape: 'Synthèse des FRAP', norme: '14.2 Analyses et constats potentiels de la mission' },
  { etape: 'FRAP', norme: '14.3 Évaluation des constats' },
  { etape: 'Rapport provisoire', norme: '14.5 Conclusions de la mission' },
  { etape: 'Réunion de clôture', norme: '11.3 Communication des résultats' },
  { etape: 'Rapport final', norme: '15.1 Communication des résultats définitifs de la mission' },
  { etape: 'Suivi des recommandations', norme: '15.2 Confirmation de la mise en œuvre des recommandations ou plans d’action' },
];

export function SuiteView({
  onSelectChapter,
  onOpenLightbox,
  onMarkCompleted,
  onToggleComplete,
  isCompleted,
  slideOpen,
  activeSlideIndex,
  onOpenSlide,
  onCloseSlide,
  onChangeSlide,
}: SuiteViewProps) {
  const [activeId, setActiveId] = useState<string>(SUITE_SOFTWARES[0].id);
  const current = SUITE_SOFTWARES.find((s) => s.id === activeId) ?? SUITE_SOFTWARES[0];

  const slides: CourseSlideItem[] = [
    {
      id: 'suite-public-lecture',
      title: '1.1 Public visé & comment lire une commande',
      subtitle: 'Partie 1.1 · Aucun prérequis informatique requis',
      content: (
        <div className="space-y-5">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">À qui s’adresse ce manuel ?</h3>
            <p className="text-sm leading-relaxed text-slate-700">
              Ce manuel s’adresse à des professionnels qui connaissent déjà le métier d’audit interne
              et n’ont jamais utilisé le logiciel : responsable audit interne, chef de mission,
              auditeur interne senior, directeur de l’audit interne, manager audit groupe,
              responsable du service inspection. Vous n’avez pas besoin de savoir programmer : il
              suffit de savoir ce que vous voulez auditer et de l’écrire clairement.
            </p>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">Ce que vous saurez faire à la fin</h3>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-700">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>Choisir le bon logiciel de la suite selon votre besoin.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>Trouver en moins de 30 secondes la bonne étape de mission dans le menu Démarrer.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>Écrire une commande claire, complète et corriger une commande si le résultat diffère.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>Générer chaque livrable jusqu’au suivi des recommandations et former vos juniors avec Demo et Methodo.</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Comment lire les exemples de commandes : [Variable] = contenu
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Les noms entre crochets (ex : <code className="font-mono text-[#8B0000]">[Processus]</code>)
              sont fixes : ce sont des <strong>variables</strong>. Ce que vous écrivez après le signe
              égal (ou deux points) est votre contenu : la partie que vous adaptez à votre mission.
            </p>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
              {'[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Nb de lignes] = 30'}
            </pre>
            <p className="text-xs text-slate-600">
              <strong className="font-semibold text-slate-900">Ce qu’il faut retenir :</strong> Chaque
              chapitre vous donne une situation de terrain, la commande à copier, l’explication ligne
              par ligne, les erreurs à éviter et un exercice pratique.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'suite-modules',
      title: '1.2 Les 6 logiciels, 1 méthode & tableau de choix',
      subtitle: 'Partie 1.2 · Sélectionnez un module pour voir son objet, ses fonctionnalités et ses gains',
      content: (
        <div className="space-y-5">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Quel logiciel choisir selon votre besoin ?
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Votre besoin</th>
                    <th className="px-4 py-2.5 font-semibold">Le logiciel à utiliser</th>
                    <th className="px-4 py-2.5 font-semibold">Repère clé</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {BESOIN_LOGICIEL_TABLE.map((row) => (
                    <tr key={row.logiciel} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-medium text-slate-900">{row.besoin}</td>
                      <td className="px-4 py-2.5 font-semibold text-[#8B0000]">{row.logiciel}</td>
                      <td className="px-4 py-2.5 text-slate-600">{row.usageCle}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-2">
            {SUITE_SOFTWARES.map((sw) => (
              <button
                key={sw.id}
                type="button"
                onClick={() => setActiveId(sw.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeId === sw.id
                    ? 'bg-[#8B0000] text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {sw.name}
              </button>
            ))}
          </div>

          <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{current.keyMetric}</span>
                <span aria-hidden="true">·</span>
                <span>{current.normes}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-medium text-slate-700">
                  {current.menuDemarrerLabel}
                </span>
              </div>
              <h3 className="mt-2 text-xl font-bold text-slate-900">{current.name}</h3>
              <p className="mt-1 text-sm font-medium text-[#8B0000]">{current.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{current.objet}</p>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#8B0000]" />
              <div>
                <p className="text-xs font-semibold text-slate-900">Gain de temps opérationnel</p>
                <p className="mt-0.5 text-sm text-slate-700">{current.timeGain}</p>
              </div>
            </div>

            <div className="space-y-5 border-t border-slate-100 pt-5">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Fonctionnalités principales</h4>
                <ul className="mt-3 space-y-2">
                  {current.fonctionnalites.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h4 className="text-sm font-semibold text-slate-900">Bénéfices &amp; résultats</h4>
                <ul className="mt-3 space-y-2">
                  {current.benefices.map((ben, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8B0000]" />
                      <span>{ben}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800">
                  Capture réelle — {current.name}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox({
                      title: `${current.name} — Aperçu réel`,
                      subtitle: current.normes,
                      imagePath: current.sampleImage,
                      caption: current.objet,
                      commandUsed: current.commandPrefix,
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B0000] hover:underline whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Agrandir</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    title: `${current.name} — Aperçu réel`,
                    subtitle: current.normes,
                    imagePath: current.sampleImage,
                    caption: current.objet,
                    commandUsed: current.commandPrefix,
                  })
                }
                className="mt-3 block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
              >
                <img
                  src={current.sampleImage}
                  alt={`Aperçu du module ${current.name}`}
                  referrerPolicy="no-referrer"
                  className="max-h-80 w-full object-contain object-top"
                />
              </button>
            </div>

            {current.videos.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                  <Video className="h-3.5 w-3.5 text-[#8B0000]" />
                  <span>Vidéos de démonstration YouTube ({current.videos.length})</span>
                </div>
                <div className="mt-2 space-y-1.5">
                  {current.videos.map((vid, idx) => (
                    <a
                      key={vid.id}
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000]"
                    >
                      <span className="truncate">
                        {idx + 1}. {vid.title}
                      </span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'suite-gains-terrain',
      title: '1.3 Gains quotidiens & Situation de terrain (Lundi → Vendredi)',
      subtitle: 'Partie 1.3 · Ce que la suite change concrètement dans votre semaine de mission',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">6 impacts mesurables au quotidien</h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span><strong>Missions plus courtes :</strong> une mission qui prenait 2 semaines peut être exécutée en 3 jours.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span><strong>Plan annuel élargi :</strong> jusqu’à +40 % de missions réalisées par an avec une couverture plus complète des anomalies.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span><strong>Thématiques complexes accessibles :</strong> fraude, environnement de contrôle ou management des risques livrés avec leurs programmes prêts.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span><strong>Juniors formés plus vite :</strong> les auditeurs moins expérimentés suivent la méthode intégrée étape par étape.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span><strong>Suivi en temps réel &amp; Tableaux de bord :</strong> mesure de la performance par mission et par auditeur.</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-6 text-amber-950">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Lightbulb className="h-4 w-4 text-amber-700" />
              <span>Situation de terrain : audit de la sécurité de la caisse du lundi au vendredi</span>
            </div>
            <p className="text-xs leading-relaxed">
              Imaginez que votre directeur vous demande, un lundi matin, un audit de la sécurité de
              la caisse pour vendredi. Sans outil, vous passez deux jours à chercher les points de
              contrôle. Avec la suite E-audit, vous obtenez en quelques minutes la cartographie des
              risques, le programme de travail et les feuilles de test. Votre temps sert alors à ce
              qui compte : <strong>aller sur le terrain, compter la caisse et interroger les caissiers</strong>.
            </p>
            <p className="border-t border-amber-200 pt-2.5 text-xs font-semibold">
              Ce qu’il faut retenir : le logiciel ne remplace pas votre jugement d’auditeur. Il vous
              enlève la mise en forme et la rédaction pour que vous consacriez votre temps aux constats.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'suite-cripp',
      title: '1.4 Comment la méthodologie suit les normes du CRIPP',
      subtitle: 'Partie 1.4 · 3 phases et 15 étapes reliées aux normes officielles de l’IIA',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#8B0000]" />
              <h3 className="text-base font-bold text-slate-900">
                Les 3 phases et 15 étapes de la méthodologie IIA intégrée
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              Lettre de mission → Collecte documentaire → Questionnaire de prise de connaissance →
              Cartographie des processus → Cartographie des risques → Référentiel de contrôle interne →
              Rapport d’orientation → Programme de travail → Feuilles de couverture → FRAP → Synthèse
              des FRAP → Rapport provisoire → Réunion de clôture → Rapport final → Suivi des
              recommandations.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-3 font-semibold">Étape dans E-audit</th>
                    <th className="px-4 py-3 font-semibold">Norme du CRIPP (IIA)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {CRIPP_STEPS_TABLE.map((row) => (
                    <tr key={row.etape} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">{row.etape}</td>
                      <td className="px-4 py-3 font-mono text-[#8B0000]">{row.norme}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-700">
            <strong className="font-semibold text-slate-900">Astuce de l’expert :</strong> Quand un
            auditeur externe ou un comité d’audit vous demande de prouver que votre mission respecte
            les normes, ce tableau est votre réponse : chaque étape produite par le logiciel porte sa
            norme CRIPP précise en en-tête.
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      <CourseOverviewCard
        chapterId="suite"
        previewImage="/assets/aistudio/SCREEN_8c8ace8c.png"
        previewAlt="Menu complet des logiciels de la suite E-audit Pro 2.0"
        isCompleted={isCompleted}
        onToggleComplete={() => onToggleComplete('suite')}
        onOpenCourse={(idx = 0) => onOpenSlide(idx)}
      />

      <CourseSlideWindow
        isOpen={slideOpen}
        chapterNumber="01"
        chapterTitle="Partie 1 — Bienvenue dans la suite E-audit"
        slides={slides}
        activeSlideIndex={activeSlideIndex}
        onChangeSlide={onChangeSlide}
        onClose={onCloseSlide}
        chapterId="suite"
        isCompleted={isCompleted}
        onMarkCompleted={onMarkCompleted}
        nextChapterLabel="Cours 02 : Bouton Démarrer"
        onGoNextChapter={() => onSelectChapter('demarrer')}
      />
    </>
  );
}
