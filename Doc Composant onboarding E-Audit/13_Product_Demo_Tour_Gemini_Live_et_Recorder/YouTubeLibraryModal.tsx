import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  Film,
  FolderOpen,
  Play,
  Search,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { useScreenRecorder } from '../contexts/ScreenRecorderContext';
import {
  formatBytes,
  groupVideosBySection,
  RecordedVideoItem,
  triggerVideoDownload,
} from '../utils/videoStorage';
import { ToolsMenuButton } from './ToolsMenuButton';

function formatDuration(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function VideoPreviewPlayer({ item }: { item: RecordedVideoItem }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!previewOpen) {
      setObjectUrl(null);
      return;
    }
    const url = URL.createObjectURL(item.blob);
    setObjectUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [previewOpen, item.blob]);

  if (!previewOpen) {
    return (
      <button
        type="button"
        onClick={() => setPreviewOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0"
      >
        <Play className="h-3.5 w-3.5" />
        <span>Lire l’aperçu</span>
      </button>
    );
  }

  return (
    <div className="mt-3 w-full overflow-hidden rounded-xl border border-slate-200 bg-black">
      {objectUrl && (
        <video
          src={objectUrl}
          controls
          autoPlay
          playsInline
          className="aspect-video w-full bg-black object-contain"
        />
      )}
    </div>
  );
}

export function YouTubeLibraryModal() {
  const {
    videos,
    libraryOpen,
    setLibraryOpen,
    deleteVideo,
    clearLibrary,
    status,
    elapsedSec,
    currentMeta,
    stopAndSaveRecording,
    startDisplayRecording,
  } = useScreenRecorder();

  const [selectedSection, setSelectedSection] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sections = useMemo(() => {
    const uniq = Array.from(new Set(videos.map((v) => v.section)));
    return uniq;
  }, [videos]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videos.filter((v) => {
      if (selectedSection !== 'ALL' && v.section !== selectedSection) return false;
      if (!q) return true;
      return (
        v.linkedName.toLowerCase().includes(q) ||
        v.section.toLowerCase().includes(q) ||
        v.dateLabel.includes(q) ||
        v.fileName.toLowerCase().includes(q)
      );
    });
  }, [videos, selectedSection, searchQuery]);

  const grouped = useMemo(() => groupVideosBySection(filteredVideos), [filteredVideos]);

  if (!libraryOpen) return null;

  const handleCopyYoutubeMeta = async (item: RecordedVideoItem) => {
    const text = `Titre YouTube :\n${item.youtubeTitle}\n\nDescription :\n${item.youtubeDescription}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const { isFullscreen } = useScreenRecorder();
  return (
    <div
      data-recorder-ignore="true"
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/65 backdrop-blur-xs ${
        isFullscreen ? 'p-0' : 'p-3 sm:p-6'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Vidéothèque Screen Recorder pour YouTube"
      onClick={() => setLibraryOpen(false)}
    >
      <div
        className={`flex flex-col overflow-hidden bg-white text-slate-900 shadow-2xl ${
          isFullscreen
            ? 'h-dvh w-screen max-w-none max-h-none rounded-none border-0'
            : 'max-h-[92vh] w-full max-w-5xl rounded-2xl border border-slate-200'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-[#8B0000]">
              <Film className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                Vidéothèque Screen Recorder — Export YouTube
              </h2>
              <p className="text-xs text-slate-500">
                Vidéos classées par page ou section de formation avec date, heure et nom lié
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(status === 'recording' || status === 'paused') && (
              <button
                type="button"
                onClick={() => void stopAndSaveRecording()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                <span>
                  Sauvegarder en cours ({currentMeta.linkedName} · {formatDuration(elapsedSec)})
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void startDisplayRecording()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0"
            >
              <Video className="h-3.5 w-3.5" />
              <span>Capturer Écran OS</span>
            </button>

            {videos.length > 0 && (
              <button
                type="button"
                onClick={() => void clearLibrary()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-[#8B0000] whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Tout vider</span>
              </button>
            )}

            <ToolsMenuButton variant="default" compact />

            <button
              type="button"
              onClick={() => setLibraryOpen(false)}
              aria-label="Fermer la vidéothèque"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedSection('ALL')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedSection === 'ALL'
                  ? 'bg-[#8B0000] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-[#8B0000]'
              }`}
            >
              Toutes ({videos.length})
            </button>
            {sections.map((sec) => {
              const count = videos.filter((v) => v.section === sec).length;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSelectedSection(sec)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedSection === sec
                      ? 'bg-[#8B0000] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-[#8B0000]'
                  }`}
                >
                  {sec} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrer par nom lié ou date..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#8B0000] focus:outline-none"
            />
          </div>
        </div>

        {/* Video Groups Body */}
        <div className="flex-1 space-y-6 overflow-y-auto bg-[#F8FAFC] p-5 sm:p-6">
          {grouped.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <FolderOpen className="h-10 w-10 text-slate-300" />
              <h3 className="mt-3 text-sm font-bold text-slate-800">
                Aucune vidéo enregistrée pour le moment
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                Le Screen Recorder est activé par défaut : cliquez sur « Sauvegarder » dans la barre
                E-learning ou lancez une capture Écran OS pour classer votre première vidéo prête
                pour YouTube.
              </p>
            </div>
          ) : (
            grouped.map((group) => (
              <section key={group.section} className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="h-4 w-4 text-[#8B0000]" />
                    <h3 className="text-sm font-bold text-slate-900">{group.section}</h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                    {group.items.length} vidéo{group.items.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {group.items.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="inline-block rounded bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-[#8B0000]">
                              {item.section}
                            </span>
                            <h4 className="mt-1.5 truncate text-sm font-bold text-slate-900">
                              {item.linkedName}
                            </h4>
                          </div>
                          <span className="shrink-0 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 uppercase">
                            {item.extension} · {item.captureMode === 'display' ? 'Écran OS' : 'Studio'}
                          </span>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{item.dateLabel}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{item.timeLabel}</span>
                          </span>
                          <span className="font-mono tabular-nums">
                            Durée {formatDuration(item.durationSec)}
                          </span>
                          <span className="font-mono tabular-nums">
                            {formatBytes(item.sizeBytes)}
                          </span>
                        </div>

                        <p className="mt-2 truncate font-mono text-[11px] text-slate-400" title={item.fileName}>
                          {item.fileName}
                        </p>
                      </div>

                      <div className="mt-3 border-t border-slate-100 pt-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => triggerVideoDownload(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B0000] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#700000] whitespace-nowrap shrink-0"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Télécharger YouTube</span>
                          </button>

                          <VideoPreviewPlayer item={item} />

                          <button
                            type="button"
                            onClick={() => void handleCopyYoutubeMeta(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Copié</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Titre YouTube</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => void deleteVideo(item.id)}
                            aria-label={`Supprimer ${item.linkedName}`}
                            className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-[#8B0000]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
