/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useBacktest } from '@/hooks/useBacktest';
import type {
  BacktestResultResponse,
  EquityCurve,
  EquitySnapshot,
} from '@/types/backtest.response.dto.ts';

/* ============================ 工具函数 ============================ */

const toNum = (v: string | number | undefined | null): number => {
  if (v === undefined || v === null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const calcTotalPnl = (s: EquitySnapshot): number =>
  toNum(s.longRealizedPnl) +
  toNum(s.shortRealizedPnl) +
  toNum(s.longUnrealizedPnl) +
  toNum(s.shortUnrealizedPnl) -
  toNum(s.totalFee) -
  toNum(s.totalFundingFee);

const calcEquity = (s: EquitySnapshot, initialCapital: number): number =>
  initialCapital + calcTotalPnl(s);

const fmtMoney = (n: number, digits = 2): string =>
  n.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

const fmtCompact = (n: number): string => {
  const abs = Math.abs(n);
  if (abs >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
  return n.toFixed(2);
};

const fmtPct = (n: number): string => `${n > 0 ? '+' : ''}${n.toFixed(2)}%`;
const fmtSignedMoney = (n: number): string =>
  `${n > 0 ? '+' : ''}${fmtMoney(n)}`;

const fmtPctSafe = (v: number | null | undefined, digits = 2): string => {
  if (v === null || v === undefined) return '—';
  const sign = v > 0 ? '+' : '';
  return `${sign}${v.toFixed(digits)}%`;
};

const fmtVolPct = (v: number | null | undefined, digits = 2): string => {
  if (v === null || v === undefined) return '—';
  return `${v.toFixed(digits)}%`;
};

const fmtRatioSafe = (v: number | null | undefined, digits = 2): string => {
  if (v === null || v === undefined) return '—';
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '—';
  return v.toFixed(digits);
};

const fmtMoneySignedSafe = (
  v: number | null | undefined,
  digits = 2
): string => {
  if (v === null || v === undefined) return '—';
  return fmtSignedMoney(v);
};

const fmtMoneyUnsignedSafe = (
  v: number | null | undefined,
  digits = 2
): string => {
  if (v === null || v === undefined) return '—';
  return fmtMoney(v, digits);
};

const fmtIntSafe = (v: number | null | undefined): string => {
  if (v === null || v === undefined) return '—';
  return String(v);
};

const toMs = (ts: number): number => (ts < 1e12 ? ts * 1000 : ts);

const fmtTime = (ts: number): string => {
  const d = new Date(toMs(ts));
  return d.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const fmtDate = (ts: number | null): string => {
  if (ts === null) return '—';
  const d = new Date(toMs(ts));
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/* ============================ 指标推导 ============================ */

interface DerivedMetrics {
  startTs: number;
  endTs: number;
  totalReturnPct: number;
  annualReturnPct: number | null;
  dailyReturnPct: number | null;
  initialEquity: number;
  finalEquity: number;

  longRealizedPnl: number;
  shortRealizedPnl: number;
  totalRealizedPnl: number;
  longUnrealizedPnl: number;
  shortUnrealizedPnl: number;
  totalUnrealizedPnl: number;

  totalFee: number;
  totalFundingFee: number;

  maxDrawdownPct: number;
  maxDrawdownRecoveryDays: number | null;
  annualVolatilityPct: number | null;
  maxConsecutiveLoss: number;

  sharpeRatio: number | null;
  calmarRatio: number | null;
  returnDrawdownRatio: number | null;

  winRatePct: number | null;
  profitFactor: number | null;
  tradeCount: number;

  longTradeCount: number;
  shortTradeCount: number;
  snapshotCount: number;
  minEquity: number;
  maxEquity: number;
  totalPnl: number;
  spanDays: number;
  dayReturnCount: number;

  /* 已平仓口径统计 */
  closedWinCount: number;
  closedLossCount: number;
  closedTradeCount: number;
  hasUnrealizedLoss: boolean;
}

const deriveMetrics = (curve: EquityCurve): DerivedMetrics | null => {
  const snaps = curve.snapshots ?? [];
  if (snaps.length === 0) return null;

  const init = toNum(curve.initialCapital);
  const equities = snaps.map((s) => calcEquity(s, init));
  const last = snaps[snaps.length - 1];

  const initialEquity = init;
  const finalEquity = equities[equities.length - 1];
  const totalPnl = finalEquity - initialEquity;
  const totalReturnPct = init > 0 ? (totalPnl / init) * 100 : 0;

  const t0 = snaps[0].timestamp;
  const t1 = last.timestamp;
  const t0Ms = toMs(t0);
  const t1Ms = toMs(t1);
  const spanMs = Math.max(t1Ms - t0Ms, 0);
  const rawSpanDays = spanMs / 86400000;
  const spanDays = Math.max(rawSpanDays, 1 / 24);

  let annualReturnPct: number | null = null;
  if (rawSpanDays > 0) {
    annualReturnPct = totalReturnPct * (365 / spanDays);
  }

  const dayCount = Math.max(Math.ceil(rawSpanDays), 1);
  let dailyReturnPct: number | null = null;
  if (rawSpanDays > 0) {
    dailyReturnPct = totalReturnPct / dayCount;
  }

  let maxEquity = -Infinity;
  let minEquity = Infinity;
  for (const eq of equities) {
    if (eq > maxEquity) maxEquity = eq;
    if (eq < minEquity) minEquity = eq;
  }

  let peak = equities[0];
  let peakIdx = 0;
  let maxDrawdownPct = 0;
  let ddPeakIdx = 0;
  let ddTroughIdx = 0;
  for (let i = 0; i < equities.length; i++) {
    if (equities[i] > peak) {
      peak = equities[i];
      peakIdx = i;
    }
    const dd = peak > 0 ? ((peak - equities[i]) / peak) * 100 : 0;
    if (dd > maxDrawdownPct) {
      maxDrawdownPct = dd;
      ddPeakIdx = peakIdx;
      ddTroughIdx = i;
    }
  }

  let maxDrawdownRecoveryDays: number | null = null;
  if (maxDrawdownPct > 0) {
    const peakEquity = equities[ddPeakIdx];
    let recoverIdx = -1;
    for (let i = ddTroughIdx + 1; i < equities.length; i++) {
      if (equities[i] >= peakEquity) {
        recoverIdx = i;
        break;
      }
    }
    if (recoverIdx >= 0) {
      const rtMs = toMs(snaps[recoverIdx].timestamp);
      const ttMs = toMs(snaps[ddTroughIdx].timestamp);
      maxDrawdownRecoveryDays = Math.max(
        0,
        Math.round((rtMs - ttMs) / 86400000)
      );
    }
  }

  /* ---- 按自然日聚合日收益率 ---- */
  const dayEquityMap = new Map<string, number>();
  for (let i = 0; i < snaps.length; i++) {
    const d = new Date(toMs(snaps[i].timestamp));
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    dayEquityMap.set(key, equities[i]);
  }
  const dayEquities = Array.from(dayEquityMap.values());

  const dailyRets: number[] = [];
  for (let i = 1; i < dayEquities.length; i++) {
    const prev = dayEquities[i - 1];
    if (prev > 0) dailyRets.push((dayEquities[i] - prev) / prev);
  }

  let annualVolatilityPct: number | null = null;
  let sharpeRatio: number | null = null;

  if (dailyRets.length >= 2) {
    const mean = dailyRets.reduce((a, b) => a + b, 0) / dailyRets.length;
    const variance =
      dailyRets.reduce((a, b) => a + (b - mean) * (b - mean), 0) /
      (dailyRets.length - 1);
    const std = Math.sqrt(variance);
    annualVolatilityPct = std * Math.sqrt(365) * 100;

    if (dailyRets.length >= 5 && std > 0) {
      sharpeRatio = (mean / std) * Math.sqrt(365);
    }
  }

  const calmarRatio =
    rawSpanDays >= 7 && maxDrawdownPct > 0 && annualReturnPct !== null
      ? annualReturnPct / maxDrawdownPct
      : null;
  const returnDrawdownRatio =
    maxDrawdownPct > 0 ? totalReturnPct / maxDrawdownPct : null;

  /* ---- 交易统计（已平仓口径，基于已实现盈亏增量） ---- */
  let longTradeCount = 0;
  let shortTradeCount = 0;
  let prevLongCount = 0;
  let prevShortCount = 0;

  let winCount = 0;
  let lossCount = 0;
  let grossProfit = 0;
  let grossLoss = 0;

  let maxConsecutiveLoss = 0;
  let curLossStreak = 0;

  let prevRealized = 0;

  for (let i = 0; i < snaps.length; i++) {
    const s = snaps[i];
    const lc = s.longTradeCount ?? 0;
    const sc = s.shortTradeCount ?? 0;

    const dl = Math.max(lc - prevLongCount, 0);
    const ds = Math.max(sc - prevShortCount, 0);
    const dTrades = dl + ds;

    if (dTrades > 0) {
      longTradeCount += dl;
      shortTradeCount += ds;

      const realizedNow =
        toNum(s.longRealizedPnl) + toNum(s.shortRealizedPnl);
      const deltaRealized = realizedNow - prevRealized;

      if (deltaRealized > 0) {
        winCount += 1;
        grossProfit += deltaRealized;
        curLossStreak = 0;
      } else if (deltaRealized < 0) {
        lossCount += 1;
        grossLoss += Math.abs(deltaRealized);
        curLossStreak += 1;
        if (curLossStreak > maxConsecutiveLoss) {
          maxConsecutiveLoss = curLossStreak;
        }
      }
      prevRealized = realizedNow;
    }

    prevLongCount = Math.max(prevLongCount, lc);
    prevShortCount = Math.max(prevShortCount, sc);
  }

  const tradeCount = longTradeCount + shortTradeCount;
  const decided = winCount + lossCount;
  const winRatePct = decided > 0 ? (winCount / decided) * 100 : null;
  const profitFactor =
    grossLoss > 0
      ? grossProfit / grossLoss
      : grossProfit > 0
      ? Infinity
      : null;

  const longRealizedPnl = toNum(last.longRealizedPnl);
  const shortRealizedPnl = toNum(last.shortRealizedPnl);
  const longUnrealizedPnl = toNum(last.longUnrealizedPnl);
  const shortUnrealizedPnl = toNum(last.shortUnrealizedPnl);

  return {
    startTs: t0,
    endTs: t1,
    totalReturnPct,
    annualReturnPct,
    dailyReturnPct,
    initialEquity,
    finalEquity,

    longRealizedPnl,
    shortRealizedPnl,
    totalRealizedPnl: longRealizedPnl + shortRealizedPnl,
    longUnrealizedPnl,
    shortUnrealizedPnl,
    totalUnrealizedPnl: longUnrealizedPnl + shortUnrealizedPnl,

    totalFee: toNum(last.totalFee),
    totalFundingFee: toNum(last.totalFundingFee),

    maxDrawdownPct,
    maxDrawdownRecoveryDays,
    annualVolatilityPct,
    maxConsecutiveLoss,

    sharpeRatio,
    calmarRatio,
    returnDrawdownRatio,

    winRatePct,
    profitFactor,
    tradeCount,

    longTradeCount,
    shortTradeCount,
    snapshotCount: snaps.length,
    minEquity,
    maxEquity,
    totalPnl,
    spanDays: rawSpanDays,
    dayReturnCount: dailyRets.length,

    closedWinCount: winCount,
    closedLossCount: lossCount,
    closedTradeCount: decided,
    hasUnrealizedLoss: longUnrealizedPnl + shortUnrealizedPnl < 0,
  };
};

/* ============================ 图标 ============================ */

const Icon = {
  back: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  ),
  refresh: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  ),
  alert: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  ),
  trend: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  ),
  shield: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  swap: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  ),
  pie: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  ),
  clock: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  wallet: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h16v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7" />
      <circle cx="16" cy="14" r="1" />
    </svg>
  ),
  coins: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="6" />
      <path d="M18.09 10.37A6 6 0 1 1 10.34 18" />
      <path d="M7 6h1v4" />
      <path d="M16.71 13.88l.7.71-2.82 2.82" />
    </svg>
  ),
};

