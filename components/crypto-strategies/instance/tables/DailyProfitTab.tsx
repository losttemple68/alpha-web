/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// components/crypto-strategies/instance/tables/DailyProfitTab.tsx
'use client';

import { useMemo, useState } from 'react';
import ProfitLineChart from '../charts/ProfitLineChart';
import { StrategyProfitDailyListResp, StrategyProfitDailySchema } from '@/types/profit.dto';
type MetricKey = 'profitLoss' | 'dailyTurnover' | 'tradingFee' | 'fundingFee';

const METRICS: { key: MetricKey; label: string }[] = [
  { key: 'profitLoss', label: '当日盈亏' },
  { key: 'dailyTurnover', label: '当日成交额' },
  { key: 'tradingFee', label: '当日手续费' },
  { key: 'fundingFee', label: '当日资金费' },
];

const toNum = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const money = (v: number) =>
  v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '-' : ''}${money(Math.abs(v))}`;

const toneClass = (v: number) =>
  v > 0 ? 'text-[#1e8e3e]' : v < 0 ? 'text-[#d93025]' : 'text-[#5f6368]';

function SummaryCard({
  label,
  value,
  tone = 'default',
  hint,
}: {
  label: string;
  value: string;
  tone?: 'default' | 'profit' | 'loss';
  hint?: string;
}) {
  const cls =
    tone === 'profit' ? 'text-[#1e8e3e]' : tone === 'loss' ? 'text-[#d93025]' : 'text-[#1f1f1f]';
  return (
    <div className="rounded-2xl border border-[#e8eaed] bg-white px-4 py-3">
      <div className="text-xs text-[#5f6368]">{label}</div>
      <div className={`mt-1 text-lg font-medium tabular-nums ${cls}`}>{value}</div>
      {hint && <div className="mt-0.5 text-[11px] text-[#80868b]">{hint}</div>}
    </div>
  );
}

export default function DailyProfitTab({
  data,
  loading,
}: {
  data: StrategyProfitDailyListResp | null;
  loading: boolean;
}) {
  const [metric, setMetric] = useState<MetricKey>('profitLoss');

  // ✅ 关键修复：接口返回的是 profitList（驼峰），不是 profit_list
  const rows = useMemo<StrategyProfitDailySchema[]>(() => {
    const list = data?.profitList ?? [];
    return [...list].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [data]);

  const tableRows = useMemo(() => [...rows].reverse(), [rows]);

  const summary = useMemo(() => {
    const totalProfit = rows.reduce((s, r) => s + toNum(r.profitLoss), 0);
    const totalTradingFee = rows.reduce((s, r) => s + toNum(r.tradingFee), 0);
    const totalFundingFee = rows.reduce((s, r) => s + toNum(r.fundingFee), 0);
    const totalTurnover = rows.reduce((s, r) => s + toNum(r.dailyTurnover), 0);
    const winDays = rows.filter((r) => toNum(r.profitLoss) > 0).length;
    return {
      totalProfit,
      totalTradingFee,
      totalFundingFee,
      totalTurnover,
      days: rows.length,
      winRate: rows.length ? (winDays / rows.length) * 100 : 0,
    };
  }, [rows]);

  const points = useMemo(
    () => rows.map((r) => ({ date: r.date, value: toNum(r[metric]) })),
    [rows, metric],
  );

  // ✅ loading 且还没有任何数据时才显示 spinner；有数据就先渲染
  if (loading && rows.length === 0) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-[#e8eaed] border-t-[#0b57d0]" />
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="flex min-h-60 items-center justify-center text-sm text-[#5f6368]">
        暂无每日盈亏数据
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 汇总 */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          label="累计盈亏"
          value={signed(summary.totalProfit)}
          tone={summary.totalProfit > 0 ? 'profit' : summary.totalProfit < 0 ? 'loss' : 'default'}
          hint={`共 ${summary.days} 个交易日`}
        />
        <SummaryCard label="累计手续费" value={money(summary.totalTradingFee)} />
        <SummaryCard
          label="累计资金费"
          value={signed(summary.totalFundingFee)}
          tone={summary.totalFundingFee > 0 ? 'profit' : summary.totalFundingFee < 0 ? 'loss' : 'default'}
        />
        <SummaryCard
          label="累计成交额"
          value={money(summary.totalTurnover)}
          hint={`盈利天数占比 ${summary.winRate.toFixed(1)}%`}
        />
      </div>

      {/* 曲线 */}
      <div className="rounded-2xl border border-[#e8eaed] bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-medium text-[#1f1f1f]">走势曲线</h3>
          <div role="tablist" aria-label="指标切换" className="flex flex-wrap gap-1 rounded-full bg-[#f1f3f4] p-1">
            {METRICS.map((m) => {
              const active = metric === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMetric(m.key)}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-[color,background-color,box-shadow] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#0b57d0]/40 ${
                    active
                      ? 'bg-white text-[#0b57d0] shadow-[0_1px_2px_0_rgba(60,64,67,0.3),0_1px_3px_1px_rgba(60,64,67,0.15)]'
                      : 'text-[#444746] hover:bg-[#e8eaed] active:bg-[#dfe1e5]'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
        <ProfitLineChart points={points} height={300} valueFormatter={money} />
      </div>

      {/* 明细表格 */}
      <div className="overflow-hidden rounded-2xl border border-[#e8eaed]">
        <div className="max-h-105 overflow-auto">
          <table className="w-full min-w-160 border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-[#f8f9fa]">
              <tr>
                {['日期', '当日盈亏', '当日成交额', '当日手续费', '当日资金费'].map((h) => (
                  <th
                    key={h}
                    className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium text-[#5f6368]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((r) => {
                const pl = toNum(r.profitLoss);
                const ff = toNum(r.fundingFee);
                return (
                  <tr
                    key={r.date}
                    className="border-t border-[#f1f3f4] transition-colors hover:bg-[#f8f9fa]"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-[#1f1f1f]">{r.date.slice(0, 10)}</td>
                    <td className={`whitespace-nowrap px-4 py-3 tabular-nums ${toneClass(pl)}`}>
                      {signed(pl)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[#444746]">
                      {money(toNum(r.dailyTurnover))}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[#444746]">
                      {money(toNum(r.tradingFee))}
                    </td>
                    <td className={`whitespace-nowrap px-4 py-3 tabular-nums ${toneClass(ff)}`}>
                      {signed(ff)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}