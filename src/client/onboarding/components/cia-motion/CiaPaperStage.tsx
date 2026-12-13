import { useEffect, useRef, useState } from 'react';
import paper from 'paper/dist/paper-core';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { CiaSlideMotionSpec } from '../../data/ciaMotionCatalog';
import {
  buildPaperSceneForSlide,
  PAPER_CYCLE_DURATION,
  PAPER_H,
  PAPER_W,
} from './paperScenes';

interface CiaPaperStageProps {
  spec: CiaSlideMotionSpec;
  compact?: boolean;
}

export function CiaPaperStage({ spec, compact = false }: CiaPaperStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [timeSec, setTimeSec] = useState(0);

  const playingRef = useRef(playing);
  const timeRef = useRef(0);
  const isLightStage = Boolean(spec.lightStage);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    timeRef.current = 0;
    setTimeSec(0);
  }, [spec.itemCode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const scope = new paper.PaperScope();
    scope.setup(canvas);
    scope.view.viewSize = new scope.Size(PAPER_W, PAPER_H);

    const renderSceneAt = buildPaperSceneForSlide(scope, spec);

    if (prefersReducedMotion) {
      timeRef.current = 12.0;
      setTimeSec(12.0);
      setPlaying(false);
    }

    let rafId = 0;
    let lastTs = performance.now();
    let uiTick = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      if (playingRef.current && !prefersReducedMotion) {
        timeRef.current = (timeRef.current + dt) % PAPER_CYCLE_DURATION;
        uiTick++;
        if (uiTick % 4 === 0) {
          setTimeSec(timeRef.current);
        }
      }
      renderSceneAt(timeRef.current);
      scope.view.update();
      rafId = requestAnimationFrame(loop);
    };

    renderSceneAt(timeRef.current);
    scope.view.update();
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      scope.project.clear();
      scope.remove();
    };
  }, [spec]);

  return (
    <div className="space-y-2.5">
      <div
        className={`relative w-full overflow-hidden rounded-xl border ${
          isLightStage ? 'border-slate-300' : 'border-[#2c2c2c]'
        } ${compact ? 'aspect-[16/9] max-h-[290px]' : 'aspect-[16/9] max-h-[440px]'}`}
        style={{ backgroundColor: spec.stageBgHex }}
      >
        <canvas
          ref={canvasRef}
          width={PAPER_W}
          height={PAPER_H}
          className="block h-full w-full"
        />

        {/* Compact Timeline Dock */}
        <div
          className={`absolute right-3 bottom-3 left-3 flex flex-wrap items-center gap-2.5 rounded-lg border px-3 py-1.5 ${
            isLightStage
              ? 'border-slate-300 bg-white/95 shadow-sm'
              : 'border-white/15 bg-[#12060a]/90'
          }`}
        >
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors hover:bg-[#ec4899] hover:text-white whitespace-nowrap shrink-0 ${
              isLightStage ? 'text-slate-800' : 'text-white'
            }`}
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{playing ? 'Pause' : 'Lecture'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              timeRef.current = 0;
              setTimeSec(0);
              setPlaying(true);
            }}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isLightStage
                ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                : 'text-[#d4d4d4] hover:bg-white/10 hover:text-white'
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            <span>Rejouer</span>
          </button>

          <input
            type="range"
            min={0}
            max={PAPER_CYCLE_DURATION}
            step={0.05}
            value={timeSec}
            aria-label={`Timeline Paper.js ${spec.itemCode}`}
            onChange={(e) => {
              const val = Number(e.target.value);
              timeRef.current = val;
              setTimeSec(val);
              setPlaying(false);
            }}
            className="min-w-[90px] flex-1 accent-[#ec4899]"
          />

          <span
            className={`font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap shrink-0 ${
              isLightStage ? 'text-slate-700' : 'text-[#d4d4d4]'
            }`}
          >
            {timeSec.toFixed(1)} / {PAPER_CYCLE_DURATION.toFixed(0)} s
          </span>
        </div>
      </div>

      <p className="text-[11px] leading-snug text-[#a8a8a8]">
        {spec.paperNote}
      </p>
    </div>
  );
}
