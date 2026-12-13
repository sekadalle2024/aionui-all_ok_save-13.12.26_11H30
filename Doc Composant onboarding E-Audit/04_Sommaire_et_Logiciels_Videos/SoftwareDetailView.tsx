import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  ExternalLink,
  Layers,
  Maximize2,
  Play,
  ShieldCheck,
  Terminal,
  Video,
} from 'lucide-react';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import {
  ELEARNING_LOGICIELS_DATA,
  getElearningAudioUrl,
  getSoftwareElearning,
} from '../data/elearningData';
import { SoftwareId, SUITE_SOFTWARES } from '../data/suiteData';
import { SlideAudioTrack, useSlideAudioPlayer } from '../hooks/useSlideAudioPlayer';
import { CourseSlideItem, CourseSlideWindow } from './CourseSlideWindow';
import { ElearningAudioBar } from './ElearningAudioBar';
import { PageNavigationTabs } from './PageNavigationTabs';
import type { LightboxAsset } from './ScreenshotViewerModal';
import { ToolsMenuButton } from './ToolsMenuButton';

interface SoftwareDetailViewProps {
  softwareId: SoftwareId;
  onSelectSoftware: (id: SoftwareId) => void;
  onBackToSommaire: () => void;
  onOpenLightbox: (asset: LightboxAsset) => void;
  onOpenAtelier: () => void;
}