/* ============================ StatCard ============================ */

type Accent = 'default' | 'profit' | 'loss' | 'warn' | 'info';

const accentColor = (accent: Accent): string => {
  switch (accent) {
    case 'profit':
      return 'text-[#188038]';
    case 'loss':
      return 'text-[#d93025]';
    case 'warn':
      return 'text-[#e37400]';
    case 'info':
      return 'text-[#1a73e8]';
    default:
      return 'text-[#202124]';
  }
};

const StatCard: React.FC<{
  label: string;
  value: string;
  sub?: string;
  accent?: Accent;
  icon?: React.ReactNode;
}> = ({ label, value, sub, accent = 'default', icon }) => (
  <div className="group relative bg-white rounded-2xl p-5 border border-[#e8eaed] shadow-[0_1px_2px_rgba(60,64,67,0.1),0_1px_3px_1px_rgba(60,64,67,0.06)] hover:shadow-[0_1px_3px_rgba(60,64,67,0.15),0_4px_8px_3px_rgba(60,64,67,0.1)] hover:-translate-y-0.5 transition-all duration-200">
    <div className="flex items-start justify-between mb-2">
      <div className="text-[13px] text-[#5f6368]">{label}</div>
      {icon && (
        <div className="text-[#9aa0a6] group-hover:text-[#1a73e8] transition-colors">
          {icon}
        </div>
      )}
    </div>
    <div className={`text-[26px] leading-none font-medium tabular-nums ${accentColor(accent)}`}>
      {value}
    </div>
    {sub && (
      <div className="text-xs text-[#5f6368] mt-2 tabular-nums">{sub}</div>
    )}
  </div>
);

