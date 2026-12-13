import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  HelpCircle,
  LayoutGrid,
  Lightbulb,
  Maximize2,
  MousePointerClick,
  Play,
  ShieldCheck,
} from 'lucide-react';
import {
  CHAT_ELEMENTS,
  DISPLAY_MODES,
  FIRST_EXAMPLE_COMMAND,
  IDENTIFICATION_TABLE_ROWS,
  INTERFACE_EXERCISES,
  INTERFACE_GLOSSARY,
  INTERFACE_SCREENSHOTS,
  INTERFACE_TOPICS,
  InterfaceScreenshot,
  LEFT_SIDEBAR_BUTTONS,
  LOGIN_ELEMENTS,
  MAIN_TABLE_COLUMNS_EXPLAINED,
  SCREEN_TROUBLESHOOTING,
  SCREEN_ZONES,
  SIGNUP_THEMES,
  START_MENU_MODES,
  TEN_GOOD_HABITS,
  THREE_STEP_PRINCIPLE,
  TOP_BAR_BUTTONS,
  WHERE_TO_CLICK,
} from '../data/interfaceManualData';
import { CourseSlideItem, CourseSlideWindow } from './CourseSlideWindow';
import { PageNavigationTabs } from './PageNavigationTabs';
import type { LightboxAsset } from './ScreenshotViewerModal';

interface InterfaceViewProps {
  onGoToSommaire: () => void;
  onOpenLightbox: (asset: LightboxAsset) => void;
  slideOpen: boolean;
  activeSlideIndex: number;
  onOpenSlide: (index: number) => void;
  onCloseSlide: () => void;
  onChangeSlide: (index: number) => void;
}

type GalleryFilter = 'all' | 'connexion' | 'ecran' | 'exemple';

