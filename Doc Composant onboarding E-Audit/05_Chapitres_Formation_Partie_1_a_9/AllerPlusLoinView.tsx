import { useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  Copy,
  Database,
  FileText,
  HelpCircle,
  Layers,
  Lightbulb,
  Maximize2,
  Shield,
  Terminal,
} from 'lucide-react';
import { END_TO_END_CAISSE_CASE, JUNIOR_TRAINING_4_WEEKS } from '../data/manualContentData';
import { ChapterId } from '../data/suiteData';
import { CourseOverviewCard } from './CourseOverviewCard';
import { CourseSlideItem, CourseSlideWindow } from './CourseSlideWindow';
import type { LightboxAsset } from './ScreenshotViewerModal';

interface AllerPlusLoinViewProps {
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

const CMD_ECARTO = `[Command] = /Cartographie des risques
[Processus] = Sécurité trésorerie
[Modele] : operationnel, risque, évaluation risque, probabilité, impact, controle audit
[Matrice de criticite] = Matrice numerique - 5 niveau
[Integration] = integration_min
[Nb de lignes] = 40`;

const CMD_DATABASE_DOC = `[Command] = Etape de mission
[Processus] = Procédures de caisse
[Etape de mission] = Referentiel de controle interne
[Router] = Database
[User_id] = votre_identifiant_unique
[Database] = votre_espace_documentaire
[Nb de lignes] = 30`;

export function AllerPlusLoinView({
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
}: AllerPlusLoinViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showExosPart9, setShowExosPart9] = useState(false);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore
    }
  };

  const slides: CourseSlideItem[] = [
    // Slide 0 (8.1)
    {
      id: 'p8-1-cartographie',
      title: '8.1 E-cartographie : de l’évaluation du dispositif à la cartographie en 1 min',
      subtitle: 'Calcul automatique de criticité (Probabilité × Impact) jusqu’à 1 000 risques',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Layers className="h-4 w-4 text-[#8B0000]" />
              <span>Objet &amp; Principe : Criticité = Probabilité × Impact</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
              <li>
                <strong className="text-slate-900">Avant E-audit :</strong> 1 à 2 semaines de
                réunions et de mise en forme manuelle sous Excel.
              </li>
              <li>
                <strong className="text-[#8B0000]">Avec E-cartographie :</strong> identifie jusqu’à{' '}
                <strong>1 000 risques par cycle</strong>, produit la cartographie couleur avec plan
                d’action et génère le programme de travail en <strong>1 minute</strong>.
              </li>
              <li>
                <strong className="text-slate-900">Règle métier :</strong> Un risque critique sans
                contrôle clé existant devient systématiquement une ligne du programme de travail.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-900 p-5 text-slate-100">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">
                Commande complète à 40 lignes (avec [Integration] = integration_min)
              </span>
              <button
                type="button"
                onClick={() => handleCopy('p8-carto', CMD_ECARTO)}
                className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                {copiedId === 'p8-carto' ? (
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
            <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
              {CMD_ECARTO}
            </pre>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">
                Capture Export Excel — Cartographie des risques prête pour E-Audit Plan
              </span>
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    title: 'Export Excel — Cartographie des risques de caisse',
                    subtitle: 'Partie 8.1 — E-Cartographie',
                    imagePath: '/assets/ressources/WhatsApp_Image_2026-02-12_at_12_14_47_1.jpeg',
                    caption:
                      'Template exporté contenant opérationnel, risque, matrice F/M/E en couleur, objectif de contrôle, document justificatif et contrôle audit.',
                    commandUsed: CMD_ECARTO,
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
                  title: 'Export Excel — Cartographie des risques de caisse',
                  subtitle: 'Partie 8.1 — E-Cartographie',
                  imagePath: '/assets/ressources/WhatsApp_Image_2026-02-12_at_12_14_47_1.jpeg',
                  caption:
                    'Template exporté contenant opérationnel, risque, matrice F/M/E en couleur, objectif de contrôle, document justificatif et contrôle audit.',
                })
              }
              className="mt-3 block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
            >
              <img
                src="/assets/ressources/WhatsApp_Image_2026-02-12_at_12_14_47_1.jpeg"
                alt="Export Excel Cartographie des risques"
                referrerPolicy="no-referrer"
                className="max-h-80 w-full object-contain object-top"
              />
            </button>
          </div>
        </div>
      ),
    },

    // Slide 1 (8.2)
    {
      id: 'p8-2-audit-plan',
      title: '8.2 E-audit manager (E-audit plan) : le plan annuel par les risques',
      subtitle: 'Import de cartographie Excel, cotation, priorisation & Normes 2010 / 9.4 CRIPP',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <CalendarDays className="h-4 w-4 text-[#8B0000]" />
              <span>8.2 Élaborer le plan annuel d’audit en 1 minute au lieu d’un à deux mois</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              <strong>Comment ça marche :</strong> importez vos cartographies Excel (risques,
              probabilité, impact, criticité). E-audit manager cote, hiérarchise les risques,
              formule le plan annuel d’audit et génère les référentiels et programmes de travail
              associés en conformité stricte avec les normes <strong>2010 / MPA 2010-1</strong> et{' '}
              <strong>9.4 Plan d’audit interne</strong> du CRIPP.
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 text-xs text-amber-950">
            <div className="flex items-center gap-2 font-bold">
              <Lightbulb className="h-4 w-4 text-amber-700" />
              <span>Astuce devant le Comité d’Audit : risques non retenus assumés</span>
            </div>
            <p className="mt-1.5 leading-relaxed">
              Lorsque vos effectifs ne permettent pas d’auditer tous les risques critiques,
              conservez la liste des risques classés mais non retenus au plan et faites valider par le
              Comité d’Audit que la direction assume ces risques résiduels ou alloue des moyens
              supplémentaires.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-700">
            <strong className="font-semibold text-slate-900">Ce qu’il faut retenir :</strong> Vos
            missions sont ciblées là où les anomalies sont les plus probables, jamais par simple
            habitude ou rotation mécanique.
          </div>
        </div>
      ),
    },

    // Slide 2 (8.3)
    {
      id: 'p8-3-surveillance',
      title: '8.3 E-surveillance permanente : contrôles de niveaux 1 & 2',
      subtitle: '1 200 contrôles permanents, suivi par agence et alimentation du niveau 3',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Shield className="h-4 w-4 text-[#8B0000]" />
              <span>Articulation claire des 3 lignes de contrôle (1 200 contrôles)</span>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-3 py-2 font-semibold whitespace-nowrap">Niveau</th>
                    <th className="px-3 py-2 font-semibold">Acteur</th>
                    <th className="px-3 py-2 font-semibold">Rôle dans le dispositif</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-3 py-2.5 font-mono font-bold text-[#8B0000]">Niveau 1</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">Chef d’agence / Caissier</td>
                    <td className="px-3 py-2.5 text-slate-700">
                      Auto-contrôles quotidiens/opérationnels au fil de l’eau.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono font-bold text-[#8B0000]">Niveau 2</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">Contrôle permanent</td>
                    <td className="px-3 py-2.5 text-slate-700">
                      Vérifications indépendantes mensuelles/périodiques avec archivage de preuves et
                      rapports automatisés Word/PDF.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono font-bold text-slate-900">Niveau 3</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">Audit interne (E-audit pro)</td>
                    <td className="px-3 py-2.5 text-slate-700">
                      Audite périodiquement la qualité des niveaux 1 et 2 sur la base des alertes.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 text-xs text-amber-950">
            <strong className="font-semibold">Astuce de suivi réseau :</strong> Repérez sur le
            tableau de bord les agences ou services qui reviennent souvent avec les mêmes anomalies et
            inscrivez-les en priorité au plan annuel d’audit.
          </div>
        </div>
      ),
    },

    // Slide 3 (8.4)
    {
      id: 'p8-4-cia',
      title: '8.4 E-CIA exam : réussir la certification CIA en français',
      subtitle: 'Cours synthétisés Parties 1, 2 & 3 + simulateur de 3 000 Q&R (1 000 par partie)',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Award className="h-4 w-4 text-[#8B0000]" />
              <span>Contenu et méthode de réussite en 4 étapes</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              Conçu pour les auditeurs francophones qui veulent réussir au premier essai sans devoir
              lire des centaines de pages en anglais. E-CIA exam regroupe les{' '}
              <strong>cours synthétisés des Parties 1, 2 et 3 en français</strong> et un{' '}
              <strong>simulateur de 1 000 questions-réponses par partie</strong>.
            </p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs text-slate-700">
              <li>Choisir la partie préparée dans Démarrer (Part 1, Part 2 ou Part 3).</li>
              <li>Étudier chaque domaine synthétisé avec exemples pratiques.</li>
              <li>S’entraîner sur les séries de Q&amp;R en lisant chaque explication détaillée.</li>
              <li>Répéter jusqu’à dépasser régulièrement le seuil de réussite avant de réserver l’examen.</li>
            </ol>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 text-xs text-amber-950">
            <strong className="font-semibold">Conseil organisationnel :</strong> Passez les 3 parties
            sur des mois différents : réviser une seule partie à la fois assure un taux de réussite
            nettement supérieur au premier essai.
          </div>
        </div>
      ),
    },

    // Slide 4 (9.1)
    {
      id: 'p9-1-documents-database',
      title: '9.1 Travailler avec vos documents : Document, Database & Import',
      subtitle: 'Connecter vos manuels internes, balances et programmes déjà utilisés (Word/Excel)',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Database className="h-4 w-4 text-[#8B0000]" />
              <span>3 façons d’intégrer vos propres référentiels</span>
            </div>
            <div className="mt-3 space-y-2.5 text-xs text-slate-700">
              <div className="rounded-lg border border-slate-200 p-3.5">
                <strong className="text-slate-900">1. Mode Document ([Router] = Document) :</strong>{' '}
                joindre directement via le trombone (<strong>max 2 documents, &lt; 100 lignes Excel, &lt; 3 à 5 pages Word/PDF</strong>).
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5">
                <strong className="text-[#8B0000]">2. Mode Database ([Router] = Database) :</strong>{' '}
                importer une seule fois vos gros manuels, balances ou cartographies dans l’onglet Database
                puis les rappeler avec vos identifiants réels <code className="font-mono">[User_id]</code> et{' '}
                <code className="font-mono">[Database]</code>.
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5">
                <strong className="text-slate-900">3. Importer vos programmes existants :</strong>{' '}
                vos programmes de travail Word ou Excel déjà utilisés au cabinet peuvent être importés
                directement dans E-audit pro, E-contrôle interne et E-audit manager.
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-900 p-5 text-slate-100">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">
                Commande Mode Database (remplacez toujours les valeurs d’exemple)
              </span>
              <button
                type="button"
                onClick={() => handleCopy('p9-db', CMD_DATABASE_DOC)}
                className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                {copiedId === 'p9-db' ? (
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
            <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
              {CMD_DATABASE_DOC}
            </pre>
          </div>
        </div>
      ),
    },

    // Slide 5 (9.2)
    {
      id: 'p9-2-export-word-pdf',
      title: '9.2 Exporter et partager : Word modifiable vs PDF figé daté',
      subtitle: 'La règle d’or entre rédaction collaborative et archivage officiel',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <FileText className="h-4 w-4 text-[#8B0000]" />
              <span>Quand exporter en Word et quand exporter en PDF ?</span>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-2.5 font-semibold">Format</th>
                    <th className="px-4 py-2.5 font-semibold">Usage recommandé</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-4 py-3 font-bold text-slate-900 whitespace-nowrap">
                      Word (.docx)
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      Travailler, relire, ajuster les formulations, ajouter le logo de l’organisation
                      ou recueillir les commentaires des audités sur le rapport provisoire.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold text-[#8B0000] whitespace-nowrap">
                      PDF (.pdf)
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      Diffuser la version officielle définitive à la Direction Générale et au Comité
                      d’Audit ou archiver une preuve datée non modifiable au dossier de mission.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-5 text-xs text-slate-800">
            <strong className="font-semibold text-[#8B0000]">Réflexe qualité :</strong> Relisez
            systématiquement vos tableaux et rapports en Word avec vos preuves terrain à côté avant
            de figer le PDF officiel.
          </div>
        </div>
      ),
    },

    // Slide 6 (9.3)
    {
      id: 'p9-3-tableaux-bord',
      title: '9.3 Tableaux de bord, indicateurs & routine de pilotage',
      subtitle: 'Routine hebdomadaire du Chef de mission et revue mensuelle du DAI',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <BarChart3 className="h-4 w-4 text-[#8B0000]" />
              <span>Indicateurs natifs par mission, par auditeur et sur les recommandations</span>
            </div>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
              <li>
                <strong className="text-slate-900">Suivi hebdomadaire (Chef de mission) :</strong>{' '}
                repérer les feuilles en attente, les missions en retard ou les auditeurs surchargés.
              </li>
              <li>
                <strong className="text-[#8B0000]">Suivi mensuel (DAI / Direction Générale) :</strong>{' '}
                taux de réalisation du plan annuel, taux de mise en œuvre des recommandations échues et
                récurrence des anomalies par agence ou direction.
              </li>
              <li>
                <strong className="text-slate-900">Traçabilité :</strong> chaque recommandation dispose
                d’un responsable, d’un délai et d’un justificatif de clôture.
              </li>
            </ul>
          </div>
        </div>
      ),
    },

    // Slide 7 (9.4)
    {
      id: 'p9-4-formation-juniors',
      title: '9.4 Former vos juniors en 4 semaines & 3 Exercices pratiques',
      subtitle: 'Parcours progressif (Guide → Methodo → Demo → Mission) et corrigés Partie 9',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">
              9.4 Parcours conseillé en 4 semaines pour former un auditeur junior
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Semaine</th>
                    <th className="px-3 py-2.5 font-semibold">Mode E-audit</th>
                    <th className="px-3 py-2.5 font-semibold">Objectif &amp; Livrable attendu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {JUNIOR_TRAINING_4_WEEKS.map((w) => (
                    <tr key={w.week} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-mono font-bold text-[#8B0000] whitespace-nowrap">
                        {w.week}
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-slate-900">{w.mode}</td>
                      <td className="px-3 py-2.5 text-slate-700">
                        <p>{w.objectif}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-emerald-700">
                          Acquis : {w.livrable}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
            <strong className="font-semibold">Astuce de coaching :</strong> Demandez au junior
            d’expliquer à voix haute, variable par variable, une commande générée avant de le laisser
            lancer sa première mission réelle.
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <HelpCircle className="h-4 w-4 text-[#8B0000]" />
                <span>3 Exercices pratiques de perfectionnement (Partie 9.4)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowExosPart9((v) => !v)}
                className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                {showExosPart9 ? 'Masquer les réponses' : 'Voir les réponses guidées'}
              </button>
            </div>
            <ol className="mt-2.5 list-decimal space-y-1.5 pl-4 text-xs text-slate-700">
              <li>
                <strong className="text-slate-900">Programme de travail + Document :</strong> joignez
                une procédure d’achat de 2 pages en Mode Document pour sortir un programme de 15 lignes.
              </li>
              <li>
                <strong className="text-slate-900">Revue sur feuille à moitié remplie :</strong> créez
                une feuille Demo à 10 lignes, effacez 3 cellules et activez <span className="font-mono">[Revue] = Activate</span>.
              </li>
              <li>
                <strong className="text-slate-900">De la FRAP au Rapport final :</strong> produisez une
                FRAP puis cliquez <span className="font-mono">Table_Template</span> étape par étape jusqu’au Rapport final.
              </li>
            </ol>
            {showExosPart9 && (
              <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 text-xs leading-relaxed text-emerald-950">
                <p>
                  <strong>Corrigés :</strong> 1) Utilisez <span className="font-mono">[Router] = Document</span> et <span className="font-mono">[Nb de lignes] = 15</span> — vérifiez que la procédure fait moins de 5 pages. 2) Le moteur complète les assertions/pointages manquants pour rendre la feuille prête à la revue manager. 3) Enchaînez <span className="font-mono">[Node] = Frap</span> → <span className="font-mono">Synthèse</span> → <span className="font-mono">Rapport provisoire</span> → exportez en Word pour relecture, puis publiez en PDF.
                </p>
              </div>
            )}
          </div>
        </div>
      ),
    },

    // Slide 8 (Cas)
    {
      id: 'p9-cas-bout-en-bout',
      title: 'Cas complet de bout en bout : « Sécurité de la trésorerie caisse »',
      subtitle: 'Enchaînement complet des 8 étapes du manuel sur un même fil rouge opérationnel',
      content: (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <BookOpen className="h-4 w-4 text-[#8B0000]" />
              <span>Fil rouge complet : de la Cartographie des risques au Suivi des recos</span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600">
              Copiez ces commandes dans l’ordre pour exécuter une mission complète en mode réel ou en
              session de formation interne.
            </p>
          </div>

          <div className="space-y-4">
            {END_TO_END_CAISSE_CASE.map((item, idx) => (
              <div key={item.step} className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                    <Terminal className="h-3.5 w-3.5 text-rose-400" />
                    <span>{item.step}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(`e2e-${idx}`, item.command)}
                    className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    {copiedId === `e2e-${idx}` ? (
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
                <pre className="mt-2.5 overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
                  {item.command}
                </pre>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-950">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p className="leading-relaxed">
              Passez maintenant à l’<strong className="font-semibold">Atelier Pratique</strong>{' '}
              (Chapitre 07) pour composer et prévisualiser vos propres commandes avant de les copier
              dans E-audit.
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      <CourseOverviewCard
        chapterId="perfectionnement"
        previewImage="/assets/ressources/WhatsApp_Image_2026-02-12_at_12_14_47_1.jpeg"
        previewAlt="Cartographie Excel, Plan annuel, Database et formation junior en 4 semaines"
        isCompleted={isCompleted}
        onToggleComplete={() => onToggleComplete('perfectionnement')}
        onOpenCourse={(idx = 0) => onOpenSlide(idx)}
      />

      <CourseSlideWindow
        isOpen={slideOpen}
        chapterNumber="06"
        chapterTitle="Parties 8 & 9 — Autres Logiciels, Export, Pilotage & Formation Juniors"
        slides={slides}
        activeSlideIndex={activeSlideIndex}
        onChangeSlide={onChangeSlide}
        onClose={onCloseSlide}
        chapterId="perfectionnement"
        isCompleted={isCompleted}
        onMarkCompleted={onMarkCompleted}
        nextChapterLabel="Chapitre 07 : Atelier Pratique"
        onGoNextChapter={() => onSelectChapter('atelier')}
      />
    </>
  );
}
