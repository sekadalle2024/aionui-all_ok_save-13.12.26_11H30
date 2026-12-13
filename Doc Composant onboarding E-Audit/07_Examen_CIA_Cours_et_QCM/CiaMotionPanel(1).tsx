import { useState } from 'react';
import { Box, Image as ImageIcon, PenTool } from 'lucide-react';
import { getCiaSlideMotionSpec } from '../../data/ciaMotionCatalog';
import { CiaPaperStage } from './CiaPaperStage';
import { CiaThreeStage } from './CiaThreeStage';

export type CiaVizMode = 'svg' | 'three' | 'paper';

interface CiaMotionPanelProps {
  itemCode: string;
  svgMarkup: string;
  svgTitle: string;
  svgCaption: string;
  svgFamily: string;
  svgId: string;
  matchScore: number;
  surface?: 'overlay' | 'card';
  compact?: boolean;
  vizMode?: CiaVizMode;
  onChangeVizMode?: (mode: CiaVizMode) => void;
}

function toSvgDataUri(svgMarkup: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
}

export function CiaMotionPanel({
  itemCode,
  svgMarkup,
  svgTitle,
  svgCaption,
  svgFamily,
  svgId,
  matchScore,
  surface = 'overlay',
  compact = false,
  vizMode,
  onChangeVizMode,
}: CiaMotionPanelProps) {
  const [internalMode, setInternalMode] = useState<CiaVizMode>('svg');
  const activeMode = vizMode ?? internalMode;
  const setMode = onChangeVizMode ?? setInternalMode;

  const motionSpec = getCiaSlideMotionSpec(itemCode);
  const effectiveMode: CiaVizMode = motionSpec ? activeMode : 'svg';

  const isOverlay = surface === 'overlay';

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          className={`text-xs font-bold ${
            isOverlay ? 'text-[#f5f5f5]' : 'text-slate-900'
          }`}
        >
          {svgTitle}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {motionSpec && (
            <div
              role="tablist"
              aria-label={`Mode d’animation pour ${itemCode}`}
              className={`inline-flex items-center gap-1 rounded-lg p-1 ${
                isOverlay
                  ? 'border border-[#2c2c2c] bg-[#1e1e1e]'
                  : 'border border-slate-200 bg-slate-100'
              }`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={effectiveMode === 'svg'}
                onClick={() => setMode('svg')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  effectiveMode === 'svg'
                    ? isOverlay
                      ? 'bg-[#ec4899] text-white'
                      : 'bg-[#8B0000] text-white'
                    : isOverlay
                      ? 'text-[#d4d4d4] hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ImageIcon className="h-3 w-3" />
                <span>Schéma SVG</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={effectiveMode === 'three'}
                onClick={() => setMode('three')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  effectiveMode === 'three'
                    ? isOverlay
                      ? 'bg-[#ec4899] text-white'
                      : 'bg-[#8B0000] text-white'
                    : isOverlay
                      ? 'text-[#d4d4d4] hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Box className="h-3 w-3" />
                <span>Three.js · 3D</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={effectiveMode === 'paper'}
                onClick={() => setMode('paper')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  effectiveMode === 'paper'
                    ? isOverlay
                      ? 'bg-[#ec4899] text-white'
                      : 'bg-[#8B0000] text-white'
                    : isOverlay
                      ? 'text-[#d4d4d4] hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <PenTool className="h-3 w-3" />
                <span>Paper.js · Tracé</span>
              </button>
            </div>
          )}

          <span
            className={`font-mono text-[10px] font-medium tabular-nums ${
              isOverlay ? 'text-[#a8a8a8]' : 'text-slate-500'
            }`}
          >
            {svgId} · {svgFamily} · {matchScore.toFixed(2)}
          </span>
        </div>
      </div>

      {effectiveMode === 'three' && motionSpec ? (
        <CiaThreeStage spec={motionSpec} compact={compact} />
      ) : effectiveMode === 'paper' && motionSpec ? (
        <CiaPaperStage spec={motionSpec} compact={compact} />
      ) : (
        <>
          <div
            className={`overflow-hidden rounded-lg border !bg-white p-2 ${
              isOverlay ? 'border-[#2c2c2c]' : 'border-slate-200'
            }`}
          >
            <img
              src={toSvgDataUri(svgMarkup)}
              alt={svgCaption}
              className={`mx-auto aspect-[16/9] w-full object-contain ${
                compact ? 'max-h-[235px]' : 'max-w-[760px]'
              }`}
            />
          </div>
          <p
            className={`text-center text-[11px] leading-snug ${
              isOverlay ? 'text-[#a8a8a8]' : 'text-slate-600'
            }`}
          >
            Figure : {svgCaption}
          </p>
        </>
      )}
    </div>
  );
}
