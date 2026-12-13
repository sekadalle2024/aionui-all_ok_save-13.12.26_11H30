import { FALLBACK_SLIDE_SVGS, CIA_SYMBOL_SHEET_SVG as ciaSymbolSheetSvg } from './externalFallbackData';

export type SvgFamilyFolder =
  | 'SVG-Pyramide'
  | 'SVG-Grille'
  | 'SVG-Timeline'
  | 'SVG-Comparaison'
  | 'SVG-Cycle'
  | 'SVG-Hub'
  | 'SVG-Venn'
  | 'SVG-Flux-Chevrons'
  | 'SVG-Arbre'
  | 'SVG-Cartes'
  | 'SVG-Autre';

export interface SlideSvgTemplateAsset {
  slideOrder: number;
  folder: SvgFamilyFolder;
  fileName: string;
  rawSvg: string;
}

export const SLIDE_SVG_LIBRARY: SlideSvgTemplateAsset[] = [
  { slideOrder: 1, folder: 'SVG-Pyramide', fileName: 'ai_studio_code (18).svg', rawSvg: FALLBACK_SLIDE_SVGS[0] },
  { slideOrder: 2, folder: 'SVG-Comparaison', fileName: '20-comparaison-deux-cercles-5.svg', rawSvg: FALLBACK_SLIDE_SVGS[1] },
  { slideOrder: 3, folder: 'SVG-Hub', fileName: '51-hub-cercles-8.svg', rawSvg: FALLBACK_SLIDE_SVGS[2] },
  { slideOrder: 4, folder: 'SVG-Grille', fileName: 'ai_studio_code (23).svg', rawSvg: FALLBACK_SLIDE_SVGS[3] },
  { slideOrder: 5, folder: 'SVG-Cycle', fileName: 'ai_studio_code (19).svg', rawSvg: FALLBACK_SLIDE_SVGS[4] },
  { slideOrder: 6, folder: 'SVG-Venn', fileName: 'ai_studio_code (17).svg', rawSvg: FALLBACK_SLIDE_SVGS[5] },
  { slideOrder: 7, folder: 'SVG-Flux-Chevrons', fileName: 'ai_studio_code (14).svg', rawSvg: FALLBACK_SLIDE_SVGS[6] },
  { slideOrder: 8, folder: 'SVG-Pyramide', fileName: 'ai_studio_code (20).svg', rawSvg: FALLBACK_SLIDE_SVGS[7] },
  { slideOrder: 9, folder: 'SVG-Flux-Chevrons', fileName: 'ai_studio_code (21).svg', rawSvg: FALLBACK_SLIDE_SVGS[8] },
  { slideOrder: 10, folder: 'SVG-Cycle', fileName: 'ai_studio_code (27).svg', rawSvg: FALLBACK_SLIDE_SVGS[9] },
  { slideOrder: 11, folder: 'SVG-Hub', fileName: '49-comparaison-deux-cercles-14.svg', rawSvg: FALLBACK_SLIDE_SVGS[10] },
  { slideOrder: 12, folder: 'SVG-Timeline', fileName: 'ai_studio_code (24).svg', rawSvg: FALLBACK_SLIDE_SVGS[11] },
  { slideOrder: 13, folder: 'SVG-Comparaison', fileName: '01-comparaison-deux-cercles.svg', rawSvg: FALLBACK_SLIDE_SVGS[12] },
  { slideOrder: 14, folder: 'SVG-Arbre', fileName: 'ai_studio_code (5).svg', rawSvg: FALLBACK_SLIDE_SVGS[13] },
  { slideOrder: 15, folder: 'SVG-Comparaison', fileName: '53-comparaison-deux-cercles-16.svg', rawSvg: FALLBACK_SLIDE_SVGS[14] },
  { slideOrder: 16, folder: 'SVG-Cartes', fileName: 'ai_studio_code (4).svg', rawSvg: FALLBACK_SLIDE_SVGS[15] },
  { slideOrder: 17, folder: 'SVG-Grille', fileName: '15-hub-cercles-3.svg', rawSvg: FALLBACK_SLIDE_SVGS[16] },
  { slideOrder: 18, folder: 'SVG-Grille', fileName: 'ai_studio_code (33).svg', rawSvg: FALLBACK_SLIDE_SVGS[17] },
  { slideOrder: 19, folder: 'SVG-Pyramide', fileName: 'ai_studio_code (22).svg', rawSvg: FALLBACK_SLIDE_SVGS[18] },
  { slideOrder: 20, folder: 'SVG-Venn', fileName: '48-hub-cercles-7.svg', rawSvg: FALLBACK_SLIDE_SVGS[19] },
  { slideOrder: 21, folder: 'SVG-Timeline', fileName: 'ai_studio_code (30).svg', rawSvg: FALLBACK_SLIDE_SVGS[20] },
  { slideOrder: 22, folder: 'SVG-Autre', fileName: 'ai_studio_code (18).svg', rawSvg: FALLBACK_SLIDE_SVGS[21] },
  { slideOrder: 23, folder: 'SVG-Pyramide', fileName: 'ai_studio_code (29).svg', rawSvg: FALLBACK_SLIDE_SVGS[22] },
  { slideOrder: 24, folder: 'SVG-Timeline', fileName: 'ai_studio_code (31).svg', rawSvg: FALLBACK_SLIDE_SVGS[23] },
  { slideOrder: 25, folder: 'SVG-Timeline', fileName: '42-hub-multi-cercles.svg', rawSvg: FALLBACK_SLIDE_SVGS[24] },
];

export function getSlideSvgAsset(slideOrder: number): SlideSvgTemplateAsset {
  return (
    SLIDE_SVG_LIBRARY.find((item) => item.slideOrder === slideOrder) ??
    SLIDE_SVG_LIBRARY[0]
  );
}

/**
 * Removes full-bleed white 800x450 canvas backdrop rects, <text> labels, <filter> dropshadows,
 * and replaces url(#...) gradient fills with a crisp hex fallback so Three.js SVGLoader and
 * Paper.js importSVG extract clean pure geometry.
 */
export function extractCleanSvgGeometry(rawSvg: string, fallbackFill = '#E0485A'): string {
  let out = rawSvg
    .replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<desc>[\s\S]*?<\/desc>/gi, '')
    .replace(/<text\b[^>]*>[\s\S]*?<\/text>/gi, '')
    .replace(/<defs>[\s\S]*?<\/defs>/gi, '')
    .replace(/\sfilter="url\([^)]+\)"/gi, '')
    .replace(/fill="url\([^)]+\)"/gi, `fill="${fallbackFill}"`)
    // Strip the full-bleed white background rect (<rect width="800" height="450" .../>)
    .replace(/<rect\b[^>]*width="800"[^>]*height="450"[^>]*\/?>/gi, '')
    // Strip tiny pill header badges at top-left (y="22" width="108|128")
    .replace(/<rect\b[^>]*y="22"[^>]*height="24"[^>]*\/?>/gi, '');

  if (!/xmlns=/.test(out)) {
    out = out.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return out;
}

const SYMBOL_MAP = new Map<string, string>();
(() => {
  const regex = /<symbol\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/symbol>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(ciaSymbolSheetSvg)) !== null) {
    SYMBOL_MAP.set(match[1], match[2]);
  }
})();

export function getLibrarySymbolIconSvg(symbolId: string, strokeHex = '#E0485A'): string {
  const inner = SYMBOL_MAP.get(symbolId) ?? SYMBOL_MAP.get('cia-gouvernance') ?? '';
  const styled = inner.replace(/currentColor/g, strokeHex);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="${strokeHex}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${styled}</svg>`;
}
