import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  Database,
  FileText,
  FolderOpen,
  HelpCircle,
  LayoutDashboard,
  Lightbulb,
  Maximize2,
  MessageSquare,
  Paperclip,
  Play,
  Send,
} from 'lucide-react';
import { DEMARRER_TREE } from '../data/commandsData';
import {
  GUIDE_FAQ,
  GUIDE_FREQUENT_MISTAKES,
  MODE_CHOICE_HELP,
  MODE_MATRIX_TABLE,
} from '../data/manualContentData';
import { ChapterId } from '../data/suiteData';
import { CourseOverviewCard } from './CourseOverviewCard';
import { CourseSlideItem, CourseSlideWindow } from './CourseSlideWindow';
import type { LightboxAsset } from './ScreenshotViewerModal';

interface DemarrerViewProps {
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

interface HotspotInfo {
  id: string;
  label: string;
  role: string;
  detail: string;
}

const UI_HOTSPOTS: HotspotInfo[] = [
  {
    id: 'sidebar',
    label: 'Menu latéral (Dashboard, Chat, Dossier, Database, Gestion Électro)',
    role: 'Naviguer entre vos tableaux de bord, vos dossiers de mission et votre espace de données',
    detail:
      '« Chat » est votre poste de travail principal pour lancer les étapes. « Dossier » centralise les livrables et le dossier permanent, « Database » stocke vos manuels et balances, et « Dashboard » suit l’avancement par mission et par auditeur.',
  },
  {
    id: 'tables',
    label: 'Zone centrale des résultats (Tableaux rouge bordeaux)',
    role: 'Afficher immédiatement vos livrables structurés selon le CRIPP',
    detail:
      'Chaque réponse commence par un en-tête normalisé (Étape, Norme CRIPP, Méthode, Référence), suivi du tableau principal (Cartographie, Programme de travail, Feuille de test ou FRAP) exportable en Word ou PDF.',
  },
  {
    id: 'trombone',
    label: 'Icône Trombone (Pièce jointe)',
    role: 'Importer vos propres documents (Procédure, Balance, PV de caisse)',
    detail:
      'Cliquez sur le trombone pour joindre un fichier Excel, Word ou PDF. Respectez les limites du Mode Document (max 2 docs, < 100 lignes Excel, < 3 à 5 pages Word/PDF), sinon utilisez Database.',
  },
  {
    id: 'demarrer',
    label: 'Bouton « ▷ Démarrer » (Sous la zone de saisie)',
    role: 'Éviter toute mémorisation et servir de manuel des procédures intégré (> 900 modes)',
    detail:
      'Ouvre un menu en 4 niveaux : Logiciel → Phase (ou Cycle) → Étape (ou Test) → Mode. La commande modèle s’affiche avec un exemple qu’il suffit de remplacer par votre propre sujet.',
  },
];

const REAL_MENU_GALLERY = [
  {
    title: 'E-audit pro — Phase de préparation & Modes',
    image: '/assets/ressources/capture-page-20260429-173233.png',
    caption: 'Collecte documentaire, QPC, Cartographie processus/risques, RCI, Orientation, Programme.',
  },
  {
    title: 'E-revision — Planification & Matrice des comptes',
    image: '/assets/ressources/capture-page-20260429-174846.png',
    caption: 'Design, Implémentation, Évaluation risque, Feuille couverture et Matrice R1/R2/R3.',
  },
  {
    title: 'E-revision — Cycle Trésorerie (AA040 à AA465)',
    image: '/assets/ressources/capture-page-20260429-175935.png',
    caption: 'Tests normalisés avec les 6 modes : Normal, Papier de travail, Demo, Avancé, Methodo, Guide.',
  },
  {
    title: 'E-cartographie — Analyse des risques',
    image: '/assets/ressources/capture-page-20260429-175552.png',
    caption: 'Cartographie des processus, identification, évaluation, plan d’action et mise à jour N-1.',
  },
];

const EAUDIT_PRO_STEPS_MAP = [
  { phase: 'Préparation (Avant le terrain)', etapes: 'Lettre de mission, Collecte documentaire (13.1), QPC (9.1), Cartographie processus (9.1/13.3), Cartographie risques (13.2), Référentiel CI (13.4), Rapport d’orientation (13.3), Programme de travail (13.6)' },
  { phase: 'Réalisation (Les contrôles)', etapes: 'Feuille de couverture / Feuille de test (14.6) avec 5 natures de test, [CTR X], [Echantillon], [Revue] = Activate' },
  { phase: 'Conclusion (Restitution & suivi)', etapes: 'FRAP (14.3), Synthèse des FRAP (14.2), Rapport provisoire (14.5), Réunion de clôture (11.3), Rapport final (15.1), Suivi des recommandations (15.2)' },
];

const EREVISION_MAP = [
  { phase: 'Planification', etapes: 'Design (DD155), Implémentation, Évaluation des risques (Matrice 4 niveaux), Feuille de couverture implémentation, Matrice de contrôle des comptes (R=1/2/3)' },
  { phase: 'Revue analytique', etapes: 'Règles et méthodes comptables (SYSCOHADA révisé), Lead Balance, Leadsheet, Revue analytique générale' },
  { phase: 'Programme de contrôle par cycle', etapes: '25 cycles & 253 feuilles (AA Trésorerie, BB Ventes, CC Stocks, DD Immobilisations…) + Mode Papier de travail' },
];

export function DemarrerView({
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
}: DemarrerViewProps) {
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>('demarrer');
  const [selectedLogicielId, setSelectedLogicielId] = useState<string>(DEMARRER_TREE[0].id);

  const selectedLogiciel =
    DEMARRER_TREE.find((l) => l.id === selectedLogicielId) ?? DEMARRER_TREE[0];

  const [selectedPhaseId, setSelectedPhaseId] = useState<string>(
    selectedLogiciel.phasesOrCycles[0].id
  );
  const selectedPhase =
    selectedLogiciel.phasesOrCycles.find((p) => p.id === selectedPhaseId) ??
    selectedLogiciel.phasesOrCycles[0];

  const [selectedEtapeId, setSelectedEtapeId] = useState<string>(selectedPhase.items[0].id);
  const selectedEtape =
    selectedPhase.items.find((e) => e.id === selectedEtapeId) ?? selectedPhase.items[0];

  const [selectedModeId, setSelectedModeId] = useState<string>(selectedEtape.modes[0].id);
  const selectedMode =
    selectedEtape.modes.find((m) => m.id === selectedModeId) ?? selectedEtape.modes[0];

  const [copied, setCopied] = useState(false);

  const handleSelectLogiciel = (id: string) => {
    setSelectedLogicielId(id);
    const log = DEMARRER_TREE.find((l) => l.id === id) ?? DEMARRER_TREE[0];
    const phase = log.phasesOrCycles[0];
    const etape = phase.items[0];
    setSelectedPhaseId(phase.id);
    setSelectedEtapeId(etape.id);
    setSelectedModeId(etape.modes[0].id);
  };

  const handleSelectPhase = (id: string) => {
    setSelectedPhaseId(id);
    const phase =
      selectedLogiciel.phasesOrCycles.find((p) => p.id === id) ??
      selectedLogiciel.phasesOrCycles[0];
    const etape = phase.items[0];
    setSelectedEtapeId(etape.id);
    setSelectedModeId(etape.modes[0].id);
  };

  const handleSelectEtape = (id: string) => {
    setSelectedEtapeId(id);
    const etape = selectedPhase.items.find((e) => e.id === id) ?? selectedPhase.items[0];
    setSelectedModeId(etape.modes[0].id);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedMode.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  const activeHotspot =
    UI_HOTSPOTS.find((h) => h.id === selectedHotspotId) ?? UI_HOTSPOTS[0];

  const slides: CourseSlideItem[] = [
    // Slide 0 (2.0)
    {
      id: 'demarrer-visite',
      title: '2.0 L’essentiel en 2 minutes & visite de l’interface E-audit',
      subtitle: 'Repères interactifs de l’interface, barre latérale et connexion à votre espace',
      content: (
        <div className="space-y-5">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">L’essentiel à retenir en 2 minutes</h3>
            <p className="text-xs leading-relaxed text-slate-700">
              Le menu <strong>Démarrer</strong> (situé juste sous la zone de saisie du Chat) regroupe
              plus de <strong>900 modes de commandes</strong> prêts à l’emploi. Vous n’avez rien à
              mémoriser : cliquez sur le logiciel, la phase, l’étape et le mode voulu, puis
              remplacez simplement l’exemple par votre propre sujet d’audit.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Capture réelle de l’espace de travail (Sidebar + Chat + Menu Démarrer)
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Le menu Démarrer sert de manuel des procédures intégré : nul besoin d’apprendre les commandes par cœur.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    title: 'Interface réelle E-audit — Menu Démarrer',
                    subtitle: 'Barre latérale & zone conversationnelle',
                    imagePath: '/assets/ressources/M1.png',
                    caption:
                      'Barre latérale (Dashboard, Chat, Dossier, Database, Gestion Électro) et bouton ▷ Démarrer sous la barre de saisie.',
                    commandUsed: '/Demarrer E-audit pro',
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
                  title: 'Interface réelle E-audit — Menu Démarrer',
                  subtitle: 'Barre latérale & zone conversationnelle',
                  imagePath: '/assets/ressources/M1.png',
                  caption:
                    'Barre latérale (Dashboard, Chat, Dossier, Database, Gestion Électro) et bouton ▷ Démarrer sous la barre de saisie.',
                  commandUsed: '/Demarrer E-audit pro',
                })
              }
              className="mt-3 block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
            >
              <img
                src="/assets/ressources/M1.png"
                alt="Interface réelle E-audit et Menu Démarrer"
                referrerPolicy="no-referrer"
                className="max-h-80 w-full object-contain object-top"
              />
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">Schéma interactif des 4 zones clés</span>
              <span>Cliquez sur une zone (01 à 04)</span>
            </div>

            <div className="grid min-h-[260px] grid-cols-12">
              <div
                onClick={() => setSelectedHotspotId('sidebar')}
                className={`col-span-4 cursor-pointer border-r border-slate-200 p-4 transition-colors sm:col-span-3 ${
                  selectedHotspotId === 'sidebar' ? 'bg-rose-50/70' : 'bg-white hover:bg-slate-50'
                }`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">E-audit</span>
                  <span className="font-mono text-[11px] font-semibold text-[#8B0000]">01</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-2 rounded-md px-2 py-1.5 text-slate-600">
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    <span>Dashboard</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md bg-rose-100/70 px-2 py-1.5 font-semibold text-[#8B0000]">
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Chat</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md px-2 py-1.5 text-slate-600">
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>Dossier</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md px-2 py-1.5 text-slate-600">
                    <Database className="h-3.5 w-3.5" />
                    <span>Database</span>
                  </div>
                </div>
              </div>

              <div className="col-span-8 flex flex-col justify-between p-5 sm:col-span-9">
                <div
                  onClick={() => setSelectedHotspotId('tables')}
                  className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                    selectedHotspotId === 'tables'
                      ? 'border-[#8B0000] bg-rose-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-900">
                      Réponse E-audit · Tableaux structurés
                    </span>
                    <span className="font-mono font-semibold text-[#8B0000]">02</span>
                  </div>
                  <div className="overflow-hidden rounded border border-slate-200">
                    <div className="grid grid-cols-4 bg-[#8B0000] px-3 py-1.5 text-[11px] font-semibold text-white">
                      <span>No</span>
                      <span>Domaine</span>
                      <span>Risque identifié</span>
                      <span>Criticité</span>
                    </div>
                    <div className="grid grid-cols-4 border-t border-slate-200 px-3 py-2 text-[11px] text-slate-700">
                      <span className="tabular-nums">1</span>
                      <span>Encaissements</span>
                      <span>Détournement d’espèces</span>
                      <span className="font-semibold text-amber-700 tabular-nums">12</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-2">
                    <button
                      type="button"
                      onClick={() => setSelectedHotspotId('trombone')}
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                        selectedHotspotId === 'trombone'
                          ? 'bg-[#8B0000] text-white'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                      title="03. Joindre un document"
                    >
                      <Paperclip className="h-4 w-4" />
                    </button>
                    <span className="flex-1 truncate font-mono text-xs text-slate-400">
                      /Demarrer E-audit pro ou collez votre commande...
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-rose-200 text-[#8B0000]">
                      <Send className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => setSelectedHotspotId('demarrer')}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                        selectedHotspotId === 'demarrer'
                          ? 'border-[#8B0000] bg-[#8B0000] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>04. Bouton Démarrer</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold text-[#8B0000]">Zone sélectionnée : {activeHotspot.label}</p>
            <p className="text-sm font-medium text-slate-800">{activeHotspot.role}</p>
            <p className="text-xs leading-relaxed text-slate-600">{activeHotspot.detail}</p>
            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
              {UI_HOTSPOTS.map((spot, idx) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelectedHotspotId(spot.id)}
                  className={`rounded-md border px-3 py-1.5 text-left text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedHotspotId === spot.id
                      ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  0{idx + 1}. {spot.id === 'sidebar' ? 'Menu' : spot.id === 'tables' ? 'Tableaux' : spot.id === 'trombone' ? 'Pièces jointes' : 'Démarrer'}
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
    },

    // Slide 1 (2.1)
    {
      id: 'demarrer-simulateur',
      title: '2.1 Parcours en 4 niveaux (> 900 modes), méthode 30s & simulateur',
      subtitle: 'Cartes officielles des étapes (Guide Sec. 3.1 & 3.2) et simulateur interactif',
      content: (
        <div className="space-y-5">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Trouver la bonne étape en moins de 30 secondes
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              Posez-vous trois questions simples : <strong>1) Dans quel logiciel suis-je ?</strong>{' '}
              <strong>2) Où en est ma mission ?</strong> (préparation, réalisation, conclusion ; ou
              planification, revue analytique, programme de contrôle en E-révision){' '}
              <strong>3) Quel document je veux obtenir ?</strong> Le nom de l’étape correspond
              exactement au document (ex : « Frap », « Programme de travail », « AA200 Caisse »).
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Carte complète — E-audit pro (15 étapes CRIPP) &amp; E-revision (Guide Sec. 3.1 &amp; 3.2)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Logiciel / Phase</th>
                    <th className="px-4 py-2.5 font-semibold">Étapes disponibles dans Démarrer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {EAUDIT_PRO_STEPS_MAP.map((row) => (
                    <tr key={row.phase} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                        E-audit pro · {row.phase}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{row.etapes}</td>
                    </tr>
                  ))}
                  {EREVISION_MAP.map((row) => (
                    <tr key={row.phase} className="bg-slate-50/50 hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-[#8B0000] whitespace-nowrap">
                        E-revision · {row.phase}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{row.etapes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">
              Simulateur interactif du Menu Démarrer (4 niveaux)
            </h3>
            <div className="space-y-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <p className="mb-2 text-xs font-semibold text-slate-600">1. Choisir le Logiciel</p>
                <div className="space-y-1.5">
                  {DEMARRER_TREE.map((log) => (
                    <button
                      key={log.id}
                      type="button"
                      onClick={() => handleSelectLogiciel(log.id)}
                      className={`w-full rounded-lg border px-3.5 py-2 text-left transition-colors ${
                        selectedLogiciel.id === log.id
                          ? 'border-[#8B0000] bg-white text-slate-900 shadow-xs'
                          : 'border-transparent text-slate-700 hover:bg-white'
                      }`}
                    >
                      <p className="text-xs font-semibold">{log.label}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{log.subtitle}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <p className="mb-2 text-xs font-semibold text-slate-600">2. Phase ou Cycle</p>
                <div className="space-y-1.5">
                  {selectedLogiciel.phasesOrCycles.map((phase) => (
                    <button
                      key={phase.id}
                      type="button"
                      onClick={() => handleSelectPhase(phase.id)}
                      className={`w-full rounded-lg border px-3.5 py-2 text-left text-xs font-semibold transition-colors ${
                        selectedPhase.id === phase.id
                          ? 'border-[#8B0000] bg-white text-[#8B0000] shadow-xs'
                          : 'border-transparent text-slate-700 hover:bg-white'
                      }`}
                    >
                      {phase.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <p className="mb-2 text-xs font-semibold text-slate-600">3. Étape de mission / Test</p>
                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                  {selectedPhase.items.map((etape) => (
                    <button
                      key={etape.id}
                      type="button"
                      onClick={() => handleSelectEtape(etape.id)}
                      className={`w-full rounded-lg border px-3.5 py-2 text-left transition-colors ${
                        selectedEtape.id === etape.id
                          ? 'border-[#8B0000] bg-white text-slate-900 shadow-xs'
                          : 'border-transparent text-slate-700 hover:bg-white'
                      }`}
                    >
                      <p className="text-xs font-semibold">{etape.label}</p>
                      {etape.norme && (
                        <p className="mt-0.5 text-[11px] text-slate-500">{etape.norme}</p>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <p className="mb-2 text-xs font-semibold text-slate-600">4. Mode d’exécution</p>
                <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                  {selectedEtape.modes.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setSelectedModeId(mode.id)}
                      className={`w-full rounded-lg border px-3.5 py-2 text-left transition-colors ${
                        selectedMode.id === mode.id
                          ? 'border-[#8B0000] bg-[#8B0000] text-white'
                          : 'border-transparent text-slate-700 hover:bg-white'
                      }`}
                    >
                      <p className="text-xs font-semibold">{mode.label}</p>
                      <p
                        className={`mt-0.5 text-[11px] ${
                          selectedMode.id === mode.id ? 'text-rose-100' : 'text-slate-500'
                        }`}
                      >
                        {mode.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-semibold text-slate-900">
                  Commande insérée automatiquement par le bouton Démarrer
                </p>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
                {selectedMode.command}
              </pre>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">
              Vues réelles du Menu Démarrer en cascade dans le logiciel
            </h3>
            <div className="space-y-4">
              {REAL_MENU_GALLERY.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() =>
                    onOpenLightbox({
                      title: item.title,
                      subtitle: 'Capture authentique du Menu Démarrer',
                      imagePath: item.image,
                      caption: item.caption,
                    })
                  }
                  className="block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-[#8B0000]"
                >
                  <p className="text-xs font-bold text-slate-900">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-600">{item.caption}</p>
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="mt-2.5 max-h-72 w-full rounded border border-slate-200 bg-white object-contain object-top"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
    },

    // Slide 2 (2.2a)
    {
      id: 'demarrer-normal-avance',
      title: '2.2a Modes Normal & Avancé : vitesse standard vs sur mesure',
      subtitle: 'Guide Sec. 5.1 & 5.2 · Exemples complets Factures fournisseurs et Sorties de caisse',
      content: (
        <div className="space-y-5">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              1. Le Mode Normal — Le résultat standard en quelques secondes
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              Idéal au démarrage ou quand la présentation par défaut (30 lignes) vous convient.
              Vous remplacez uniquement <code className="font-mono text-[#8B0000]">[Processus]</code>{' '}
              et <code className="font-mono text-[#8B0000]">[Nb de lignes]</code> si souhaité.
            </p>
            <p className="text-xs font-semibold text-slate-900">
              Exemple concret : programme de travail de 30 contrôles sur le contrôle des factures fournisseurs
            </p>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
              {'[Command] = Programme de travail\n[Processus] = controle des factures fournisseurs\n[Nb de lignes] = 30'}
            </pre>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                2. Le Mode Avancé — Imposer vos critères et ajouter vos propres variables
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                En Mode Avancé, le menu Démarrer ajoute{' '}
                <code className="font-mono text-[#8B0000]">[Variable 1]</code> et{' '}
                <code className="font-mono text-[#8B0000]">[Variable 2]</code> ainsi que les variables de
                personnalisation (<code className="font-mono">[Modele]</code>,{' '}
                <code className="font-mono">[Directive]</code>,{' '}
                <code className="font-mono">[Extension]</code>). Remplacez toujours le nom ET la valeur !
              </p>
            </div>

            <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold text-slate-900">
                Cas pratique 1 (Guide 5.2) : cibler les sorties de caisse du siège &amp; un risque critique
              </p>
              <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                {'[Command] = Programme de travail\n[Processus] = sorties de caisse du siège\n[Directive] = Cibler en priorité les pièces justificatives et les signatures d’autorisation\n[Risque critique] = paiement sans pièce justificative\n[Seuil de matérialité] = 500 000 FCFA'}
              </pre>
            </div>

            <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold text-slate-900">
                Cas pratique 2 (Guide 5.2) : synthèse des FRAP filtrée sur les écarts de caisse &ge; 600 000 FCFA
              </p>
              <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                {'[Command] = /Table synthese\n[Processus] = sécurité de la caisse\n[Etape précédente] = Frap\n[Etape de mission] = Synthese des Frap\n[Filtre constat] = écarts de caisse supérieurs ou égaux à 600 000 FCFA\n[Directive] = Classer par ordre décroissant d’impact financier'}
              </pre>
            </div>
          </div>
        </div>
      ),
    },

    // Slide 3 (2.2b)
    {
      id: 'demarrer-document-database',
      title: '2.2b Modes Document (< 3-5 pages) & Database ([User_id] / [Database])',
      subtitle: 'Guide Sec. 5.3 & 5.4 · Faire travailler E-audit sur vos propres fichiers sans saturation',
      content: (
        <div className="space-y-5">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Mode Document : pièces courtes jointes directement dans le Chat
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              Cliquez sur le <strong>trombone</strong> pour joindre votre fichier puis sélectionnez{' '}
              <strong>Document</strong> dans le menu Démarrer (ou ajoutez{' '}
              <code className="font-mono text-[#8B0000]">[Router] = Document</code>).
            </p>
            <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-4 text-xs text-slate-800">
              <p className="font-bold text-[#8B0000]">Limites strictes du Mode Document :</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                <li><strong>Maximum 2 documents</strong> joints à la fois</li>
                <li><strong>Moins de 100 lignes</strong> pour un fichier Excel</li>
                <li><strong>Moins de 3 à 5 pages</strong> pour un fichier Word ou PDF (la prudence conseille 3 pages max)</li>
              </ul>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
              {'[Command] = Etape de mission\n[Processus] = rapprochements bancaires\n[Etape de mission] = Cartographie des risques\n[Router] = Document\n[Nb de lignes] = 30'}
            </pre>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Mode Database : exploiter des documents longs et récurrents
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              Dès que votre fichier dépasse 100 lignes ou 5 pages (manuel de procédures complet,
              balance générale annuelle, cartographie des risques groupe), importez-le dans l’onglet{' '}
              <strong>Database</strong> de la barre latérale et lancez la commande avec{' '}
              <code className="font-mono text-[#8B0000]">[Router] = Database</code>.
            </p>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
              {'[Command] = Etape de mission\n[Processus] = procédure achats fournisseurs\n[Etape de mission] = Referentiel de controle interne\n[Router] = Database\n[User_id] = votre_identifiant_reel\n[Database] = nom_votre_base\n[Nb de lignes] = 30'}
            </pre>
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
              <strong className="font-semibold">Attention aux valeurs d’exemple :</strong> Le menu
              Démarrer affiche parfois <code className="font-mono">ohada</code> et{' '}
              <code className="font-mono">workspace_02</code>. Remplacez-les impérativement par votre
              identifiant et le nom exact de votre base !
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#8B0000] text-white">
                  <th className="px-4 py-2.5 font-semibold">Critère</th>
                  <th className="px-4 py-2.5 font-semibold">Mode Document</th>
                  <th className="px-4 py-2.5 font-semibold">Mode Database</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">Volume accepté</td>
                  <td className="px-4 py-2.5 text-slate-700">&le; 2 docs, &lt; 100 lignes, &lt; 3-5 pages</td>
                  <td className="px-4 py-2.5 text-slate-700">Manuels entiers, balances multi-exercices</td>
                </tr>
                <tr className="bg-slate-50/60">
                  <td className="px-4 py-2.5 font-semibold text-slate-900">Réutilisation</td>
                  <td className="px-4 py-2.5 text-slate-700">Ponctuelle (dans le message en cours)</td>
                  <td className="px-4 py-2.5 text-slate-700">Durable entre toutes les étapes de la mission</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ),
    },

    // Slide 4 (2.2c)
    {
      id: 'demarrer-demo-methodo-guide',
      title: '2.2c Modes Demo (Cas 1 & 2), Methodo & Guide des commandes',
      subtitle: 'Guide Sec. 5.5 à 5.7 · Comprendre, s’entraîner et former vos équipes',
      content: (
        <div className="space-y-5">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Mode Demo : apprendre sur une feuille déjà remplie ([Demo] = Activate)
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              Le mode Demo remplit la feuille avec des données réalistes ET ajoute un tableau
              d’explication logique ligne par ligne :
            </p>
            <div className="space-y-2.5 text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="font-bold text-slate-900">Cas 1 — Audit interne &amp; Surveillance (E-audit pro / E-contrôle)</p>
                <p className="mt-1 text-slate-700">
                  Ex : vérifier l’exhaustivité des inventaires de caisse ou les pointages de
                  rapprochements bancaires avec colonnes CTR 1..3, écart, assertion et conclusion.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="font-bold text-slate-900">Cas 2 — Révision des comptes (E-audit révision)</p>
                <p className="mt-1 text-slate-700">
                  Ex : test <code className="font-mono">AA040 Rapprochements</code> ou test sur les{' '}
                  <strong>capitaux propres</strong> ou <strong>CC145 Valorisation en CUMP</strong> avec
                  calcul automatique des écarts.
                </p>
              </div>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
              {'[Command] = Couverture\n[Processus] = Sécurité trésorerie\n[Contrôle] = Verifier l exhaustivite des inventaires de caisse\n[Modele de test] = no, compte, site, libelle, solde BG, Solde Pv inventaire\n[Nb de lignes] = 15\n[Demo] = Activate'}
            </pre>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Mode Methodo audit / Methodo revision : la démarche manuelle en 4 étapes
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              Activez <code className="font-mono text-[#8B0000]">[Methodo audit] : Activate</code> (ou{' '}
              <code className="font-mono text-[#8B0000]">[Methodo revision] : Activate</code>) pour que
              le logiciel vous explique comment l’auditeur doit construire l’étape manuellement en 4 étapes :
              1) Collecte et préparation des données, 2) Analyse et rapprochements, 3) Formalisation des
              anomalies, 4) Validation et conclusion.
            </p>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Mode Guide des commandes : le professeur de syntaxe (7 explications)
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              Avec <code className="font-mono text-[#8B0000]">[Guide des commandes] : Activate</code>,
              E-audit décode les 7 paramètres clés de l’étape choisie (rôle de{' '}
              <code className="font-mono">[Command]</code>, impact de{' '}
              <code className="font-mono">[Processus]</code>, différence{' '}
              <code className="font-mono">[Modele]</code> vs <code className="font-mono">[Extension]</code>,
              effet de <code className="font-mono">[Integration]</code>, lien avec{' '}
              <code className="font-mono">[Etape précédente]</code>, calibrage de{' '}
              <code className="font-mono">[Nb de lignes]</code> et précautions d’emploi).
            </p>
          </div>
        </div>
      ),
    },

    // Slide 5 (2.2d)
    {
      id: 'demarrer-speciaux-deux-facons',
      title: '2.2d Modes spéciaux, Boutons vs Commande écrite & Aide au choix',
      subtitle: 'Guide Sec. 5.8, Sec. 6 & Tableau comparatif complet des 9 modes',
      content: (
        <div className="space-y-5">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Modes spéciaux (Papier de travail, Manuel, Feuille de couverture)
            </h3>
            <ul className="list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-700">
              <li>
                <strong>Mode Papier de travail (E-revision) :</strong> active la feuille normalisée
                d’audit financier avec 7 options : Schéma de calcul, Renvois documentaires X-Ref,
                Signature worksheet, Totalisation, Revue manager et Légendes.
              </li>
              <li>
                <strong>Mode Manuel (Réunion de clôture) :</strong> permet de rédiger librement vos
                points de discussion et réponses aux objections tout en conservant la trame structurée.
              </li>
              <li>
                <strong>Feuille de couverture en 2 modes :</strong> utilisez{' '}
                <code className="font-mono">[Nature de test]</code> pour obtenir automatiquement les
                formules d’écart et <code className="font-mono">[CTR X] = contrôle</code> pour afficher
                les libellés complets des points de contrôle.
              </li>
            </ul>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Guide Sec. 6 : Deux façons de générer (Bouton Démarrer vs Commande écrite)
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              <strong>Via le bouton Démarrer :</strong> recommandé les 3 premières semaines — aucun oubli
              de syntaxe, choix visuel dans les 4 niveaux.{' '}
              <strong>Via une commande écrite / copiée dans le Chat :</strong> recommandé dès que vous
              enchaînez des missions récurrentes avec vos propres modèles{' '}
              <code className="font-mono">[Modele]</code> ou que vous réutilisez vos templates sauvegardés.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Tableau comparatif des 9 Modes officiels
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Mode</th>
                    <th className="px-4 py-2.5 font-semibold">Question à vous poser</th>
                    <th className="px-4 py-2.5 font-semibold">Ce qu’il ajoute</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {MODE_MATRIX_TABLE.map((row) => (
                    <tr key={row.mode} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-bold text-slate-900 whitespace-nowrap">
                        {row.mode}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{row.question}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-[#8B0000]">
                        {row.ajoute}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">Aide rapide au choix du mode</h3>
            </div>
            <div className="divide-y divide-slate-200">
              {MODE_CHOICE_HELP.map((item) => (
                <div
                  key={item.situation}
                  className="flex flex-col justify-between gap-1 px-5 py-3 text-xs sm:flex-row sm:items-center"
                >
                  <span className="text-slate-700">{item.situation}</span>
                  <span className="font-semibold text-[#8B0000] shrink-0">{item.modeConseille}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },

    // Slide 6 (2.3)
    {
      id: 'demarrer-erreurs-faq',
      title: '2.3 Premiers pas en 8 étapes, 7 erreurs fréquentes & FAQ',
      subtitle: 'De zéro à votre premier livrable, les 7 pièges du Guide et la FAQ officielle',
      content: (
        <div className="space-y-5">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#8B0000]" />
              <h3 className="text-base font-bold text-slate-900">
                De zéro à votre premier livrable en 8 étapes (Guide Sec. 7)
              </h3>
            </div>
            <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-slate-700">
              <li>Ouvrez la zone de messages et cliquez sur <strong>Démarrer</strong> (sous la zone de saisie).</li>
              <li>Choisissez le logiciel (ex : E-audit pro) puis la phase.</li>
              <li>Cliquez sur l’étape de mission voulue (ex : Cartographie des risques).</li>
              <li>Choisissez <strong>Guide des commandes</strong> la première fois pour lire l’explication des variables.</li>
              <li>Revenez au menu, choisissez <strong>Normal</strong> et remplacez l’exemple par votre processus.</li>
              <li>Envoyez, lisez le résultat, puis enchaînez l’étape suivante dans l’ordre des phases.</li>
              <li>Affinez si besoin avec le mode <strong>Avancé</strong> ([Modele], [Directive], [Variable 1/2]).</li>
              <li>Relisez puis exportez votre rapport en <strong>Word</strong> ou <strong>PDF</strong>.</li>
            </ol>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#8B0000]" />
              <h3 className="text-base font-bold text-slate-900">
                Les 7 erreurs fréquentes signalées dans le Guide Menu Démarrer (Sec. 8)
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {GUIDE_FREQUENT_MISTAKES.map((err) => (
                <div key={err.title} className="space-y-1 py-3 first:pt-1 last:pb-0">
                  <p className="text-xs font-bold text-slate-900">{err.title}</p>
                  {err.badExample && (
                    <p className="font-mono text-[11px] text-rose-700">
                      À éviter : {err.badExample}
                    </p>
                  )}
                  <p className="text-xs leading-relaxed text-slate-600">{err.goodPractice}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-[#8B0000]" />
              <h3 className="text-base font-bold text-slate-900">Questions fréquentes (FAQ Sec. 9)</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {GUIDE_FAQ.map((faq) => (
                <div key={faq.question} className="py-3 first:pt-1 last:pb-0">
                  <p className="text-xs font-bold text-slate-900">{faq.question}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 text-xs text-amber-950">
            <div className="flex items-center gap-2 font-bold">
              <BookOpen className="h-4 w-4 text-amber-700" />
              <span>Astuce de formation rapide</span>
            </div>
            <p className="mt-1.5 leading-relaxed">
              Pour retenir la mécanique en 5 minutes, exécutez dans l’ordre :{' '}
              <strong>Guide des commandes → Methodo audit → Demo → Normal</strong> sur une seule étape.
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      <CourseOverviewCard
        chapterId="demarrer"
        previewImage="/assets/ressources/capture-page-20260429-173233.png"
        previewAlt="Menu Démarrer réel de la suite E-audit Pro 2.0"
        isCompleted={isCompleted}
        onToggleComplete={() => onToggleComplete('demarrer')}
        onOpenCourse={(idx = 0) => onOpenSlide(idx)}
      />

      <CourseSlideWindow
        isOpen={slideOpen}
        chapterNumber="02"
        chapterTitle="Partie 2 & Guide — Bouton Démarrer, Arborescence & Modes"
        slides={slides}
        activeSlideIndex={activeSlideIndex}
        onChangeSlide={onChangeSlide}
        onClose={onCloseSlide}
        chapterId="demarrer"
        isCompleted={isCompleted}
        onMarkCompleted={onMarkCompleted}
        nextChapterLabel="Cours 03 : Commandes & Variables"
        onGoNextChapter={() => onSelectChapter('commandes')}
      />
    </>
  );
}
