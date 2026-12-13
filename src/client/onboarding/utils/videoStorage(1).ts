import { DBSchema, IDBPDatabase, openDB } from 'idb';

export type RecordingCaptureMode = 'studio' | 'display';

export interface RecordedVideoItem {
  id: string;
  section: string;
  linkedName: string;
  recordedAtIso: string;
  dateLabel: string;
  timeLabel: string;
  durationSec: number;
  sizeBytes: number;
  mimeType: string;
  extension: 'webm' | 'mp4';
  captureMode: RecordingCaptureMode;
  fileName: string;
  youtubeTitle: string;
  youtubeDescription: string;
  blob: Blob;
}

export interface RecordedVideoGroup {
  section: string;
  items: RecordedVideoItem[];
}

interface EauditRecorderDB extends DBSchema {
  videos: {
    key: string;
    value: RecordedVideoItem;
    indexes: {
      'by-section': string;
      'by-date': string;
    };
  };
}

const DB_NAME = 'eaudit_youtube_screen_recorder_v1';
const DB_VERSION = 1;
const STORE_NAME = 'videos';

let dbPromise: Promise<IDBPDatabase<EauditRecorderDB>> | null = null;

function getDb(): Promise<IDBPDatabase<EauditRecorderDB>> {
  if (!dbPromise) {
    dbPromise = openDB<EauditRecorderDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('by-section', 'section');
          store.createIndex('by-date', 'recordedAtIso');
        }
      },
    });
  }
  return dbPromise;
}

function sanitizeFilenamePart(raw: string): string {
  return raw
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 72);
}

export function buildVideoMetadata(params: {
  section: string;
  linkedName: string;
  durationSec: number;
  mimeType: string;
  captureMode: RecordingCaptureMode;
  blob: Blob;
  recordedAt?: Date;
}): RecordedVideoItem {
  const now = params.recordedAt ?? new Date();
  const section = params.section.trim() || 'Formation E-audit';
  const linkedName = params.linkedName.trim() || 'Présentation';

  const pad = (n: number) => String(n).padStart(2, '0');
  const dateLabel = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
  const timeLabel = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const dateForFile = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const timeForFile = `${pad(now.getHours())}h${pad(now.getMinutes())}m${pad(now.getSeconds())}s`;

  const isMp4 = params.mimeType.toLowerCase().includes('mp4');
  const extension: 'webm' | 'mp4' = isMp4 ? 'mp4' : 'webm';

  const safeSection = sanitizeFilenamePart(section);
  const safeName = sanitizeFilenamePart(linkedName);
  const fileName = `[${safeSection}] ${safeName} - ${dateForFile} ${timeForFile}.${extension}`;

  const mins = Math.floor(params.durationSec / 60);
  const secs = Math.floor(params.durationSec % 60);
  const durationText = `${pad(mins)}:${pad(secs)}`;

  const youtubeTitle = `${linkedName} — ${section} | E-audit Suite`;
  const youtubeDescription = [
    `Formation vidéo E-audit Suite — ${linkedName}`,
    `Section : ${section}`,
    `Enregistré le : ${dateLabel} à ${timeLabel}`,
    `Durée : ${durationText}`,
    '',
    'Découvrez la suite logicielle E-audit (Audit interne, Contrôle interne, Cartographie des risques, Révision comptable, Préparation CIA).',
  ].join('\n');

  return {
    id: `rec-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    section,
    linkedName,
    recordedAtIso: now.toISOString(),
    dateLabel,
    timeLabel,
    durationSec: Math.max(1, Math.round(params.durationSec)),
    sizeBytes: params.blob.size,
    mimeType: params.mimeType,
    extension,
    captureMode: params.captureMode,
    fileName,
    youtubeTitle,
    youtubeDescription,
    blob: params.blob,
  };
}

export async function saveRecordedVideo(item: RecordedVideoItem): Promise<void> {
  const db = await getDb();
  await db.put(STORE_NAME, item);
}

export async function listRecordedVideos(): Promise<RecordedVideoItem[]> {
  const db = await getDb();
  const all = await db.getAll(STORE_NAME);
  return all.sort((a, b) => b.recordedAtIso.localeCompare(a.recordedAtIso));
}

export async function deleteRecordedVideo(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(STORE_NAME, id);
}

export async function clearAllRecordedVideos(): Promise<void> {
  const db = await getDb();
  await db.clear(STORE_NAME);
}

export function groupVideosBySection(videos: RecordedVideoItem[]): RecordedVideoGroup[] {
  const map = new Map<string, RecordedVideoItem[]>();
  for (const v of videos) {
    const existing = map.get(v.section) ?? [];
    existing.push(v);
    map.set(v.section, existing);
  }
  return Array.from(map.entries()).map(([section, items]) => ({
    section,
    items: items.sort((a, b) => b.recordedAtIso.localeCompare(a.recordedAtIso)),
  }));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

export function triggerVideoDownload(item: RecordedVideoItem): void {
  const url = URL.createObjectURL(item.blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = item.fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
