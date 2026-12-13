import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  FileSpreadsheet,
  FolderKanban,
  HelpCircle,
  Lightbulb,
  Maximize2,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {
  PAPIER_TRAVAIL_OPTIONS,
  PART7_EXACT_COMMANDS,
  REVISION_CYCLES_CATALOG,
  REVISION_MATRICE_ROWS,
  REVISION_PROCESSUS_10,
} from '../data/manualContentData';
import { ChapterId } from '../data/suiteData';
import { CourseOverviewCard } from './CourseOverviewCard';
import { CourseSlideItem, CourseSlideWindow } from './CourseSlideWindow';
import type { LightboxAsset } from './ScreenshotViewerModal';

interface RevisionViewProps {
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

const CMD_EXERCICE_DESIGN_CAISSE = `[Command] = Etape de mission
[Processus] = inventaire de caisse
[test] : AA200
[Etape précédente] = Prise de connaissance du domaine audite
[Etape de mission] = Design
[Integration] = Design
[Nb de lignes] = 10`;

function CodeCommandBox({
  id,
  label,
  code,
  copiedId,
  onCopy,
}: {
  id: string;
  label: string;
  code: string;
  copiedId: string | null;
  onCopy: (id: string, text: string) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-900 p-5 text-slate-100">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <Terminal className="h-3.5 w-3.5 text-rose-400" />
          <span>{label}</span>
        </div>
        <button
          type="button"
          onClick={() => onCopy(id, code)}
          className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          {copiedId === id ? (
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
        {code}
      </pre>
    </div>
  );
}

export function RevisionView({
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
}: RevisionViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeCycleCode, setActiveCycleCode] = useState<string>('AA');
  const [showDesignSol, setShowDesignSol] = useState(false);
  const [showCumpSol, setShowCumpSol] = useState(false);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore
    }
  };

  const selectedCycle =
    REVISION_CYCLES_CATALOG.find((c) => c.code === activeCycleCode) ?? REVISION_CYCLES_CATALOG[0];

  const slides: CourseSlideItem[] = [
    // Slide 0 (7.1)
    {
      id: 'rev-organisation',
      title: '7.1 Organisation de E-révision (3 blocs), Dossiers & Revue manager',
      subtitle: '25 cycles comptables, 253 feuilles (966 contrôles) et revue manager en temps réel',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-lg font-bold text-slate-900">
              Pour qui ? Auditeurs comptables, financiers &amp; Commissaires aux Comptes
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              E-révision permet aux financiers de corriger les anomalies comptables avant le passage
              du commissaire aux comptes, et aux cabinets d’audit d’accélérer le contrôle des
              comptes grâce à <strong>123 feuilles tout secteur (480 contrôles)</strong>,{' '}
              <strong>64 feuilles banque (260 contrôles)</strong> et{' '}
              <strong>66 feuilles assurance (226 contrôles)</strong>.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <FolderKanban className="h-4 w-4 text-[#8B0000]" />
              <span>Les 3 grands blocs du menu E-revision</span>
            </div>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="rounded-lg border border-slate-200 p-3">
                <strong className="text-[#8B0000]">1. Planification :</strong> Prise de connaissance,
                Design, Implémentation, Évaluation des risques, Feuille de couverture implémentation,
                Matrice de contrôle des comptes.
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <strong className="text-[#8B0000]">2. Revue analytique :</strong> Règles et méthodes
                comptables (SYSCOHADA révisé), Lead Balance, Leadsheet, Revue analytique générale.
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <strong className="text-[#8B0000]">3. Programme de contrôle :</strong> Toutes les
                feuilles de test classées par cycle comptable avec leur code à deux lettres (AA, BB, CC, DD…).
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h4 className="text-sm font-bold text-slate-900">
              Deux dossiers dans un même espace &amp; Revue en temps réel
            </h4>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-3 py-2 font-semibold">Notion</th>
                    <th className="px-3 py-2 font-semibold">Contenu &amp; Rôle pratique</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-3 py-2.5 font-semibold text-slate-900">Dossier de mission</td>
                    <td className="px-3 py-2.5 text-slate-700">
                      Documents et feuilles de travail de l’exercice en cours (ex : Audit 2025).
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-semibold text-slate-900">Dossier permanent</td>
                    <td className="px-3 py-2.5 text-slate-700">
                      Informations durables réutilisables d’une année sur l’autre (statuts, manuels de
                      procédures, organigramme, principaux contrats).
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-semibold text-[#8B0000]">
                      Revue du manager en temps réel
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      Le manager ouvre le dossier à distance et voit en direct le travail de l’équipe
                      sans attendre la fin de mission pour corriger les erreurs.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <h4 className="text-sm font-semibold text-slate-900">
              Captures réelles : Menu Démarrer → E-revision (Planification &amp; Cycle Trésorerie)
            </h4>
            <button
              type="button"
              onClick={() =>
                onOpenLightbox({
                  title: 'Cascade E-revision — Planification & Revue analytique',
                  subtitle: 'Partie 7.1',
                  imagePath: '/assets/aistudio/A2_a629811e.png',
                  caption: 'Vue réelle du menu Démarrer sur E-revision (Planification et Contrôle des comptes).',
                })
              }
              className="block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
            >
              <img
                src="/assets/aistudio/A2_a629811e.png"
                alt="Menu Démarrer E-revision"
                referrerPolicy="no-referrer"
                className="max-h-72 w-full object-contain object-top"
              />
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenLightbox({
                  title: 'Cascade E-revision — Cycles comptables (AA040 à DD145)',
                  subtitle: 'Partie 7.1',
                  imagePath: '/assets/aistudio/A3_46231c77.png',
                  caption: 'Sélection directe des codes tests AA, BB, CC, DD dans le menu Démarrer.',
                })
              }
              className="block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
            >
              <img
                src="/assets/aistudio/A3_46231c77.png"
                alt="Menu Démarrer Cycles E-revision"
                referrerPolicy="no-referrer"
                className="max-h-72 w-full object-contain object-top"
              />
            </button>
          </div>
        </div>
      ),
    },