export function SoftwareDetailView({
  softwareId,
  onSelectSoftware,
  onBackToSommaire,
  onOpenLightbox,
  onOpenAtelier,
}: SoftwareDetailViewProps) {
  const swIndex = SUITE_SOFTWARES.findIndex((s) => s.id === softwareId);
  const sw = SUITE_SOFTWARES[swIndex >= 0 ? swIndex : 0];
  const nextSw =
    swIndex >= 0 && swIndex < SUITE_SOFTWARES.length - 1 ? SUITE_SOFTWARES[swIndex + 1] : null;

  const { updateRecordingContext, switchSettings } = useScreenRecorder();

  const [presentationOpen, setPresentationOpen] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [elearningEnabled, setElearningEnabled] = useState(
    () => switchSettings.elearning.defaultEnabled
  );
  const [autoAdvance, setAutoAdvance] = useState(
    () => switchSettings.autoSlide.defaultEnabled
  );
  const [showTranscript, setShowTranscript] = useState(false);

  const swElearning = getSoftwareElearning(sw.id);
  const swTrack: SlideAudioTrack | null = useMemo(() => {
    if (!swElearning) return null;
    return {
      id: swElearning.id,
      title: swElearning.page_titre,
      audioUrl: getElearningAudioUrl(ELEARNING_LOGICIELS_DATA, swElearning),
      speechText: swElearning.script_audio,
      targetDurationSec: swElearning.duree_cible_secondes,
    };
  }, [swElearning]);

  const handleSoftwareAudioEnded = useCallback(() => {
    if (!presentationOpen && nextSw) {
      onSelectSoftware(nextSw.id);
    }
  }, [presentationOpen, nextSw, onSelectSoftware]);

  const swPlayer = useSlideAudioPlayer({
    track: swTrack,
    enabled: elearningEnabled,
    autoAdvance,
    onEnded: handleSoftwareAudioEnded,
  });

  useEffect(() => {
    setElearningEnabled(switchSettings.elearning.defaultEnabled);
    setAutoAdvance(switchSettings.autoSlide.defaultEnabled);
  }, [
    softwareId,
    switchSettings.elearning.defaultEnabled,
    switchSettings.autoSlide.defaultEnabled,
  ]);

  useEffect(() => {
    setPresentationOpen(false);
    setActiveSlideIndex(0);
    setActiveVideoIndex(0);
    updateRecordingContext('Logiciels', sw.name);
  }, [softwareId, sw.name, updateRecordingContext]);

  const safeVideoIndex =
    sw.videos.length > 0 ? Math.min(activeVideoIndex, sw.videos.length - 1) : 0;
  const activeVideo = sw.videos[safeVideoIndex] ?? null;

  const slides: CourseSlideItem[] = [
    {
      id: `${sw.id}-media`,
      title:
        sw.videos.length > 0
          ? 'Vidéos de démonstration & aperçu du logiciel'
          : 'Aperçu du logiciel & repères clés',
      subtitle:
        sw.videos.length > 0
          ? `${sw.videos.length} vidéo${sw.videos.length > 1 ? 's' : ''} YouTube et exemple de livrable produit`
          : `Exemple de livrable réel généré par ${sw.shortName}`,
      content: (
        <div className="space-y-5">
          {swElearning && (
            <div className="space-y-2">
              <ElearningAudioBar
                variant="surface"
                compact
                audioOnly
                elearningEnabled={elearningEnabled}
                onToggleElearning={() => setElearningEnabled((prev) => !prev)}
                autoAdvance={autoAdvance}
                onToggleAutoAdvance={() => setAutoAdvance((prev) => !prev)}
                player={swPlayer}
                trackTitle={sw.name}
                showTranscript={showTranscript}
                onToggleTranscript={() => setShowTranscript((prev) => !prev)}
              />
              {elearningEnabled && showTranscript && (
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-700">
                  <span className="font-semibold text-[#8B0000]">
                    Script présentation ({sw.shortName}) :
                  </span>{' '}
                  {swElearning.script_audio}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-[#8B0000]">{sw.keyMetric}</span>
              <span aria-hidden="true">·</span>
              <span>{sw.normes}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-slate-800">{sw.menuDemarrerLabel}</span>
            </div>
            {activeVideo && (
              <a
                href={activeVideo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#8B0000] transition-colors hover:bg-rose-50 whitespace-nowrap shrink-0"
              >
                <span>Ouvrir sur YouTube</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {activeVideo ? (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
              {sw.videos.length > 1 && (
                <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1.5">
                  {sw.videos.map((vid, idx) => {
                    const isActive = idx === safeVideoIndex;
                    return (
                      <button
                        key={vid.id}
                        type="button"
                        onClick={() => setActiveVideoIndex(idx)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-white text-[#8B0000] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Play className="h-3 w-3" />
                        <span>Vidéo {idx + 1}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
                    <iframe
                      key={activeVideo.youtubeId}
                      src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?rel=0`}
                      title={activeVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="h-full w-full"
                    />
                  </div>
                  <p className="text-xs font-medium text-slate-700">{activeVideo.title}</p>
                </div>

                <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      Exemple de livrable produit
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLightbox({
                          title: `${sw.name} — Exemple de livrable`,
                          subtitle: sw.normes,
                          imagePath: sw.sampleImage,
                          caption: sw.objet,
                          commandUsed: sw.commandPrefix,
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
                        title: `${sw.name} — Exemple de livrable`,
                        subtitle: sw.normes,
                        imagePath: sw.sampleImage,
                        caption: sw.objet,
                        commandUsed: sw.commandPrefix,
                      })
                    }
                    className="block w-full overflow-hidden rounded-lg border border-slate-200 bg-white"
                  >
                    <img
                      src={sw.sampleImage}
                      alt={`Capture livrable ${sw.name}`}
                      referrerPolicy="no-referrer"
                      className="max-h-80 w-full object-contain object-top"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPresentationOpen(false);
                      onOpenAtelier();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8B0000] whitespace-nowrap"
                  >
                    <Terminal className="h-3.5 w-3.5" />
                    <span>Tester dans l’Atelier Pratique</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
              <div className="space-y-3">
                <p className="text-sm font-bold text-slate-900">
                  Aperçu réel du module {sw.shortName}
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  Aucune vidéo YouTube n’est encore associée à ce module dans le manuel. Consultez
                  ci-dessous une capture réelle de livrable généré ou testez les commandes dans
                  l’Atelier Pratique.
                </p>
                <div className="rounded-lg border border-slate-200 bg-slate-900 p-3.5 text-slate-100">
                  <p className="text-[11px] text-slate-400">Commande de base associée</p>
                  <p className="mt-1 font-mono text-xs">{sw.commandPrefix}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPresentationOpen(false);
                    onOpenAtelier();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Tester dans l’Atelier Pratique</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    title: `${sw.name} — Exemple de livrable`,
                    subtitle: sw.normes,
                    imagePath: sw.sampleImage,
                    caption: sw.objet,
                    commandUsed: sw.commandPrefix,
                  })
                }
                className="group relative block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-left"
              >
                <img
                  src={sw.sampleImage}
                  alt={`Capture livrable ${sw.name}`}
                  referrerPolicy="no-referrer"
                  className="max-h-96 w-full object-contain object-top transition-transform duration-200 group-hover:scale-[1.01]"
                />
                <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-md bg-slate-900/85 px-2.5 py-1 text-[11px] font-medium text-white">
                  <Maximize2 className="h-3 w-3" />
                  <span>Agrandir</span>
                </span>
              </button>
            </div>
          )}
        </div>
      ),
    },
    {
      id: `${sw.id}-fonctionnalites`,
      title: 'B. Fonctionnalités',
      subtitle: `Capacités détaillées de ${sw.name}`,
      content: (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Fonctionnalités intégrées ({sw.fonctionnalites.length})
            </h3>
            <ul className="mt-4 space-y-3">
              {sw.fonctionnalites.map((feat, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                >
                  <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <p className="text-xs font-medium text-slate-500">Accès Menu Démarrer</p>
              <p className="mt-1 font-mono text-xs font-semibold text-slate-900">
                {sw.menuDemarrerLabel}
              </p>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-medium text-slate-500">Commande associée</p>
              <p className="mt-1 font-mono text-xs font-semibold text-[#8B0000]">
                {sw.commandPrefix}
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: `${sw.id}-benefices`,
      title: 'C. Bénéfices / résultats',
      subtitle: `Impacts opérationnels et gains de ${sw.name}`,
      content: (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#8B0000]" />
            <div>
              <p className="text-xs font-semibold text-slate-900">Gain opérationnel clé</p>
              <p className="mt-1 text-sm text-slate-700">{sw.timeGain}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">
              Résultats attendus pour les équipes
            </h3>
            <ul className="mt-4 space-y-3">
              {sw.benefices.map((ben, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                >
                  <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-[#8B0000]" />
                  <span>{ben}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      {/* Airy General Software Landing Card Only (Details open progressively in CourseSlideWindow) */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <button
            type="button"
            onClick={onBackToSommaire}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-[#8B0000] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Retour au Sommaire</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <PageNavigationTabs
              variant="default"
              compact
              alignMenu="right"
              tabs={[
                {
                  id: `software:${softwareId}`,
                  label: sw.shortName,
                  icon: <Layers className="h-3 w-3" />,
                  active: true,
                },
              ]}
            />
            {swElearning && (
              <ToolsMenuButton
                variant="default"
                compact
                showFullscreenButton={false}
                elearning={{
                  enabled: elearningEnabled,
                  onToggle: () => setElearningEnabled((prev) => !prev),
                  autoAdvance,
                  onToggleAutoAdvance: () => setAutoAdvance((prev) => !prev),
                  showTranscript,
                  onToggleTranscript: () => setShowTranscript((prev) => !prev),
                }}
              />
            )}
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              Logiciel {swIndex + 1} / {SUITE_SOFTWARES.length}
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 items-center gap-7 md:grid-cols-12">
          <div className="space-y-4 md:col-span-7">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">{sw.name}</h1>
              {sw.editionNote && (
                <p className="mt-1 text-xs italic text-slate-500">{sw.editionNote}</p>
              )}
              <p className="mt-1.5 text-sm font-medium text-[#8B0000]">{sw.tagline}</p>
            </div>

            <div className="space-y-1.5 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold text-slate-500">Présentation générale</p>
              <p className="text-sm leading-relaxed text-slate-700">{sw.objet}</p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveSlideIndex(0);
                  setPresentationOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#8B0000] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0"
              >
                {sw.videos.length > 0 ? (
                  <Video className="h-4 w-4" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                <span>
                  {sw.videos.length > 0
                    ? `Voir les vidéos & détails (${sw.videos.length})`
                    : 'Ouvrir la présentation complète'}
                </span>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 md:col-span-5">
            <img
              src={sw.sampleImage}
              alt={`Aperçu du module ${sw.name}`}
              referrerPolicy="no-referrer"
              className="h-56 w-full object-cover object-top"
            />
          </div>
        </div>

        {swElearning && (
          <div className="mt-6 space-y-2 border-t border-slate-100 pt-5">
            <ElearningAudioBar
              variant="surface"
              audioOnly
              elearningEnabled={elearningEnabled}
              onToggleElearning={() => setElearningEnabled((prev) => !prev)}
              autoAdvance={autoAdvance}
              onToggleAutoAdvance={() => setAutoAdvance((prev) => !prev)}
              player={swPlayer}
              trackTitle={sw.name}
              showTranscript={showTranscript}
              onToggleTranscript={() => setShowTranscript((prev) => !prev)}
            />
            {elearningEnabled && showTranscript && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700">
                <span className="font-semibold text-[#8B0000]">
                  Script présentation ({sw.shortName}) :
                </span>{' '}
                {swElearning.script_audio}
              </div>
            )}
          </div>
        )}
      </section>

      <CourseSlideWindow
        isOpen={presentationOpen}
        chapterNumber={`0${swIndex + 1}`}
        chapterTitle={sw.name}
        slides={slides}
        activeSlideIndex={activeSlideIndex}
        onChangeSlide={setActiveSlideIndex}
        onClose={() => setPresentationOpen(false)}
        chapterId="sommaire"
        isCompleted={false}
        onMarkCompleted={() => {}}
        toolsElearning={
          swElearning
            ? {
                enabled: elearningEnabled,
                onToggle: () => setElearningEnabled((prev) => !prev),
                autoAdvance,
                onToggleAutoAdvance: () => setAutoAdvance((prev) => !prev),
                showTranscript,
                onToggleTranscript: () => setShowTranscript((prev) => !prev),
              }
            : undefined
        }
        nextChapterLabel={nextSw ? `Logiciel suivant : ${nextSw.shortName}` : 'Retour au Sommaire'}
        onGoNextChapter={() => {
          setPresentationOpen(false);
          if (nextSw) {
            onSelectSoftware(nextSw.id);
          } else {
            onBackToSommaire();
          }
        }}
      />
    </>
  );
}
