import { BookOpen, ExternalLink, Info, Sparkles } from 'lucide-react';

export function KeyInfoSidebar() {
  return (
    <aside aria-label="Informations clés applicables à tous les cours" className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
          <Info className="h-4 w-4 shrink-0 text-[#8B0000]" />
          <span>Informations clés (tous les cours)</span>
        </div>

        <div className="mt-3.5 space-y-3 divide-y divide-slate-100 text-[11px] leading-relaxed text-slate-600">
          <div className="pt-1">
            <p className="font-semibold text-slate-900">1. Règle des 30 secondes (Démarrer)</p>
            <p className="mt-0.5">
              Logiciel → Phase / Cycle → Étape / Test → Mode (&gt; 900 modes prêts). Aucune
              mémorisation nécessaire.
            </p>
          </div>

          <div className="pt-2.5">
            <p className="font-semibold text-slate-900">2. Règle Mode Document vs Database</p>
            <p className="mt-0.5">
              <strong className="font-medium text-slate-800">Document :</strong> max 2 fichiers,
              &lt; 100 lignes Excel, &lt; 3 à 5 pages Word/PDF.{' '}
              <strong className="font-medium text-slate-800">Database :</strong> manuels complets et
              balances volumineuses.
            </p>
          </div>

          <div className="pt-2.5">
            <p className="font-semibold text-slate-900">3. Règle de syntaxe clé</p>
            <p className="mt-0.5">
              Gardez toujours un espace (<code className="font-mono text-[#8B0000]">CTR 3</code>, non{' '}
              <code className="font-mono">CTR3</code>), précisez{' '}
              <code className="font-mono">[Etape précédente]</code> et remplacez{' '}
              <code className="font-mono">ohada</code>/<code className="font-mono">workspace_02</code>.
            </p>
          </div>

          <div className="pt-2.5">
            <p className="font-semibold text-slate-900">4. Cohérence Feuille de couverture</p>
            <p className="mt-0.5">
              Écart = 0 → Assertion vide, pointages « + » et Conclusion « Satisfaisant ». Word pour
              éditer, PDF figé daté pour archiver.
            </p>
          </div>

          <div className="pt-2.5">
            <p className="flex items-center gap-1 font-semibold text-slate-900">
              <Sparkles className="h-3 w-3 text-[#8B0000]" />
              <span>Support &amp; Guide officiel</span>
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-slate-500">
              WhatsApp +225 05 44 13 07 98 · ohada.save@gmail.com
            </p>
            <a
              href="/assets/aistudio/Guide_menu_demarrer_V1_935e024d.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-flex items-center gap-1 font-semibold text-[#8B0000] hover:underline"
            >
              <BookOpen className="h-3 w-3" />
              <span>Guide PDF Menu Démarrer</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