    // Slide 1 (7.2a)
    {
      id: 'rev-planif-1',
      title: '7.2a Planification (1/2) : Design (DD155) & Implémentation',
      subtitle: 'Distinction conception théorique vs application réelle + [Contexte de base]',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-lg font-bold text-slate-900">
              Situation de terrain : Cumul de fonctions sur les rapprochements bancaires
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Une entreprise rédige ses états de rapprochement chaque mois, mais le{' '}
              <strong>comptable fournisseurs</strong> saisit les opérations bancaires et établit seul
              le rapprochement sans visa d’un supérieur. En <strong>Design</strong>, vous évaluez si la
              procédure théorique empêche ce cumul ; en <strong>Implémentation</strong>, vous vérifiez
              sur la période s’il a réellement été appliqué.
            </p>
          </div>

          <CodeCommandBox
            id="rev-design-dd155"
            label="Étape 1 — Commande officielle Design (réf. DD155)"
            code={PART7_EXACT_COMMANDS.designDD155}
            copiedId={copiedId}
            onCopy={handleCopy}
          />

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h4 className="text-sm font-bold text-slate-900">
              Ce que vérifie le Mode Methodo revision en Design (4 colonnes clés)
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              1) <strong>Séparation des fonctions</strong> (préparation vs validation),{' '}
              2) <strong>Formalisation écrite</strong> dans le manuel de procédures,{' '}
              3) <strong>Existence du contrôle clé</strong> sur le papier,{' '}
              4) <strong>Verdict de conception (Design satisfaisant ou déficient)</strong>.
            </p>
          </div>

          <CodeCommandBox
            id="rev-impl-cmd"
            label="Étape 2 — Commande officielle Implémentation ([Integration] = Implementation_modelisation)"
            code={PART7_EXACT_COMMANDS.implementation}
            copiedId={copiedId}
            onCopy={handleCopy}
          />

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
            <strong className="font-semibold">Rôle de [Integration] &amp; [Contexte de base] :</strong>{' '}
            <code className="font-mono">[Integration] = Design</code> prépare la sortie pour
            alimenter directement l’étape <code className="font-mono">Implementation_modelisation</code>{' '}
            sans ressaisie.
          </div>
        </div>
      ),
    },

    // Slide 2 (7.2b)
    {
      id: 'rev-planif-2',
      title: '7.2b Planification (2/2) : Évaluation des risques, Couverture & Exercice',
      subtitle: 'Matrice alphabétique 4 niveaux, Feuille de couverture implémentation & Exercice caisse',
      content: (
        <div className="space-y-5">
          <CodeCommandBox
            id="rev-eval-risques"
            label="Étape 3 — Évaluation des risques (Matrice alphabétique — 4 niveaux)"
            code={PART7_EXACT_COMMANDS.evaluationRisques}
            copiedId={copiedId}
            onCopy={handleCopy}
          />

          <CodeCommandBox
            id="rev-couv-impl"
            label="Étape 4 — Feuille de couverture de l’implémentation (test des mois réels)"
            code={PART7_EXACT_COMMANDS.couvertureImpl}
            copiedId={copiedId}
            onCopy={handleCopy}
          />

          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/50 p-4 text-xs text-slate-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8B0000]" />
              <p className="leading-relaxed">
                <strong className="font-semibold text-[#8B0000]">Erreur à éviter :</strong> Tester
                l’Implémentation avant le Design. Si le dispositif théorique autorise déjà un cumul de
                fonctions non supervisé, tester 12 mois d’application ne corrigera pas le défaut de
                conception.
              </p>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-950">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p className="leading-relaxed">
                <strong className="font-semibold">Astuce de l’expert :</strong> Activez{' '}
                <code className="font-mono">[Demo] = Activate</code> sur la feuille de couverture
                d’implémentation pour observer un échantillon pré-rempli avant de collecter vos 12
                rapprochements réels.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <HelpCircle className="h-4 w-4 text-[#8B0000]" />
                <span>Exercice pratique (7.2) — Tester le Design sur l’inventaire de caisse</span>
              </div>
              <button
                type="button"
                onClick={() => setShowDesignSol((v) => !v)}
                className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                {showDesignSol ? 'Masquer le corrigé' : 'Afficher le corrigé'}
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              Allez dans <span className="font-mono text-slate-900">Démarrer → E-revision → Planification → Design</span>{' '}
              et écrivez la commande pour vérifier le design théorique de l’inventaire de caisse (test AA200).
            </p>
            {showDesignSol && (
              <div className="mt-3 rounded-lg bg-slate-900 p-4 text-slate-100">
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
                  {CMD_EXERCICE_DESIGN_CAISSE}
                </pre>
                <p className="mt-2 text-[11px] text-emerald-300">
                  Points de contrôle attendus : indépendance du contrôleur par rapport au caissier,
                  comptages inopinés formalisés, double signature immédiate du PV et rapprochement
                  avec le brouillard et la Balance Générale.
                </p>
              </div>
            )}
          </div>
        </div>
      ),
    },

    // Slide 3 (7.3)
    {
      id: 'rev-matrice',
      title: '7.3 Matrice de contrôle des comptes (R = 1, 2, 3) & 10 processus',
      subtitle: 'Assertions automatiques selon le niveau de risque et exceptions par cycle',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-[#8B0000]" />
              <span>Règle officielle de la Matrice de contrôle des comptes</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              Selon l’évaluation des risques obtenue lors de la planification (Faible, Moyen, Élevé),
              la variable <span className="font-mono font-semibold text-[#8B0000]">[Niveau de risque R]</span>{' '}
              détermine automatiquement les assertions à vérifier. Plus R monte, plus la couverture augmente :
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">Niveau de risque</th>
                    <th className="px-4 py-3 font-semibold">Assertions activées</th>
                    <th className="px-4 py-3 font-semibold">Adaptation par cycle comptable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {REVISION_MATRICE_ROWS.map((row) => (
                    <tr key={row.niveau} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono font-bold text-[#8B0000] whitespace-nowrap">
                        {row.niveau}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">{row.assertions}</td>
                      <td className="px-4 py-3 text-slate-700">{row.ciblage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <CodeCommandBox
            id="rev-matrice-cmd"
            label="Commande exacte — Matrice de contrôle des comptes (Trésorerie R = 3)"
            code={PART7_EXACT_COMMANDS.matriceComptes}
            copiedId={copiedId}
            onCopy={handleCopy}
          />

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h4 className="text-xs font-bold text-slate-900">
              Les 10 processus couverts dans la Matrice de contrôle des comptes
            </h4>
            <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {REVISION_PROCESSUS_10.map((proc, idx) => (
                <div
                  key={proc}
                  className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800"
                >
                  <span className="mr-2 font-mono font-bold text-[#8B0000] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {proc}
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },

    // Slide 4 (7.4)
    {
      id: 'rev-analytique',
      title: '7.4 Revue analytique : SYSCOHADA, Lead Balance & Leadsheet',
      subtitle: 'Analyser l’anomalie CA -8% vs Créances +25% avec les 4 commandes exactes',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <FileSpreadsheet className="h-4 w-4 text-[#8B0000]" />
              <span>Situation de terrain : CA en baisse de 8 % alors que les créances clients grimpent de 25 %</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              Avant d’ouvrir les factures une par une, la revue analytique compare les balances N et
              N-1 pour repérer immédiatement les variations atypiques et cibler vos tests sur les
              postes à risque (créances douteuses, cut-off ou règlements non lettrés).
            </p>
          </div>

          <div className="space-y-3">
            <CodeCommandBox
              id="rev-regles-cmd"
              label="1. Règles et méthodes comptables (SYSCOHADA révisé)"
              code={PART7_EXACT_COMMANDS.reglesComptables}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
            <CodeCommandBox
              id="rev-lb-cmd"
              label="2. Lead Balance (balance générale N / N-1 jointe via [Données de base])"
              code={PART7_EXACT_COMMANDS.leadBalance}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
            <CodeCommandBox
              id="rev-ls-cmd"
              label="3. Leadsheet (feuille maîtresse d’un cycle avec renvois X-Ref)"
              code={PART7_EXACT_COMMANDS.leadsheet}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
            <CodeCommandBox
              id="rev-ra-cmd"
              label="4. Revue analytique générale (ISA 520)"
              code={PART7_EXACT_COMMANDS.revueAnalytique}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">
                Captures réelles : Lead Balance Résultat &amp; Actif Immobilisé
              </span>
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    title: 'Lead Balance Compte de Résultat N vs N-1',
                    subtitle: 'E-Audit Révision — Partie 7.4',
                    imagePath: '/assets/aistudio/Lead_balance_front_end_47f00ef9.png',
                    caption: 'Regroupement automatique avec écarts N / N-1 et variation %.',
                    commandUsed: PART7_EXACT_COMMANDS.leadBalance,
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
                  title: 'Lead Balance Compte de Résultat N vs N-1',
                  subtitle: 'E-Audit Révision — Partie 7.4',
                  imagePath: '/assets/aistudio/Lead_balance_front_end_47f00ef9.png',
                  caption: 'Regroupement automatique avec écarts N / N-1 et variation %.',
                })
              }
              className="block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
            >
              <img
                src="/assets/aistudio/Lead_balance_front_end_47f00ef9.png"
                alt="Lead Balance Compte de Résultat E-révision"
                referrerPolicy="no-referrer"
                className="max-h-72 w-full object-contain object-top"
              />
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenLightbox({
                  title: 'Lead Balance Actif Immobilisé (Tableau des immobilisations)',
                  subtitle: 'E-Audit Révision — Partie 7.4',
                  imagePath: '/assets/aistudio/Leadbalance_8a8f20ea.png',
                  caption: 'Tableau synthétique N / N-1 par poste d’actif immobilisé avec écarts calculés.',
                })
              }
              className="block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
            >
              <img
                src="/assets/aistudio/Leadbalance_8a8f20ea.png"
                alt="Lead Balance Actif Immobilisé E-révision"
                referrerPolicy="no-referrer"
                className="max-h-72 w-full object-contain object-top"
              />
            </button>
          </div>
        </div>
      ),
    },

    // Slide 5 (7.5)
    {
      id: 'rev-cycles-papier',
      title: '7.5 Cycles AA/BB/CC/DD, Mode Papier de travail & Exercice CC145',
      subtitle: 'Commandes /feuille couverture, 7 options Papier de travail (X-Ref) & CUMP',
      content: (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <BookOpen className="h-4 w-4 text-[#8B0000]" />
              <span>Catalogue des principaux cycles comptables (Réf. AA, BB, CC, DD)</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {REVISION_CYCLES_CATALOG.map((cycle) => {
                const active = cycle.code === activeCycleCode;
                return (
                  <button
                    key={cycle.code}
                    type="button"
                    onClick={() => setActiveCycleCode(cycle.code)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#8B0000] bg-[#8B0000] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cycle.code} — {cycle.cycle}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <span className="text-sm font-bold text-slate-900">
                  {selectedCycle.code} · {selectedCycle.cycle}
                </span>
                <span className="font-mono text-xs font-semibold text-[#8B0000]">
                  {selectedCycle.referenceLevel3}
                </span>
              </div>
              <ul className="mt-3 space-y-1.5">
                {selectedCycle.tests.map((test) => (
                  <li
                    key={test.ref}
                    className="flex items-baseline gap-2.5 text-xs text-slate-700"
                  >
                    <span className="font-mono font-bold text-[#8B0000] tabular-nums">
                      {test.ref}
                    </span>
                    <span>{test.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-950">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                <strong className="font-semibold">Règle de synthèse :</strong> Réalisez toujours la
                note de synthèse du cycle en dernier (ex : <span className="font-mono">AA465</span>{' '}
                pour la trésorerie, <span className="font-mono">BB545</span> pour les ventes).
              </span>
            </div>
          </div>

          <CodeCommandBox
            id="rev-aa200-cmd"
            label="Commande modèle — Test AA200 Caisse (/feuille couverture)"
            code={PART7_EXACT_COMMANDS.testAA200}
            copiedId={copiedId}
            onCopy={handleCopy}
          />

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h4 className="text-xs font-bold text-slate-900">
              Les 7 variables du Mode « Papier de travail » (E-révision)
            </h4>
            <p className="mt-1 text-xs text-slate-600">
              Produit schéma de calcul, renvois documentaires X-Ref (<strong>verticaux</strong> sous le total,{' '}
              <strong>horizontaux</strong> à droite de ligne, <strong>libres</strong> en commentaire), signatures, totalisation, revue manager et légendes.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {PAPIER_TRAVAIL_OPTIONS.map((opt) => (
                <div
                  key={opt}
                  className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] font-semibold text-slate-800"
                >
                  {opt}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <HelpCircle className="h-4 w-4 text-[#8B0000]" />
                <span>Exercice pratique (7.5) — AA200 Demo vs Papier de travail &amp; CC145 CUMP</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCumpSol((v) => !v)}
                className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                {showCumpSol ? 'Masquer le corrigé' : 'Afficher le corrigé'}
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              1) Comparez le résultat d’un test <span className="font-mono">AA200 Caisse</span> lancé en{' '}
              <strong>Demo</strong> puis en <strong>Papier de travail</strong>.{' '}
              2) Lancez <span className="font-mono">Démarrer → E-revision → Programme de contrôle → Stock → CC145 Valorisation en CUMP → Demo</span>.
            </p>
            {showCumpSol && (
              <div className="mt-3 rounded-lg bg-slate-900 p-4 text-slate-100">
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
                  {PART7_EXACT_COMMANDS.testCC145Demo}
                </pre>
                <p className="mt-2 text-[11px] text-emerald-300">
                  En Mode Papier de travail, E-revision ajoute automatiquement les renvois X-Ref, la
                  totalisation, le schéma de calcul et l’encart Signature / Revue manager en haut de
                  la feuille. Sur CC145 CUMP : vérifier quantités, coût moyen pondéré et rapprochement BG.
                </p>
              </div>
            )}
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      <CourseOverviewCard
        chapterId="revision"
        previewImage="/assets/aistudio/Lead_balance_front_end_47f00ef9.png"
        previewAlt="Lead Balance et feuilles de révision comptable E-revision"
        isCompleted={isCompleted}
        onToggleComplete={() => onToggleComplete('revision')}
        onOpenCourse={(idx = 0) => onOpenSlide(idx)}
      />

      <CourseSlideWindow
        isOpen={slideOpen}
        chapterNumber="05"
        chapterTitle="Partie 7 — E-révision : Révision des Comptes & Audit Comptable"
        slides={slides}
        activeSlideIndex={activeSlideIndex}
        onChangeSlide={onChangeSlide}
        onClose={onCloseSlide}
        chapterId="revision"
        isCompleted={isCompleted}
        onMarkCompleted={onMarkCompleted}
        nextChapterLabel="Chapitre 06 : Parties 8 & 9"
        onGoNextChapter={() => onSelectChapter('perfectionnement')}
      />
    </>
  );
}
