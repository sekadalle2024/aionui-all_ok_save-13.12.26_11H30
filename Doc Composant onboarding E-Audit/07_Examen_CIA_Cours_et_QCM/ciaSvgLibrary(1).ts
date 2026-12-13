import svg01 from '../../Doc Modelisation svg/SVG-Pyramide/ai_studio_code (18).svg?raw';
import svg02 from '../../Doc Modelisation svg/SVG-Comparaison/20-comparaison-deux-cercles-5.svg?raw';
import svg03 from '../../Doc Modelisation svg/SVG-Hub/51-hub-cercles-8.svg?raw';
import svg04 from '../../Doc Modelisation svg/SVG-Grille/ai_studio_code (23).svg?raw';
import svg05 from '../../Doc Modelisation svg/SVG-Cycle/ai_studio_code (19).svg?raw';
import svg06 from '../../Doc Modelisation svg/SVG-Venn/ai_studio_code (17).svg?raw';
import svg07 from '../../Doc Modelisation svg/SVG-Flux-Chevrons/ai_studio_code (14).svg?raw';
import svg08 from '../../Doc Modelisation svg/SVG-Pyramide/ai_studio_code (20).svg?raw';
import svg09 from '../../Doc Modelisation svg/SVG-Flux-Chevrons/ai_studio_code (21).svg?raw';
import svg10 from '../../Doc Modelisation svg/SVG-Cycle/ai_studio_code (27).svg?raw';
import svg11 from '../../Doc Modelisation svg/SVG-Hub/49-comparaison-deux-cercles-14.svg?raw';
import svg12 from '../../Doc Modelisation svg/SVG-Timeline/ai_studio_code (24).svg?raw';
import svg13 from '../../Doc Modelisation svg/SVG-Comparaison/01-comparaison-deux-cercles.svg?raw';
import svg14 from '../../Doc Modelisation svg/SVG-Arbre/ai_studio_code (5).svg?raw';
import svg15 from '../../Doc Modelisation svg/SVG-Comparaison/53-comparaison-deux-cercles-16.svg?raw';
import svg16 from '../../Doc Modelisation svg/SVG-Cartes/ai_studio_code (4).svg?raw';
import svg17 from '../../Doc Modelisation svg/SVG-Grille/15-hub-cercles-3.svg?raw';
import svg18 from '../../Doc Modelisation svg/SVG-Grille/ai_studio_code (33).svg?raw';
import svg19 from '../../Doc Modelisation svg/SVG-Pyramide/ai_studio_code (22).svg?raw';
import svg20 from '../../Doc Modelisation svg/SVG-Venn/48-hub-cercles-7.svg?raw';
import svg21 from '../../Doc Modelisation svg/SVG-Timeline/ai_studio_code (30).svg?raw';
import svg22 from '../../Doc Modelisation svg/SVG-Autre/ai_studio_code (18).svg?raw';
import svg23 from '../../Doc Modelisation svg/SVG-Pyramide/ai_studio_code (29).svg?raw';
import svg24 from '../../Doc Modelisation svg/SVG-Timeline/ai_studio_code (31).svg?raw';
import svg25 from '../../Doc Modelisation svg/SVG-Timeline/42-hub-multi-cercles.svg?raw';
import ciaSymbolSheetSvg from '../../Doc Modelisation svg/SVG-Autre/ai_studio_code.svg?raw';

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
  { slideOrder: 1, folder: 'SVG-Pyramide', fileName: 'ai_studio_code (18).svg', rawSvg: svg01 },
  { slideOrder: 2, folder: 'SVG-Comparaison', fileName: '20-comparaison-deux-cercles-5.svg', rawSvg: svg02 },
  { slideOrder: 3, folder: 'SVG-Hub', fileName: '51-hub-cercles-8.svg', rawSvg: svg03 },
  { slideOrder: 4, folder: 'SVG-Grille', fileName: 'ai_studio_code (23).svg', rawSvg: svg04 },
  { slideOrder: 5, folder: 'SVG-Cycle', fileName: 'ai_studio_code (19).svg', rawSvg: svg05 },
  { slideOrder: 6, folder: 'SVG-Venn', fileName: 'ai_studio_code (17).svg', rawSvg: svg06 },
  { slideOrder: 7, folder: 'SVG-Flux-Chevrons', fileName: 'ai_studio_code (14).svg', rawSvg: svg07 },
  { slideOrder: 8, folder: 'SVG-Pyramide', fileName: 'ai_studio_code (20).svg', rawSvg: svg08 },
  { slideOrder: 9, folder: 'SVG-Flux-Chevrons', fileName: 'ai_studio_code (21).svg', rawSvg: svg09 },
  { slideOrder: 10, folder: 'SVG-Cycle', fileName: 'ai_studio_code (27).svg', rawSvg: svg10 },
  { slideOrder: 11, folder: 'SVG-Hub', fileName: '49-comparaison-deux-cercles-14.svg', rawSvg: svg11 },
  { slideOrder: 12, folder: 'SVG-Timeline', fileName: 'ai_studio_code (24).svg', rawSvg: svg12 },
  { slideOrder: 13, folder: 'SVG-Comparaison', fileName: '01-comparaison-deux-cercles.svg', rawSvg: svg13 },
  { slideOrder: 14, folder: 'SVG-Arbre', fileName: 'ai_studio_code (5).svg', rawSvg: svg14 },
  { slideOrder: 15, folder: 'SVG-Comparaison', fileName: '53-comparaison-deux-cercles-16.svg', rawSvg: svg15 },
  { slideOrder: 16, folder: 'SVG-Cartes', fileName: 'ai_studio_code (4).svg', rawSvg: svg16 },
  { slideOrder: 17, folder: 'SVG-Grille', fileName: '15-hub-cercles-3.svg', rawSvg: svg17 },
  { slideOrder: 18, folder: 'SVG-Grille', fileName: 'ai_studio_code (33).svg', rawSvg: svg18 },
  { slideOrder: 19, folder: 'SVG-Pyramide', fileName: 'ai_studio_code (22).svg', rawSvg: svg19 },
  { slideOrder: 20, folder: 'SVG-Venn', fileName: '48-hub-cercles-7.svg', rawSvg: svg20 },
  { slideOrder: 21, folder: 'SVG-Timeline', fileName: 'ai_studio_code (30).svg', rawSvg: svg21 },
  { slideOrder: 22, folder: 'SVG-Autre', fileName: 'ai_studio_code (18).svg', rawSvg: svg22 },
  { slideOrder: 23, folder: 'SVG-Pyramide', fileName: 'ai_studio_code (29).svg', rawSvg: svg23 },
  { slideOrder: 24, folder: 'SVG-Timeline', fileName: 'ai_studio_code (31).svg', rawSvg: svg24 },
  { slideOrder: 25, folder: 'SVG-Timeline', fileName: '42-hub-multi-cercles.svg', rawSvg: svg25 },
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
