import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  HelpCircle,
  Lightbulb,
  Maximize2,
  Play,
  Terminal,
} from 'lucide-react';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import {
  ELEARNING_HERO_STEPS_DATA,
  getElearningAudioUrl,
  getMissionStepElearningByPartRef,
} from '../data/elearningData';
import { MISSION_DETAILED_PARTS_4_TO_6 } from '../data/manualContentData';
import { ChapterId } from '../data/suiteData';
import { SlideAudioTrack, useSlideAudioPlayer } from '../hooks/useSlideAudioPlayer';
import { CourseOverviewCard } from './CourseOverviewCard';
import { CourseSlideItem, CourseSlideWindow } from './CourseSlideWindow';
import { ElearningAudioBar } from './ElearningAudioBar';
import type { LightboxAsset } from './ScreenshotViewerModal';

interface ParcoursViewProps {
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

const NATURES_OF_TEST = [
  { name: 'Validation', rule: 'Vérifier l’exactitude mathématique (A + B = C).' },
  { name: 'Mouvement', rule: 'Suivre une variation de solde (D) = (A) + (B) - (C).' },
  { name: 'Rapprochement', rule: 'Comparer deux sources indépendantes (Solde BG vs PV).' },
  { name: 'Séparation', rule: 'Vérifier le rattachement au bon exercice comptable (Cut-off).' },
  { name: 'Estimation', rule: 'Recalculer une provision ou un amortissement (A × Taux).' },
];

export function ParcoursView({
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
}: ParcoursViewProps) {
  const { updateRecordingContext, switchSettings } = useScreenRecorder();

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [elearningEnabled, setElearningEnabled] = useState(
    () => switchSettings.elearning.defaultEnabled
  );
  const [autoAdvance, setAutoAdvance] = useState(
    () => switchSettings.autoSlide.defaultEnabled
  );
  const [showTranscript, setShowTranscript] = useState(false);

  const safeSlideIdx = Math.min(
    Math.max(activeSlideIndex, 0),
    Math.max(MISSION_DETAILED_PARTS_4_TO_6.length - 1, 0)
  );
  const currentMissionStep = MISSION_DETAILED_PARTS_4_TO_6[safeSlideIdx];
  const currentStepAudio = currentMissionStep
    ? getMissionStepElearningByPartRef(currentMissionStep.partRef, currentMissionStep.title)
    : undefined;

  const stepTrack: SlideAudioTrack | null = useMemo(() => {
    if (!currentStepAudio || !currentMissionStep) return null;
    return {
      id: `${currentMissionStep.id}-${currentStepAudio.id}`,
      title: currentMissionStep.title,
      audioUrl: getElearningAudioUrl(ELEARNING_HERO_STEPS_DATA, currentStepAudio),
      speechText: currentStepAudio.script_audio,
      targetDurationSec: currentStepAudio.duree_cible_secondes,
    };
  }, [currentStepAudio, currentMissionStep]);

  const handleStepAudioEnded = useCallback(() => {
    if (safeSlideIdx < MISSION_DETAILED_PARTS_4_TO_6.length - 1) {
      onChangeSlide(safeSlideIdx + 1);
    }
  }, [safeSlideIdx, onChangeSlide]);

  const stepPlayer = useSlideAudioPlayer({
    track: stepTrack,
    enabled: slideOpen && elearningEnabled,
    autoAdvance,
    onEnded: handleStepAudioEnded,
  });

  useEffect(() => {
    if (slideOpen) {
      setElearningEnabled(switchSettings.elearning.defaultEnabled);
      setAutoAdvance(switchSettings.autoSlide.defaultEnabled);
    }
  }, [
    slideOpen,
    switchSettings.elearning.defaultEnabled,
    switchSettings.autoSlide.defaultEnabled,
  ]);

  useEffect(() => {
    if (slideOpen && currentMissionStep) {
      updateRecordingContext(
        'Parcours de mission',
        `${currentMissionStep.partRef} — ${currentMissionStep.title}`
      );
    }
  }, [slideOpen, currentMissionStep, updateRecordingContext]);

  const handleCopy = async (id: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const toggleSolution = (id: string) => {
    setRevealedSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const slides: CourseSlideItem[] = MISSION_DETAILED_PARTS_4_TO_6.map((step) => ({
    id: step.id,
    title: `${step.partRef} — ${step.title}`,
    subtitle: `${step.phase} · ${step.norme}`,
    content: (
      <div className="space-y-5">
        {currentStepAudio && (
          <div className="space-y-2">
            <ElearningAudioBar
              variant="surface"
              compact
              audioOnly
              elearningEnabled={elearningEnabled}
              onToggleElearning={() => setElearningEnabled((prev) => !prev)}
              autoAdvance={autoAdvance}
              onToggleAutoAdvance={() => setAutoAdvance((prev) => !prev)}
              player={stepPlayer}
              trackTitle={step.title}
              showTranscript={showTranscript}
              onToggleTranscript={() => setShowTranscript((prev) => !prev)}
            />
            {elearningEnabled && showTranscript && (
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-700">
                <span className="font-semibold text-[#8B0000]">
                  Script audio ({step.partRef}) :
                </span>{' '}
                {currentStepAudio.script_audio}
              </div>
            )}
          </div>
        )}

        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono font-semibold text-[#8B0000] tabular-nums">
              {step.partRef}
            </span>
            <span aria-hidden="true">·</span>
            <span>{step.phase}</span>
            <span aria-hidden="true">·</span>
            <span>{step.norme}</span>
          </div>

          <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
          <p className="text-sm leading-relaxed text-slate-700">{step.objectif}</p>

          <div className="border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <Play className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>Accès via le bouton Démarrer</span>
            </div>
            <p className="mt-1 font-mono text-xs text-slate-600">{step.cheminDemarrer}</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <Briefcase className="h-4 w-4 text-[#8B0000]" />
            <span>Situation de terrain</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{step.situationTerrain}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-900 p-5 text-slate-100">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Terminal className="h-3.5 w-3.5 text-rose-400" />
              <span>Commande Mode Normal</span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(`${step.id}-norm`, step.commandeNormale)}
              className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {copiedId === `${step.id}-norm` ? (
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
            {step.commandeNormale}
          </pre>
        </div>

        {step.commandeAvancee && (
          <div className="rounded-xl border border-slate-200 bg-slate-950 p-5 text-slate-100">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                <Terminal className="h-3.5 w-3.5 text-rose-400" />
                <span>Commande Mode Avancé / Complète</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(`${step.id}-adv`, step.commandeAvancee ?? '')}
                className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                {copiedId === `${step.id}-adv` ? (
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
              {step.commandeAvancee}
            </pre>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <BookOpen className="h-4 w-4 text-[#8B0000]" />
            <span>Explications clés du manuel</span>
          </div>
          <ul className="mt-2.5 space-y-2">
            {step.explications.map((exp, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B0000]" />
                <span>{exp}</span>
              </li>
            ))}
          </ul>
        </div>

        {step.id === 'p5-3-natures-test' && (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h4 className="text-xs font-bold text-slate-900">
              Rappel des 5 Natures de test automatisées (Partie 5.3)
            </h4>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#8B0000] text-white">
                    <th className="px-3 py-2 font-semibold">Nature</th>
                    <th className="px-3 py-2 font-semibold">Calcul automatique produit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {NATURES_OF_TEST.map((item) => (
                    <tr key={item.name}>
                      <td className="px-3 py-2 font-mono font-semibold text-[#8B0000] whitespace-nowrap">
                        {item.name}
                      </td>
                      <td className="px-3 py-2 text-slate-700">{item.rule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/50 p-4 text-xs text-slate-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8B0000]" />
            <p className="leading-relaxed">
              <strong className="font-semibold text-[#8B0000]">Erreur à éviter :</strong>{' '}
              {step.erreurAEviter}
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-950">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p className="leading-relaxed">
              <strong className="font-semibold">Astuce de l’expert :</strong> {step.astuceExpert}
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs text-emerald-950">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <p className="leading-relaxed">
              <strong className="font-semibold">Ce qu’il faut retenir :</strong>{' '}
              {step.ceQuIlFautRetenir}
            </p>
          </div>
        </div>

        {step.exercice && (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <HelpCircle className="h-4 w-4 text-[#8B0000]" />
                <span>Exercice pratique ({step.partRef})</span>
              </div>
              <button
                type="button"
                onClick={() => toggleSolution(step.id)}
                className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                {revealedSolutions[step.id] ? 'Masquer le corrigé' : 'Afficher le corrigé'}
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">{step.exercice.enonce}</p>
            {revealedSolutions[step.id] && (
              <div className="mt-3 rounded-lg bg-slate-900 p-4 text-slate-100">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-emerald-400">
                    Corrigé type
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(`${step.id}-sol`, step.exercice?.solution ?? '')}
                    className="inline-flex items-center gap-1 rounded border border-slate-700 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    {copiedId === `${step.id}-sol` ? (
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
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
                  {step.exercice.solution}
                </pre>
              </div>
            )}
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-900">
              Capture réelle dans E-audit
            </span>
            <button
              type="button"
              onClick={() =>
                onOpenLightbox({
                  title: `${step.partRef} — ${step.title}`,
                  subtitle: `${step.phase} · ${step.norme}`,
                  imagePath: step.screenshot,
                  caption: step.objectif,
                  commandUsed: step.commandeNormale,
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
                title: `${step.partRef} — ${step.title}`,
                subtitle: `${step.phase} · ${step.norme}`,
                imagePath: step.screenshot,
                caption: step.objectif,
                commandUsed: step.commandeNormale,
              })
            }
            className="mt-3 block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
          >
            <img
              src={step.screenshot}
              alt={step.title}
              referrerPolicy="no-referrer"
              className="max-h-96 w-full object-contain object-top"
            />
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>Exportable Word &amp; PDF</span>
            <button
              type="button"
              onClick={() => {
                onCloseSlide();
                onSelectChapter('atelier');
              }}
              className="font-semibold text-[#8B0000] hover:underline whitespace-nowrap shrink-0"
            >
              Tester dans l’Atelier →
            </button>
          </div>
        </div>
      </div>
    ),
  }));

  return (
    <>
      <CourseOverviewCard
        chapterId="parcours"
        previewImage="/assets/aistudio/BRANF_b8ae42a6.png"
        previewAlt="Cartographie et parcours complet d'une mission E-audit Pro"
        isCompleted={isCompleted}
        onToggleComplete={() => onToggleComplete('parcours')}
        onOpenCourse={(idx = 0) => onOpenSlide(idx)}
      />

      <CourseSlideWindow
        isOpen={slideOpen}
        chapterNumber="04"
        chapterTitle="Mission E-audit Pro (Parties 4, 5 & 6)"
        slides={slides}
        activeSlideIndex={activeSlideIndex}
        onChangeSlide={onChangeSlide}
        onClose={onCloseSlide}
        chapterId="parcours"
        isCompleted={isCompleted}
        onMarkCompleted={onMarkCompleted}
        toolsElearning={{
          enabled: elearningEnabled,
          onToggle: () => setElearningEnabled((prev) => !prev),
          autoAdvance,
          onToggleAutoAdvance: () => setAutoAdvance((prev) => !prev),
          showTranscript,
          onToggleTranscript: () => setShowTranscript((prev) => !prev),
        }}
        nextChapterLabel="Chapitre 05 : E-Révision (Partie 7)"
        onGoNextChapter={() => onSelectChapter('revision')}
      />
    </>
  );
}
