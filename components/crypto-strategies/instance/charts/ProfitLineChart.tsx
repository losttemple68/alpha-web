/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// components/crypto-strategies/instance/charts/ProfitLineChart.tsx
'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';

export interface ProfitLinePoint {
  date: string;
  value: number;
}

interface ProfitLineChartProps {
  points: ProfitLinePoint[];
  height?: number;
  color?: string;
  valueFormatter?: (value: number) => string;
}

const PADDING = { top: 20, right: 20, bottom: 32, left: 68 };

const defaultFormatter = (v: number) =>
  v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const compactFormatter = (v: number) => {
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${(v / 1_000).toFixed(1)}K`;
  return v.toFixed(2);
};

function niceStep(rough: number) {
  if (!Number.isFinite(rough) || rough <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const norm = rough / pow;
  const step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  return step * pow;
}

function buildScale(values: number[]) {
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    min = 0;
    max = 1;
  }
  if (min === max) {
    const pad = Math.abs(min) > 0 ? Math.abs(min) * 0.2 : 1;
    min -= pad;
    max += pad;
  } else {
    const pad = (max - min) * 0.12;
    min -= pad;
    max += pad;
  }
  const step = niceStep((max - min) / 4);
  const niceMin = Math.floor(min / step) * step;
  const niceMax = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = niceMin; v <= niceMax + step / 2; v += step) {
    ticks.push(Number(v.toFixed(10)));
  }
  return { min: niceMin, max: niceMax, ticks };
}

export default function ProfitLineChart({
  points,
  height = 300,
  color = '#0b57d0',
  valueFormatter = defaultFormatter,
}: ProfitLineChartProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gradientId = useId().replace(/:/g, '');
  const [width, setWidth] = useState(0);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = points.length;
  const scale = useMemo(() => (n ? buildScale(points.map((p) => p.value)) : null), [points, n]);

  const innerW = Math.max(width - PADDING.left - PADDING.right, 10);
  const innerH = Math.max(height - PADDING.top - PADDING.bottom, 10);

  const xAt = (i: number) =>
    n <= 1 ? PADDING.left + innerW / 2 : PADDING.left + (i / (n - 1)) * innerW;
  const yAt = (v: number) =>
    scale ? PADDING.top + (1 - (v - scale.min) / (scale.max - scale.min || 1)) * innerH : PADDING.top;

  const labelIndexes = useMemo(() => {
    if (n === 0) return [] as number[];
    const maxLabels = Math.max(2, Math.min(n, Math.floor(innerW / 88)));
    if (n <= maxLabels) return Array.from({ length: n }, (_, i) => i);
    const step = (n - 1) / (maxLabels - 1);
    const set = new Set<number>();
    for (let i = 0; i < maxLabels; i += 1) set.add(Math.round(i * step));
    return Array.from(set).sort((a, b) => a - b);
  }, [n, innerW]);

  const coords = points.map((p, i) => ({ x: xAt(i), y: yAt(p.value), date: p.date, value: p.value }));
  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(2)},${c.y.toFixed(2)}`)
    .join(' ');
  const baseY = (PADDING.top + innerH).toFixed(2);
  const areaPath = coords.length
    ? `${linePath} L${coords[coords.length - 1].x.toFixed(2)},${baseY} L${coords[0].x.toFixed(2)},${baseY} Z`
    : '';

  const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current || n === 0 || width === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const ratio = (e.clientX - rect.left - PADDING.left) / (innerW || 1);
    const idx = Math.round(ratio * (n - 1));
    setHoverIndex(Math.max(0, Math.min(n - 1, idx)));
  };

  const hovered = hoverIndex !== null ? coords[hoverIndex] : null;

  return (
    <div ref={wrapRef} className="relative w-full" style={{ height }}>
      {width > 0 && scale && (
        <svg
          ref={svgRef}
          width={width}
          height={height}
          role="img"
          aria-label="盈亏走势曲线"
          onMouseMove={handleMove}
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.18} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* 水平网格 + Y 轴刻度 */}
          {scale.ticks.map((t) => {
            const y = yAt(t);
            return (
              <g key={`y-${t}`}>
                <line
                  x1={PADDING.left}
                  y1={y}
                  x2={PADDING.left + innerW}
                  y2={y}
                  stroke="#e8eaed"
                  strokeWidth={1}
                />
                <text x={PADDING.left - 10} y={y + 4} textAnchor="end" fontSize={11} fill="#80868b">
                  {compactFormatter(t)}
                </text>
              </g>
            );
          })}

          {/* 垂直网格 + X 轴标签 */}
          {labelIndexes.map((i) => {
            const x = xAt(i);
            return (
              <g key={`x-${i}`}>
                <line
                  x1={x}
                  y1={PADDING.top}
                  x2={x}
                  y2={PADDING.top + innerH}
                  stroke="#f1f3f4"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={PADDING.top + innerH + 20}
                  textAnchor="middle"
                  fontSize={11}
                  fill="#80868b"
                >
                  {points[i].date.slice(5, 10)}
                </text>
              </g>
            );
          })}

          {/* 零轴 */}
          {scale.min < 0 && scale.max > 0 && (
            <line
              x1={PADDING.left}
              y1={yAt(0)}
              x2={PADDING.left + innerW}
              y2={yAt(0)}
              stroke="#bdc1c6"
              strokeWidth={1}
              strokeDasharray="4 4"
            />
          )}

          {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {coords.map((c, i) => (
            <circle
              key={`p-${i}`}
              cx={c.x}
              cy={c.y}
              r={n > 40 ? 0 : 2.5}
              fill="#fff"
              stroke={color}
              strokeWidth={1.5}
            />
          ))}

          {hovered && (
            <g>
              <line
                x1={hovered.x}
                y1={PADDING.top}
                x2={hovered.x}
                y2={PADDING.top + innerH}
                stroke="#9aa0a6"
                strokeWidth={1}
                strokeDasharray="4 4"
              />
              <circle cx={hovered.x} cy={hovered.y} r={4.5} fill="#fff" stroke={color} strokeWidth={2} />
            </g>
          )}
        </svg>
      )}

      {hovered && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-lg border border-[#e8eaed] bg-white px-3 py-2 text-xs shadow-[0_1px_3px_rgba(60,64,67,0.3)]"
          style={{
            left: Math.min(Math.max(hovered.x, 62), Math.max(width - 62, 62)),
            top: 8,
          }}
        >
          <div className="mb-1 text-[#5f6368]">{hovered.date.slice(0, 10)}</div>
          <div className="font-medium tabular-nums" style={{ color }}>
            {valueFormatter(hovered.value)}
          </div>
        </div>
      )}
    </div>
  );
}