/* ============================ MetricItem ============================ */

const MetricItem: React.FC<{
  label: string;
  value: string;
  accent?: Accent;
  hint?: string;
  hintTone?: 'warn' | 'loss' | 'info';
}> = ({ label, value, accent = 'default', hint, hintTone = 'warn' }) => {
  const showHint = !!hint;
  const hintColor =
    hintTone === 'loss'
      ? 'text-[#d93025]'
      : hintTone === 'info'
      ? 'text-[#5f6368]'
      : 'text-[#e37400]';
  return (
    <div className="px-3 py-3 rounded-xl hover:bg-[#f8f9fa] transition-colors">
      <div className="text-[12px] text-[#5f6368] mb-1">{label}</div>
      <div className={`text-[15px] font-medium tabular-nums ${accentColor(accent)}`}>
        {value}
      </div>
      {showHint && (
        <div className={`text-[11px] mt-1 leading-snug ${hintColor}`}>
          {hint}
        </div>
      )}
    </div>
  );
};

/* ============================ SectionCard ============================ */

const SectionCard: React.FC<{
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, icon, children }) => (
  <div className="bg-white rounded-2xl border border-[#e8eaed] shadow-[0_1px_2px_rgba(60,64,67,0.1),0_1px_3px_1px_rgba(60,64,67,0.06)] overflow-hidden">
    <div className="px-6 py-4 border-b border-[#e8eaed] flex items-center gap-3">
      {icon && (
        <div className="w-8 h-8 rounded-lg bg-[#e8f0fe] text-[#1a73e8] flex items-center justify-center shrink-0">
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <h2 className="text-[15px] font-medium text-[#202124]">{title}</h2>
        {subtitle && (
          <p className="text-[12px] text-[#5f6368] mt-0.5 truncate">{subtitle}</p>
        )}
      </div>
    </div>
    <div className="p-3">{children}</div>
  </div>
);

/* ============================ 净值曲线图 ============================ */

const EquityCurveChart: React.FC<{ curve: EquityCurve }> = ({ curve }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const W = 1000;
  const H = 340;
  const PAD = { top: 24, right: 24, bottom: 40, left: 72 };

  const geo = useMemo(() => {
    const init = toNum(curve.initialCapital);
    const pts = curve.snapshots.map((s) => ({
      x: s.timestamp,
      y: calcEquity(s, init),
      snap: s,
    }));
    if (pts.length === 0) return { pts: [], minY: 0, maxY: 0, minX: 0, maxX: 1 };

    let minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity;
    for (const p of pts) {
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
    }
    const yRange = maxY - minY || 1;
    const yPad = yRange * 0.08;
    return {
      pts,
      minY: minY - yPad,
      maxY: maxY + yPad,
      minX,
      maxX: maxX === minX ? minX + 1 : maxX,
    };
  }, [curve]);

  if (geo.pts.length === 0) {
    return (
      <div className="h-80 flex items-center justify-center text-[#5f6368]">
        暂无净值数据
      </div>
    );
  }

  const { pts, minY, maxY, minX, maxX } = geo;
  const init = toNum(curve.initialCapital);

  const sx = (x: number) =>
    PAD.left + ((x - minX) / (maxX - minX)) * (W - PAD.left - PAD.right);
  const sy = (y: number) =>
    PAD.top + ((maxY - y) / (maxY - minY)) * (H - PAD.top - PAD.bottom);

  const pathD = pts
    .map(
      (p, i) =>
        `${i === 0 ? 'M' : 'L'}${sx(p.x).toFixed(2)},${sy(p.y).toFixed(2)}`
    )
    .join(' ');
  const lastX = sx(pts[pts.length - 1].x).toFixed(2);
  const firstX = sx(pts[0].x).toFixed(2);
  const areaD = `${pathD} L${lastX},${H - PAD.bottom} L${firstX},${H - PAD.bottom} Z`;

  const finalY = pts[pts.length - 1].y;
  const isProfit = finalY >= init;
  const color = isProfit ? '#188038' : '#d93025';
  const gradId = isProfit ? 'equityGradProfit' : 'equityGradLoss';

  const yTicks = Array.from(
    { length: 5 },
    (_, i) => minY + ((maxY - minY) * i) / 4
  );

  const initLineY = sy(init);
  const showInitLine = initLineY >= PAD.top && initLineY <= H - PAD.bottom;
  const hoverPoint = hoverIdx !== null ? pts[hoverIdx] : null;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * W;
    let closest = 0;
    let minDist = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const d = Math.abs(sx(pts[i].x) - svgX);
      if (d < minDist) {
        minDist = d;
        closest = i;
      }
    }
    setHoverIdx(closest);
  };

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-80 select-none"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="equityGradProfit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#188038" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#188038" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="equityGradLoss" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d93025" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#d93025" stopOpacity="0" />
          </linearGradient>
        </defs>

        {yTicks.map((v, i) => (
          <g key={i}>
            <line
              x1={PAD.left}
              y1={sy(v)}
              x2={W - PAD.right}
              y2={sy(v)}
              stroke="#e8eaed"
              strokeWidth="1"
            />
            <text
              x={PAD.left - 10}
              y={sy(v) + 4}
              textAnchor="end"
              fontSize="11"
              fill="#5f6368"
            >
              {fmtCompact(v)}
            </text>
          </g>
        ))}

        {showInitLine && (
          <>
            <line
              x1={PAD.left}
              y1={initLineY}
              x2={W - PAD.right}
              y2={initLineY}
              stroke="#1a73e8"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.65"
            />
            <text
              x={W - PAD.right - 6}
              y={initLineY - 6}
              textAnchor="end"
              fontSize="10"
              fill="#1a73e8"
              fontWeight={500}
            >
              初始资金 {fmtCompact(init)}
            </text>
          </>
        )}

        <path d={areaD} fill={`url(#${gradId})`} />
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle
          cx={sx(pts[pts.length - 1].x)}
          cy={sy(pts[pts.length - 1].y)}
          r="4"
          fill={color}
          stroke="#fff"
          strokeWidth="2"
        />

        {hoverPoint && (
          <g>
            <line
              x1={sx(hoverPoint.x)}
              y1={PAD.top}
              x2={sx(hoverPoint.x)}
              y2={H - PAD.bottom}
              stroke="#1a73e8"
              strokeWidth="1"
              strokeDasharray="3 3"
              opacity="0.7"
            />
            <circle
              cx={sx(hoverPoint.x)}
              cy={sy(hoverPoint.y)}
              r="5"
              fill={color}
              stroke="#fff"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {hoverPoint && (
        <div
          className="absolute pointer-events-none bg-[#202124] text-white text-xs rounded-lg px-3 py-2 shadow-xl whitespace-nowrap z-10"
          style={{
            left: `${(sx(hoverPoint.x) / W) * 100}%`,
            top: `${(sy(hoverPoint.y) / H) * 100}%`,
            transform: 'translate(-50%, calc(-100% - 14px))',
          }}
        >
          <div className="text-white/70 mb-0.5">{fmtTime(hoverPoint.x)}</div>
          <div className="font-medium tabular-nums">
            权益 {fmtMoney(hoverPoint.y)}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================ 主页面 ============================ */

export default function BacktestResultPage() {
  const params = useParams<{ backtestId: string }>();
  const backtestId = params?.backtestId ?? '';
  const router = useRouter();
  const { getBacktestResult } = useBacktest();

  const [result, setResult] = useState<BacktestResultResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResult = useCallback(async () => {
    if (!backtestId) {
      setError('缺少回测任务 ID');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = (await getBacktestResult(
        backtestId
      )) as BacktestResultResponse;
      setResult(res);
    } catch (e: unknown) {
      const msg =
        e instanceof Error
          ? e.message
          : typeof e === 'object' && e !== null && 'message' in e
          ? String((e as { message?: unknown }).message)
          : null;
      setError(msg ?? '加载回测结果失败');
    } finally {
      setLoading(false);
    }
  }, [backtestId, getBacktestResult]);

  useEffect(() => {
    fetchResult();
  }, [fetchResult]);

  const metrics = useMemo(() => {
    if (!result?.equityCurve) return null;
    return deriveMetrics(result.equityCurve);
  }, [result]);

  const isProfit = (metrics?.totalPnl ?? 0) >= 0;

  const hasData =
    !loading &&
    !error &&
    !!result?.equityCurve &&
    (result.equityCurve.snapshots?.length ?? 0) > 0 &&
    !!metrics;

  /* ---- 缺失原因文案 ---- */
  const reasons = useMemo(() => {
    if (!metrics) return {};
    return {
      sharpe:
        metrics.sharpeRatio === null
          ? metrics.dayReturnCount < 5
            ? `有效日收益样本仅 ${metrics.dayReturnCount} 天（需 ≥ 5 天）`
            : '日收益波动为 0，无法计算夏普'
          : undefined,
      calmar:
        metrics.calmarRatio === null
          ? metrics.spanDays < 7
            ? `回测区间仅 ${metrics.spanDays.toFixed(2)} 天（需 ≥ 7 天）`
            : metrics.maxDrawdownPct === 0
            ? '最大回撤为 0，无法计算卡玛'
            : '年化收益缺失，无法计算卡玛'
          : undefined,
      recovery:
        metrics.maxDrawdownRecoveryDays === null
          ? metrics.maxDrawdownPct === 0
            ? '无回撤，无需恢复'
            : '回撤尚未恢复至前高'
          : undefined,
      vol:
        metrics.annualVolatilityPct === null
          ? `有效日收益样本仅 ${metrics.dayReturnCount} 天（需 ≥ 2 天）`
          : undefined,
      winRate:
        metrics.winRatePct === null
          ? '暂无已平仓交易记录'
          : undefined,
      profitFactor:
        metrics.profitFactor === null
          ? '暂无亏损交易或盈利交易，无法计算'
          : undefined,
    };
  }, [metrics]);

  /* ---- 已平仓口径的补充说明 ---- */
  const unrealizedNote = metrics?.hasUnrealizedLoss
    ? '基于已实现盈亏，未含浮亏'
    : '基于已实现盈亏';

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.back()}
              aria-label="返回"
              className="w-10 h-10 rounded-full hover:bg-black/[0.06] active:bg-black/[0.1] flex items-center justify-center transition-colors text-[#202124]"
            >
              {Icon.back}
            </button>
            <div>
              <h1 className="text-[22px] leading-7 font-medium text-[#202124]">
                回测结果
              </h1>
              <p className="text-[13px] text-[#5f6368] mt-0.5">
                任务 ID · {backtestId || '—'}
              </p>
            </div>
          </div>

          <button
            onClick={fetchResult}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#dadce0] text-sm font-medium text-[#202124] hover:bg-[#f1f3f4] active:bg-[#e8eaed] transition-colors"
          >
            {Icon.refresh}
            刷新
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl p-5 border border-[#e8eaed] animate-pulse"
                >
                  <div className="h-3 w-16 bg-gray-200 rounded mb-4" />
                  <div className="h-7 w-28 bg-gray-200 rounded" />
                </div>
              ))}
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#e8eaed] animate-pulse">
              <div className="h-4 w-24 bg-gray-200 rounded mb-4" />
              <div className="h-80 bg-gray-100 rounded-lg" />
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-white rounded-2xl p-12 text-center border border-[#e8eaed]">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#fce8e6] text-[#d93025] flex items-center justify-center">
              {Icon.alert}
            </div>
            <h3 className="text-base font-medium text-[#202124] mb-1">
              加载失败
            </h3>
            <p className="text-sm text-[#5f6368] mb-5">{error}</p>
            <button
              onClick={fetchResult}
              className="px-5 py-2 rounded-full bg-[#1a73e8] text-white text-sm font-medium hover:bg-[#1557b0] active:bg-[#174ea6] transition-colors"
            >
              重新加载
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading &&
          !error &&
          result &&
          (!result.equityCurve ||
            (result.equityCurve.snapshots?.length ?? 0) === 0) && (
            <div className="bg-white rounded-2xl p-12 text-center border border-[#e8eaed]">
              <h3 className="text-base font-medium text-[#202124] mb-1">
                暂无回测数据
              </h3>
              <p className="text-sm text-[#5f6368]">
                该回测任务尚未产生权益快照。
              </p>
            </div>
          )}

        {/* Data */}
        {hasData && metrics && result?.equityCurve && (
          <div className="space-y-6">
            {/* 时间区间 */}
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e8f0fe] text-[#1a73e8] font-medium">
                {Icon.clock}
                {fmtDate(metrics.startTs)}
              </span>
              <span className="text-[#9aa0a6]">→</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e8f0fe] text-[#1a73e8] font-medium">
                {fmtDate(metrics.endTs)}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f1f3f4] text-[#5f6368]">
                区间 {metrics.spanDays.toFixed(2)} 天
              </span>
            </div>

            {/* 顶部 KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="初始权益"
                value={fmtMoney(metrics.initialEquity)}
                icon={Icon.wallet}
                sub={`共 ${metrics.snapshotCount} 条快照`}
              />
              <StatCard
                label="最终权益"
                value={fmtMoney(metrics.finalEquity)}
                accent={isProfit ? 'profit' : 'loss'}
                icon={Icon.coins}
                sub={`盈亏 ${fmtSignedMoney(metrics.totalPnl)}`}
              />
              <StatCard
                label="总收益率"
                value={fmtPct(metrics.totalReturnPct)}
                accent={metrics.totalReturnPct >= 0 ? 'profit' : 'loss'}
                icon={Icon.trend}
                sub={
                  metrics.annualReturnPct !== null
                    ? `短区间年化 ${fmtPctSafe(metrics.annualReturnPct)}`
                    : undefined
                }
              />
              <StatCard
                label="年化收益率"
                value={
                  metrics.annualReturnPct !== null
                    ? fmtPctSafe(metrics.annualReturnPct)
                    : '—'
                }
                accent={
                  (metrics.annualReturnPct ?? 0) >= 0 ? 'profit' : 'loss'
                }
                icon={Icon.pie}
                sub={
                  metrics.dailyReturnPct !== null
                    ? `日均 ${fmtPctSafe(metrics.dailyReturnPct)}`
                    : undefined
                }
              />
            </div>

            {/* 净值曲线 */}
            <div className="bg-white rounded-2xl p-6 border border-[#e8eaed] shadow-[0_1px_2px_rgba(60,64,67,0.1),0_1px_3px_1px_rgba(60,64,67,0.06)]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-medium text-[#202124]">
                    净值曲线
                  </h2>
                  <p className="text-[13px] text-[#5f6368] mt-0.5">
                    共 {metrics.snapshotCount} 条快照
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[13px] text-[#5f6368]">
                  <span className="flex items-center gap-1.5">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full"
                      style={{
                        backgroundColor: isProfit ? '#188038' : '#d93025',
                      }}
                    />
                    权益
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block w-3 h-0 border-t border-dashed border-[#1a73e8]" />
                    初始资金
                  </span>
                </div>
              </div>
              <EquityCurveChart curve={result.equityCurve} />
            </div>

            {/* 收益明细 / 风险指标 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SectionCard
                title="收益明细"
                subtitle="已实现 / 未实现盈亏构成"
                icon={Icon.coins}
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                  <MetricItem
                    label="总已实现盈亏"
                    value={fmtMoneySignedSafe(metrics.totalRealizedPnl)}
                    accent={metrics.totalRealizedPnl >= 0 ? 'profit' : 'loss'}
                  />
                  <MetricItem
                    label="多头已实现"
                    value={fmtMoneySignedSafe(metrics.longRealizedPnl)}
                    accent={metrics.longRealizedPnl >= 0 ? 'profit' : 'loss'}
                  />
                  <MetricItem
                    label="空头已实现"
                    value={fmtMoneySignedSafe(metrics.shortRealizedPnl)}
                    accent={metrics.shortRealizedPnl >= 0 ? 'profit' : 'loss'}
                  />
                  <MetricItem
                    label="总未实现盈亏"
                    value={fmtMoneySignedSafe(metrics.totalUnrealizedPnl)}
                    accent={
                      metrics.totalUnrealizedPnl >= 0 ? 'profit' : 'loss'
                    }
                  />
                  <MetricItem
                    label="多头未实现"
                    value={fmtMoneySignedSafe(metrics.longUnrealizedPnl)}
                    accent={
                      metrics.longUnrealizedPnl >= 0 ? 'profit' : 'loss'
                    }
                  />
                  <MetricItem
                    label="空头未实现"
                    value={fmtMoneySignedSafe(metrics.shortUnrealizedPnl)}
                    accent={
                      metrics.shortUnrealizedPnl >= 0 ? 'profit' : 'loss'
                    }
                  />
                  <MetricItem
                    label="总手续费"
                    value={fmtMoneyUnsignedSafe(metrics.totalFee)}
                  />
                  <MetricItem
                    label="总资金费"
                    value={fmtMoneyUnsignedSafe(metrics.totalFundingFee)}
                  />
                </div>
              </SectionCard>

              <SectionCard
                title="风险指标"
                subtitle="回撤 / 波动 / 连续亏损"
                icon={Icon.shield}
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                  <MetricItem
                    label="最大回撤"
                    value={`-${metrics.maxDrawdownPct.toFixed(2)}%`}
                    accent="loss"
                  />
                  <MetricItem
                    label="回撤恢复天数"
                    value={
                      metrics.maxDrawdownRecoveryDays === null
                        ? '—'
                        : metrics.maxDrawdownRecoveryDays === 0
                        ? '当日恢复'
                        : `${metrics.maxDrawdownRecoveryDays} 天`
                    }
                    hint={reasons.recovery}
                    hintTone="warn"
                  />
                  <MetricItem
                    label="年化波动率"
                    value={fmtVolPct(metrics.annualVolatilityPct)}
                    hint={reasons.vol}
                    hintTone="warn"
                  />
                  <MetricItem
                    label="最大连续亏损（已平仓）"
                    value={
                      metrics.closedLossCount === 0 && metrics.closedWinCount > 0
                        ? '0'
                        : fmtIntSafe(metrics.maxConsecutiveLoss)
                    }
                    hint={
                      metrics.closedLossCount === 0 && metrics.closedWinCount > 0
                        ? unrealizedNote
                        : undefined
                    }
                    hintTone="info"
                    accent="warn"
                  />
                  <MetricItem
                    label="权益区间"
                    value={`${fmtCompact(metrics.minEquity)} ~ ${fmtCompact(
                      metrics.maxEquity
                    )}`}
                  />
                  <MetricItem
                    label="快照数"
                    value={String(metrics.snapshotCount)}
                  />
                </div>
              </SectionCard>
            </div>

            {/* 风险调整收益 / 交易统计 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SectionCard
                title="风险调整收益"
                subtitle="Sharpe / Calmar / 收益回撤比"
                icon={Icon.trend}
              >
                <div className="grid grid-cols-3 gap-1">
                  <MetricItem
                    label="夏普比率"
                    value={fmtRatioSafe(metrics.sharpeRatio)}
                    hint={reasons.sharpe}
                    hintTone="warn"
                    accent={
                      (metrics.sharpeRatio ?? 0) >= 1
                        ? 'profit'
                        : (metrics.sharpeRatio ?? 0) < 0
                        ? 'loss'
                        : 'default'
                    }
                  />
                  <MetricItem
                    label="卡玛比率"
                    value={fmtRatioSafe(metrics.calmarRatio)}
                    hint={reasons.calmar}
                    hintTone="warn"
                    accent={
                      (metrics.calmarRatio ?? 0) >= 1
                        ? 'profit'
                        : (metrics.calmarRatio ?? 0) < 0
                        ? 'loss'
                        : 'default'
                    }
                  />
                  <MetricItem
                    label="收益回撤比"
                    value={fmtRatioSafe(metrics.returnDrawdownRatio)}
                    accent={
                      (metrics.returnDrawdownRatio ?? 0) >= 1
                        ? 'profit'
                        : (metrics.returnDrawdownRatio ?? 0) < 0
                        ? 'loss'
                        : 'default'
                    }
                  />
                </div>
              </SectionCard>

              <SectionCard
                title="交易统计（已平仓口径）"
                subtitle="基于已实现盈亏，未含浮亏 · 胜率 / 盈亏比 / 交易次数"
                icon={Icon.swap}
              >
                <div className="grid grid-cols-3 gap-1">
                  <MetricItem
                    label="已平仓胜率"
                    value={
                      metrics.winRatePct !== null
                        ? `${metrics.winRatePct.toFixed(2)}%`
                        : '—'
                    }
                    hint={
                      reasons.winRate ??
                      (metrics.closedTradeCount > 0
                        ? `${metrics.closedWinCount} 胜 / ${metrics.closedLossCount} 负`
                        : undefined)
                    }
                    hintTone={reasons.winRate ? 'warn' : 'info'}
                    accent={
                      (metrics.winRatePct ?? 0) >= 50 ? 'profit' : 'loss'
                    }
                  />
                  <MetricItem
                    label="已平仓盈亏比"
                    value={fmtRatioSafe(metrics.profitFactor)}
                    hint={
                      reasons.profitFactor ??
                      (metrics.closedLossCount === 0 &&
                      metrics.closedWinCount > 0
                        ? '无已平仓亏损，盈亏比为 ∞'
                        : undefined)
                    }
                    hintTone={reasons.profitFactor ? 'warn' : 'info'}
                    accent={
                      (metrics.profitFactor ?? 0) >= 1
                        ? 'profit'
                        : (metrics.profitFactor ?? 0) > 0
                        ? 'loss'
                        : 'default'
                    }
                  />
                  <MetricItem
                    label="交易次数"
                    value={String(metrics.tradeCount)}
                  />
                  <MetricItem
                    label="多头交易"
                    value={String(metrics.longTradeCount)}
                  />
                  <MetricItem
                    label="空头交易"
                    value={String(metrics.shortTradeCount)}
                  />
                  <MetricItem
                    label="总盈亏"
                    value={fmtSignedMoney(metrics.totalPnl)}
                    accent={isProfit ? 'profit' : 'loss'}
                  />
                </div>
              </SectionCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}