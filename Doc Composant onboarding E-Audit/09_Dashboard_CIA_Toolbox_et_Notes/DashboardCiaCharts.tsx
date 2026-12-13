import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

export interface D3ChronoBarPoint {
  label: string;
  fullLabel: string;
  durationSec: number;
  paceSec: number;
  correctRate: number;
}

export interface SectionChartRow {
  section: string;
  shortLabel: string;
  title: string;
  coursCount: number;
  answered: number;
  correct: number;
  wrong: number;
  timeSec: number;
  totalTarget: number;
  rate: number;
  wrongRate: number;
  paceSec: number;
}

export interface DonutDataItem {
  id: 'all' | 'correct' | 'wrong' | 'cours';
  name: string;
  value: number;
  color: string;
  pct: number;
  isPlaceholder: boolean;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function D3ChronoCadenceChart({
  data,
  isDark,
  accentColor,
}: {
  data: D3ChronoBarPoint[];
  isDark: boolean;
  accentColor: string;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<D3ChronoBarPoint | null>(null);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = 620;
    const height = 225;
    const margin = { top: 18, right: 20, bottom: 38, left: 48 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const maxSec = Math.max(72, d3.max(data, (d) => d.durationSec) ?? 0);

    const x = d3
      .scaleBand<string>()
      .domain(data.map((d) => d.label))
      .range([0, innerW])
      .padding(0.32);

    const y = d3.scaleLinear().domain([0, maxSec * 1.15]).nice().range([innerH, 0]);

    const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
    const axisText = isDark ? '#9ca3af' : '#64748b';
    const targetColor = '#f59e0b';

    g.append('g')
      .call(
        d3
          .axisLeft(y)
          .ticks(4)
          .tickSize(-innerW)
          .tickFormat(() => '')
      )
      .call((sel) => sel.select('.domain').remove())
      .call((sel) =>
        sel.selectAll('line').attr('stroke', gridColor).attr('stroke-dasharray', '3 3')
      );

    g.append('g')
      .call(
        d3
          .axisLeft(y)
          .ticks(4)
          .tickFormat((val) => {
            const num = Number(val);
            return num >= 60 ? `${Math.round(num / 60)}m` : `${num}s`;
          })
      )
      .call((sel) => sel.select('.domain').attr('stroke', gridColor))
      .call((sel) => sel.selectAll('text').attr('fill', axisText).style('font-size', '10px'));

    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x))
      .call((sel) => sel.select('.domain').attr('stroke', gridColor))
      .call((sel) =>
        sel
          .selectAll('text')
          .attr('fill', axisText)
          .style('font-size', '10px')
          .style('font-weight', '600')
      );

    if (72 <= maxSec * 1.15) {
      const targetY = y(72);
      g.append('line')
        .attr('x1', 0)
        .attr('x2', innerW)
        .attr('y1', targetY)
        .attr('y2', targetY)
        .attr('stroke', targetColor)
        .attr('stroke-width', 1.4)
        .attr('stroke-dasharray', '5 4');

      g.append('text')
        .attr('x', innerW - 2)
        .attr('y', targetY - 5)
        .attr('text-anchor', 'end')
        .attr('fill', targetColor)
        .style('font-size', '10px')
        .style('font-weight', '700')
        .text('Cible 72s / Q');
    }

    const colorScale = d3
      .scaleLinear<string>()
      .domain([0, 50, 100])
      .range(['#ef4444', '#3b82f6', '#10b981']);

    g.selectAll('.chrono-bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'chrono-bar')
      .attr('x', (d) => x(d.label) ?? 0)
      .attr('y', (d) => y(d.durationSec))
      .attr('width', x.bandwidth())
      .attr('height', (d) => Math.max(2, innerH - y(d.durationSec)))
      .attr('rx', 5)
      .attr('fill', (d) =>
        d.durationSec === 0
          ? isDark
            ? '#27272a'
            : '#e2e8f0'
          : d.correctRate > 0
            ? colorScale(d.correctRate)
            : accentColor
      )
      .style('cursor', 'pointer')
      .on('mouseenter', (_event, d) => setHoveredPoint(d))
      .on('mouseleave', () => setHoveredPoint(null));

    g.selectAll('.chrono-val')
      .data(data)
      .enter()
      .append('text')
      .attr('x', (d) => (x(d.label) ?? 0) + x.bandwidth() / 2)
      .attr('y', (d) => Math.max(10, y(d.durationSec) - 5))
      .attr('text-anchor', 'middle')
      .attr('fill', isDark ? '#e5e5e5' : '#334155')
      .style('font-size', '10px')
      .style('font-family', 'var(--font-mono)')
      .text((d) =>
        d.durationSec === 0
          ? '0s'
          : d.durationSec >= 60
            ? `${Math.floor(d.durationSec / 60)}m${String(d.durationSec % 60).padStart(2, '0')}`
            : `${d.durationSec}s`
      );
  }, [data, isDark, accentColor]);

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox="0 0 620 225"
        className="h-52 w-full overflow-visible"
        role="img"
        aria-label="Graphique D3.js des durées et cadences par section ou session"
      />
      {hoveredPoint && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] tabular-nums">
          <span className="font-semibold text-slate-900">{hoveredPoint.fullLabel}</span>
          <span className="text-slate-600">
            Durée : <strong className="text-slate-900">{formatDuration(hoveredPoint.durationSec)}</strong> ·
            Cadence : <strong className="text-slate-900">{hoveredPoint.paceSec} s/Q</strong> ·
            Réussite : <strong className="text-emerald-700">{hoveredPoint.correctRate} %</strong>
          </span>
        </div>
      )}
    </div>
  );
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  payload?: Record<string, unknown>;
}

export function DashboardChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 shadow-lg">
      {label && <p className="mb-1 font-bold text-slate-900">{label}</p>}
      <div className="space-y-0.5 tabular-nums">
        {payload.map((entry, idx) => (
          <div key={`${entry.name ?? idx}`} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color ?? '#8B0000' }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono font-bold text-slate-900">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
