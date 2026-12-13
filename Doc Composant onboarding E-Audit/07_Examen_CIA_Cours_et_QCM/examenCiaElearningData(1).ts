import rawCiaAudioSectionA from '../../Ressources logiciel/Examen CIA/script_audio_cia_section_A_modele_trois_lignes.json';
import type { SlideAudioTrack } from '../hooks/useSlideAudioPlayer';

export interface CiaAudioSectionAScriptEntry {
  id: string;
  code: string;
  title: string;
  subItemCode: string;
  subItemTitle: string;
  rubrique: string;
  speechText: string;
  audioUrl: string;
  targetDurationSec: number;
  hasStudioWav: boolean;
}

const STUDIO_GENERATED_CIA_AUDIO_CODES = new Set([
  'A1.1',
  'A1.2',
  'A1.3',
  'A1.4',
  'A1.5',
]);

function buildSectionAElearningEntries(): CiaAudioSectionAScriptEntry[] {
  const raw = rawCiaAudioSectionA as Record<string, unknown>;
  const subItems = Array.isArray(raw['Sub-items'])
    ? (raw['Sub-items'] as Array<Record<string, unknown>>)
    : [];

  const result: CiaAudioSectionAScriptEntry[] = [];

  for (const sub of subItems) {
    const subKey = Object.keys(sub).find((k) => /^Sub-item\b/i.test(k));
    const subItemCode = subKey ? subKey.replace(/^Sub-item\s+/i, '').trim() : '';
    const subItemTitle = subKey ? String(sub[subKey] ?? '').trim() : '';
    const items = Array.isArray(sub.Items)
      ? (sub.Items as Array<Record<string, unknown>>)
      : [];

    for (const item of items) {
      const itemKey = Object.keys(item).find((k) => /^Item\b/i.test(k));
      if (!itemKey) continue;
      const code = itemKey.replace(/^Item\s+/i, '').trim();
      const title = String(item[itemKey] ?? '').trim();
      const rubrique = String(item.Rubrique ?? '').trim();
      const speechText = String(item.Contenu ?? '').trim();
      if (!code || !speechText) continue;

      const words = speechText.split(/\s+/).filter(Boolean).length;
      result.push({
        id: code,
        code,
        title,
        subItemCode,
        subItemTitle,
        rubrique,
        speechText,
        audioUrl: encodeURI(`/audio/examen-cia/section-a/${code}.wav`),
        targetDurationSec: Math.max(15, Math.round(words / 2.4)),
        hasStudioWav: STUDIO_GENERATED_CIA_AUDIO_CODES.has(code),
      });
    }
  }

  return result;
}

export const CIA_SECTION_A_ELEARNING_ENTRIES: CiaAudioSectionAScriptEntry[] =
  buildSectionAElearningEntries();

export const CIA_SECTION_A_ELEARNING_MAP: Record<string, CiaAudioSectionAScriptEntry> =
  Object.fromEntries(CIA_SECTION_A_ELEARNING_ENTRIES.map((e) => [e.id, e]));

export interface CiaResolvedSlideTrack extends SlideAudioTrack {
  code: string;
  subItemCode?: string;
  subItemTitle?: string;
  hasStudioWav: boolean;
}

export function getCiaEntryElearningTrack(
  entry: {
    id: string;
    code: string;
    title: string;
    content: string;
    kind: 'cours' | 'qcm';
  },
  group?: { code: string; shortTitle: string }
): CiaResolvedSlideTrack {
  const mapped = CIA_SECTION_A_ELEARNING_MAP[entry.id] ?? CIA_SECTION_A_ELEARNING_MAP[entry.code];
  if (mapped) {
    return {
      id: mapped.id,
      code: mapped.code,
      title: `${mapped.code} — ${mapped.title}`,
      audioUrl: mapped.audioUrl,
      speechText: mapped.speechText,
      targetDurationSec: mapped.targetDurationSec,
      subItemCode: mapped.subItemCode,
      subItemTitle: mapped.subItemTitle,
      hasStudioWav: mapped.hasStudioWav,
    };
  }

  const fallbackSpeech =
    entry.kind === 'qcm'
      ? `${entry.code}. ${entry.title}.`
      : `${entry.code}. ${entry.title}. ${entry.content}`;
  const words = fallbackSpeech.split(/\s+/).filter(Boolean).length;

  return {
    id: entry.id,
    code: entry.code,
    title: `${entry.code} — ${entry.title}`,
    audioUrl: encodeURI(`/audio/examen-cia/section-a/${entry.code}.wav`),
    speechText: fallbackSpeech,
    targetDurationSec: Math.max(12, Math.round(words / 2.4)),
    subItemCode: group?.code,
    subItemTitle: group?.shortTitle,
    hasStudioWav: false,
  };
}