export function InterfaceView({
  onGoToSommaire,
  onOpenLightbox,
  slideOpen,
  activeSlideIndex,
  onOpenSlide,
  onCloseSlide,
  onChangeSlide,
}: InterfaceViewProps) {
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [openSolutions, setOpenSolutions] = useState<Record<number, boolean>>({});
  const [galleryFilter, setGalleryFilter] = useState<GalleryFilter>('all');

  const handleCopyCommand = () => {
    navigator.clipboard?.writeText(FIRST_EXAMPLE_COMMAND).catch(() => {});
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 1800);
  };

  const toggleSolution = (num: number) => {
    setOpenSolutions((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const openScreenshot = (shot: InterfaceScreenshot) => {
    onOpenLightbox({
      title: `${shot.figure} — ${shot.title}`,
      subtitle: shot.subtitle,
      imagePath: shot.imagePath,
      caption: shot.caption,
    });
  };

  const getShotsBySlide = (slideIdx: number) =>
    INTERFACE_SCREENSHOTS.filter((s) => s.slideIndex === slideIdx);

  const filteredGallery = INTERFACE_SCREENSHOTS.filter((shot) => {
    if (galleryFilter === 'all') return true;
    if (galleryFilter === 'connexion') return shot.slideIndex === 0;
    if (galleryFilter === 'ecran') return shot.slideIndex === 1 || shot.slideIndex === 2;
    return shot.slideIndex === 3 || shot.slideIndex === 4;
  });

  const renderFigureCard = (shot: InterfaceScreenshot) => (
    <div
      key={shot.id}
      className="overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5">
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#8B0000]">{shot.figure}</p>
          <p className="truncate text-xs font-semibold text-slate-900">{shot.title}</p>
        </div>
        <button
          type="button"
          onClick={() => openScreenshot(shot)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B0000] hover:underline whitespace-nowrap shrink-0"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Agrandir</span>
        </button>
      </div>
      <button
        type="button"
        onClick={() => openScreenshot(shot)}
        className="block w-full bg-slate-50 text-left"
      >
        <img
          src={shot.imagePath}
          alt={`${shot.figure} : ${shot.title}`}
          referrerPolicy="no-referrer"
          className="h-56 w-full object-contain object-center p-2"
        />
      </button>
      <div className="border-t border-slate-100 px-4 py-2.5">
        <p className="text-xs leading-relaxed text-slate-600">{shot.caption}</p>
      </div>
    </div>
  );

  const slides: CourseSlideItem[] = [
    {
      id: 'interface-connexion',
      title: '1. Bienvenue, principe en 3 temps & création de compte',
      subtitle: 'Chapitres 1 à 3 · Aucune connaissance informatique requise — Connexion & assistant 4 étapes',
      content: (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Si vous savez écrire sur WhatsApp, vous savez utiliser E-audit
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              E-audit Suite regroupe six logiciels dans une seule interface conversationnelle. Vous
              écrivez une demande (ou choisissez une étape via Démarrer) et le logiciel répond avec
              des tableaux prêts à l’emploi exportables en Word ou PDF.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Le principe en trois temps (Chapitre 2.2)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Temps</th>
                    <th className="px-4 py-2.5 font-semibold">Ce que vous faites</th>
                    <th className="px-4 py-2.5 font-semibold">Ce que le logiciel fait</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {THREE_STEP_PRINCIPLE.map((row) => (
                    <tr key={row.step} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-[#8B0000] whitespace-nowrap">
                        {row.step}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{row.userAction}</td>
                      <td className="px-4 py-2.5 text-slate-600">{row.softwareAction}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Page de connexion « Bienvenue sur E-audit » (Chapitre 3.1)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Élément</th>
                    <th className="px-4 py-2.5 font-semibold">Rôle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {LOGIN_ELEMENTS.map((item) => (
                    <tr key={item.element} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                        {item.element}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{item.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Création de compte — Étape 4 : choix du thème (Chapitre 3.2)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Choix</th>
                    <th className="px-4 py-2.5 font-semibold">Quand le choisir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {SIGNUP_THEMES.map((t) => (
                    <tr key={t.choice} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                        {t.choice}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{t.when}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Captures officielles — Connexion &amp; Configuration en 4 étapes (Figures 1 à 5)
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {getShotsBySlide(0).map(renderFigureCard)}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'interface-ecran',
      title: '2. Découvrir l’écran principal et les 8 zones du chat',
      subtitle: 'Chapitre 4 · Repérage complet de l’espace de travail conversationnel',
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {getShotsBySlide(1).map(renderFigureCard)}
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Les 8 zones numérotées de l’écran principal (Figure 7)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">N°</th>
                    <th className="px-4 py-2.5 font-semibold">Zone</th>
                    <th className="px-4 py-2.5 font-semibold">Rôle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {SCREEN_ZONES.map((z) => (
                    <tr key={z.number} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-mono font-bold text-[#8B0000] tabular-nums">
                        {z.number}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                        {z.zone}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{z.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Le chat : votre espace de conversation (Chapitre 4.1)
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {CHAT_ELEMENTS.map((item) => (
                <div
                  key={item.element}
                  className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-start sm:gap-4"
                >
                  <span className="w-48 shrink-0 text-xs font-semibold text-slate-900">
                    {item.element}
                  </span>
                  <span className="text-xs leading-relaxed text-slate-700">{item.detail}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 text-xs text-amber-950">
            <div className="flex items-center gap-2 font-bold">
              <Lightbulb className="h-4 w-4 text-amber-700" />
              <span>Astuce de terrain</span>
            </div>
            <p className="mt-1.5 leading-relaxed">
              Gardez une conversation par mission dans la barre latérale gauche : toutes les étapes
              se suivent dans le même fil (programme de travail, feuilles de couverture, FRAP et
              rapport final).
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'interface-boutons',
      title: '3. Les boutons un par un & les 3 modes d’affichage',
      subtitle: 'Chapitre 5 · Barre latérale, barre du haut, Wide/Middle/Normal screen & Copier/Relancer',
      content: (
        <div className="space-y-6">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                5.1 La barre latérale gauche
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Bouton</th>
                    <th className="px-4 py-2.5 font-semibold">À quoi il sert</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {LEFT_SIDEBAR_BUTTONS.map((b) => (
                    <tr key={b.button} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                        {b.button}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{b.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                5.2 La barre du haut (de gauche à droite)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Bouton</th>
                    <th className="px-4 py-2.5 font-semibold">À quoi il sert</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {TOP_BAR_BUTTONS.map((b) => (
                    <tr key={b.button} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                        {b.button}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{b.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                5.3 Les trois modes d’affichage des tableaux (bouton écran orange)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Mode</th>
                    <th className="px-4 py-2.5 font-semibold">Effet</th>
                    <th className="px-4 py-2.5 font-semibold">Quand l’utiliser</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {DISPLAY_MODES.map((m) => (
                    <tr key={m.mode} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-[#8B0000] whitespace-nowrap">
                        {m.mode}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{m.effect}</td>
                      <td className="px-4 py-2.5 text-slate-600">{m.whenToUse}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs leading-relaxed text-slate-700">
            <h3 className="text-sm font-bold text-slate-900">
              5.4 Les boutons sous une réponse : Copier &amp; Relancer
            </h3>
            <p className="mt-2">
              À côté du nom « E-audit » et de l’heure, deux icônes permettent soit de{' '}
              <strong className="font-semibold text-slate-900">Copier</strong> (deux feuilles) le
              tableau pour le coller dans Word ou Excel, soit de{' '}
              <strong className="font-semibold text-slate-900">Relancer</strong> (flèche circulaire)
              la même commande pour obtenir une nouvelle version avant de modifier vos variables.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {getShotsBySlide(2).map(renderFigureCard)}
          </div>
        </div>
      ),
    },
    {
      id: 'interface-demarrer',
      title: '4. Le menu Démarrer, l’arborescence et les 9 modes',
      subtitle: 'Chapitre 6 · Naviguer étape par étape sans mémoriser les commandes',
      content: (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">
              6.1 Comment le menu Démarrer est organisé (en arbre)
            </h3>
            <div className="mt-3 space-y-2 rounded-lg bg-slate-900 p-4 font-mono text-xs text-slate-100">
              <p>E-audit pro : Logiciel → Phase → Étape → Mode</p>
              <p>E-revision : Logiciel → Programme de contrôle → Cycle → Test → Mode</p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Premier essai conseillé :{' '}
              <strong className="font-semibold text-slate-900">
                E-audit pro → Phase de préparation → Programme de travail → Normal
              </strong>
              . Vous obtiendrez directement les tableaux du chapitre 8.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {getShotsBySlide(3).map(renderFigureCard)}
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                6.2 Les 9 modes proposés dans le menu Démarrer
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Mode</th>
                    <th className="px-4 py-2.5 font-semibold">Quand le choisir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {START_MENU_MODES.map((m) => (
                    <tr key={m.mode} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-[#8B0000] whitespace-nowrap">
                        {m.mode}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{m.whenToChoose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'interface-exemple',
      title: '5. Premier exemple pas à pas : de la commande aux tableaux',
      subtitle: 'Chapitres 7 & 8 · Programme de travail de l’inventaire de caisse (25 lignes)',
      content: (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  8.1 Envoyer la commande (3 lignes simples)
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Chaque ligne suit le format <code className="font-mono">[Nom] = valeur</code> puis
                  vous cliquez sur l’avion en papier rose.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCommand}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {copiedCmd ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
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
            <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
              {FIRST_EXAMPLE_COMMAND}
            </pre>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              <strong className="font-semibold text-slate-900">8.2 Patienter :</strong> pendant le
              traitement (« I am thinking… » et bouton bleu « Automatisation E-audit »), le bouton
              Démarrer est grisé et l’envoi devient un carré rouge pour arrêter si besoin.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                8.3 Lire le tableau d’identification (Rubrique / Description)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Rubrique</th>
                    <th className="px-4 py-2.5 font-semibold">Valeur affichée</th>
                    <th className="px-4 py-2.5 font-semibold">Explication</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {IDENTIFICATION_TABLE_ROWS.map((row) => (
                    <tr key={row.rubrique} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                        {row.rubrique}
                      </td>
                      <td className="px-4 py-2.5 font-mono font-semibold text-[#8B0000]">
                        {row.valeur}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{row.explication}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Le tableau principal (25 lignes générées pour l’inventaire de caisse)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Colonne</th>
                    <th className="px-4 py-2.5 font-semibold">Contenu</th>
                    <th className="px-4 py-2.5 font-semibold">Exemple tiré de la capture</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {MAIN_TABLE_COLUMNS_EXPLAINED.map((col) => (
                    <tr key={col.column} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-[#8B0000] whitespace-nowrap">
                        {col.column}
                      </td>
                      <td className="px-4 py-2.5 text-slate-800">{col.content}</td>
                      <td className="px-4 py-2.5 text-slate-600">{col.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Captures réelles — Génération en cours &amp; tableaux produits (Figures 11 à 13)
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {getShotsBySlide(4).map(renderFigureCard)}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'interface-aide',
      title: '6. Bonnes habitudes, erreurs fréquentes, exercices & aide-mémoire',
      subtitle: 'Chapitres 12 & 13 · 10 habitudes, 5 exercices corrigés, « Où cliquer ? » et glossaire',
      content: (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#8B0000]" />
              <h3 className="text-sm font-bold text-slate-900">
                12.1 Les dix bonnes habitudes à adopter
              </h3>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
              {TEN_GOOD_HABITS.map((h) => (
                <div
                  key={h.number}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700"
                >
                  <span className="font-mono font-bold text-[#8B0000] tabular-nums">
                    {String(h.number).padStart(2, '0')}
                  </span>
                  <span>{h.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                12.2 Résoudre les problèmes fréquents d’écran
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Problème</th>
                    <th className="px-4 py-2.5 font-semibold">Solution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {SCREEN_TROUBLESHOOTING.map((t) => (
                    <tr key={t.problem} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-slate-900">{t.problem}</td>
                      <td className="px-4 py-2.5 text-slate-700">{t.solution}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                12.3 Les 5 exercices pratiques (avec corrigés interactifs)
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {INTERFACE_EXERCISES.map((ex) => {
                const isOpen = !!openSolutions[ex.number];
                return (
                  <div key={ex.number} className="px-5 py-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#8B0000] tabular-nums">
                          Exercice {ex.number} · {ex.objective}
                        </p>
                        <p className="text-xs leading-relaxed text-slate-800">{ex.instruction}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSolution(ex.number)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#8B0000]" />
                        <span>{isOpen ? 'Masquer corrigé' : 'Voir corrigé'}</span>
                        {isOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    {isOpen && (
                      <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs leading-relaxed text-emerald-950">
                        <strong className="font-semibold">Corrigé :</strong> {ex.correction}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5">
              <MousePointerClick className="h-4 w-4 text-[#8B0000]" />
              <h3 className="text-sm font-bold text-slate-900">13.2 Aide-mémoire : Où cliquer ?</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Je veux…</th>
                    <th className="px-4 py-2.5 font-semibold">Je clique sur…</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {WHERE_TO_CLICK.map((row) => (
                    <tr key={row.want} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-medium text-slate-900">{row.want}</td>
                      <td className="px-4 py-2.5 font-semibold text-[#8B0000]">{row.clickOn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5">
              <HelpCircle className="h-4 w-4 text-[#8B0000]" />
              <h3 className="text-sm font-bold text-slate-900">13.4 Petit glossaire</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {INTERFACE_GLOSSARY.map((g) => (
                <div
                  key={g.term}
                  className="flex flex-col gap-1 px-5 py-2.5 sm:flex-row sm:items-baseline sm:gap-4"
                >
                  <span className="w-48 shrink-0 text-xs font-bold text-slate-900">{g.term}</span>
                  <span className="text-xs leading-relaxed text-slate-600">{g.meaning}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* General Presentation of the Software Interface */}
      <section className="grid grid-cols-1 gap-5 rounded-xl border border-slate-200 bg-white p-6 md:grid-cols-12">
        <div className="flex flex-col justify-between md:col-span-7">
          <div>
            <p className="text-xs font-semibold text-[#8B0000]">
              Manuel interface logicielle · Prise en main de l’interface et des commandes
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
              Présentation de l’interface logicielle E-audit
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              Découvrez l’espace de travail complet avant d’aborder le sommaire : création de compte
              en 4 étapes, lecture des 8 zones de l’écran principal, utilisation des boutons et du
              menu Démarrer, premier exemple pas à pas et aide-mémoire complet avec les 17 captures
              officielles du logiciel.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenSlide(0)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Ouvrir le guide illustré ({slides.length} slides)</span>
            </button>
            <PageNavigationTabs
              variant="default"
              compact
              tabs={[
                {
                  id: 'interface',
                  label: 'Guide Interface',
                  icon: <BookOpen className="h-3 w-3" />,
                  active: true,
                },
              ]}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => openScreenshot(INTERFACE_SCREENSHOTS[6])}
          className="group overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-left md:col-span-5"
        >
          <img
            src={INTERFACE_SCREENSHOTS[6].imagePath}
            alt="Vue générale de l’interface logicielle E-audit et des 8 zones de conversation"
            referrerPolicy="no-referrer"
            className="h-52 w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </button>
      </section>

      {/* Structured Sections of Manuel interface logicielle */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Parcours du Manuel d’interface ({INTERFACE_TOPICS.length} modules)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Cliquez sur une étape pour ouvrir la présentation détaillée et ses schémas.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {INTERFACE_TOPICS.map((topic) => (
            <div
              key={topic.id}
              data-demo-id={topic.id === 'connexion' ? 'spec-login' : undefined}
              className="flex flex-col justify-between gap-4 px-6 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-[#8B0000] tabular-nums">
                    {topic.code}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{topic.chaptersCovered}</span>
                </div>
                <h3 className="mt-1 text-sm font-bold text-slate-900">{topic.title}</h3>
                <p className="mt-0.5 text-xs text-slate-600">{topic.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={() => onOpenSlide(topic.slideIndex)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8B0000] whitespace-nowrap shrink-0"
              >
                <span>Ouvrir</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Gallery of all 17 Screenshots from images interface logicielle */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-4 w-4 text-[#8B0000]" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Galerie des captures de l’interface ({INTERFACE_SCREENSHOTS.length} figures)
              </h2>
              <p className="text-xs text-slate-500">
                Cliquez sur une capture pour l’afficher en plein écran ou ouvrir sa slide associée.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {[
              { id: 'all' as GalleryFilter, label: 'Toutes (17)' },
              { id: 'connexion' as GalleryFilter, label: 'Connexion (5)' },
              { id: 'ecran' as GalleryFilter, label: 'Écran & Boutons (5)' },
              { id: 'exemple' as GalleryFilter, label: 'Démarrer & Exemple (7)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGalleryFilter(tab.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  galleryFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGallery.map((shot) => (
            <div
              key={shot.id}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
            >
              <div>
                <button
                  type="button"
                  onClick={() => openScreenshot(shot)}
                  className="group relative block w-full overflow-hidden border-b border-slate-100 bg-slate-50 text-left"
                >
                  <img
                    src={shot.imagePath}
                    alt={`${shot.figure} — ${shot.title}`}
                    referrerPolicy="no-referrer"
                    className="h-40 w-full object-contain object-center p-2 transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                </button>
                <div className="p-3.5">
                  <p className="text-[11px] font-bold text-[#8B0000]">{shot.figure}</p>
                  <h3 className="mt-0.5 text-xs font-bold text-slate-900">{shot.title}</h3>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                    {shot.caption}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3.5 py-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => openScreenshot(shot)}
                  className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-[#8B0000] whitespace-nowrap"
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>Agrandir</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSlide(shot.slideIndex)}
                  className="font-semibold text-[#8B0000] hover:underline whitespace-nowrap"
                >
                  Voir le cours →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <CourseSlideWindow
        isOpen={slideOpen}
        chapterNumber="00"
        badgeText="Interface logicielle"
        chapterTitle="Prise en main de l’interface et des commandes"
        slides={slides}
        activeSlideIndex={activeSlideIndex}
        onChangeSlide={onChangeSlide}
        onClose={onCloseSlide}
        chapterId="sommaire"
        isCompleted={false}
        onMarkCompleted={() => {}}
        nextChapterLabel="1. Sommaire du manuel"
        onGoNextChapter={onGoToSommaire}
      />
    </div>
  );
}
