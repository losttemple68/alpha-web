/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/crypto-strategies/instance/[strategyId]/components/tabs/ProfitTab.tsx
import { useEffect, useState } from "react";
import type { StrategyRiskResp } from "@/types/strategy-instance-response.dto";
import { useStrategyInstance } from "@/hooks/useStrategyInstance";
import { StrategyProfitBaseSchema } from "@/types/profit.dto";

interface Props {
  data: StrategyProfitBaseSchema | null;
  loading: boolean;
  strategyId: string;
}

/* ---------- 工具函数 ---------- */
const fmtNum = (v?: string | number, digits = 2) => {
  if (v === undefined || v === null || v === "") return "--";
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  return n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
};

const fmtPct = (v?: string | number) => {
  if (v === undefined || v === null || v === "") return "--";
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  return `${n > 0 ? "+" : ""}${fmtNum(n)}%`;
};

// 浅色模式下的红绿字体颜色调整，增加对比度
const signClass = (v?: string | number) => {
  const n = Number(v);
  if (Number.isNaN(n) || n === 0) return "text-slate-700";
  return n > 0 ? "text-emerald-600" : "text-rose-600";
};

/* ---------- 骨架屏 ---------- */
function Skeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="h-28 rounded-2xl bg-slate-100 border border-slate-200/60 animate-pulse"
        />
      ))}
    </div>
  );
}

/* ---------- 单张卡片 ---------- */
interface MetricCardProps {
  label: string;
  value: string;
  hint?: string;
  icon?: string;
  accent?: "emerald" | "rose" | "sky" | "amber" | "violet" | "slate";
  valueClass?: string;
  wide?: boolean;
}

// 浅色模式卡片左侧高亮条颜色
const accentBarColor: Record<NonNullable<MetricCardProps["accent"]>, string> = {
  emerald: "bg-emerald-500",
  rose: "bg-rose-500",
  sky: "bg-sky-500",
  amber: "bg-amber-500",
  violet: "bg-violet-500",
  slate: "bg-slate-300",
};

function MetricCard({
  label,
  value,
  hint,
  icon,
  accent = "slate",
  valueClass,
  wide,
}: MetricCardProps) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm
        transition-all duration-300 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5
        ${wide ? "md:col-span-2" : ""}`}
    >
      {/* 左侧彩色高亮条 */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-[4px] ${accentBarColor[accent]} opacity-80 group-hover:opacity-100 transition-opacity`}
      />

      <div className="flex items-start justify-between pl-2">
        <span className="text-[13px] font-medium tracking-wide text-slate-500">
          {label}
        </span>
        {icon && (
          <span className="text-base opacity-70 transition group-hover:opacity-100">
            {icon}
          </span>
        )}
      </div>
      <div
        className={`mt-3 pl-2 font-mono text-2xl font-semibold tabular-nums ${
          valueClass ?? "text-slate-800"
        }`}
      >
        {value}
      </div>
      {hint && <div className="mt-1 pl-2 text-[12px] text-slate-400">{hint}</div>}
    </div>
  );
}

/* ---------- 分组标题 ---------- */
function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4 flex items-end gap-3 px-1">
      <h3 className="text-[15px] font-bold tracking-wide text-slate-800">
        {title}
      </h3>
      <div className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent" />
      {subtitle && (
        <span className="text-[12px] font-medium text-slate-400">{subtitle}</span>
      )}
    </div>
  );
}

/* ---------- 主组件 ---------- */
export default function ProfitTab({ data, loading, strategyId }: Props) {
  const { getStrategyRisk } = useStrategyInstance();
  const [riskData, setRiskData] = useState<StrategyRiskResp | null>(null);

  // 拉取风险数据（用于未实现盈亏/浮亏）
  useEffect(() => {
    if (!strategyId) return;
    let cancelled = false;
    getStrategyRisk(strategyId)
      .then((r) => {
        if (!cancelled) setRiskData(r);
      })
      .catch((err) => {
        console.error("获取策略风险数据失败", err);
      });
    return () => {
      cancelled = true;
    };
  }, [strategyId, getStrategyRisk]);

  if (loading) {
    return (
      <div className="space-y-8 p-1">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
          加载盈亏数据...
        </div>
        <Skeleton />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-20 text-slate-400">
        <span className="text-4xl mb-3">📊</span>
        <p className="text-sm font-medium">暂无盈亏数据</p>
      </div>
    );
  }

  // 未实现盈亏（浮盈为正，浮亏为负）
  const unrealizedPnl = Number(riskData?.totalUnrealizedProfit ?? 0);
  // 有持仓才认为浮盈浮亏有效
  const hasPosition = Boolean(riskData?.hasPosition);

  const dd = Number(data.drawdownRate);
  const mdd = Number(data.maxDrawdownRate);
  const totalPnl = Number(data.totalProfitLoss);

  // 已实现盈亏（不含浮盈浮亏）
  const realizedPnl = totalPnl;

  // 当前资产 = 已实现口径的当前资产 + 未实现盈亏
  const currentAssetWithUnrealized =
    Number(data.currentAsset) + (hasPosition ? unrealizedPnl : 0);

  // 当前盈亏（已实现当前盈亏 + 浮盈浮亏）
  const currentPnlWithUnrealized =
    Number(data.profitLoss) + (hasPosition ? unrealizedPnl : 0);

  // 累计盈亏（含浮盈浮亏）
  const totalPnlWithUnrealized = realizedPnl + (hasPosition ? unrealizedPnl : 0);

  // 净盈亏（扣费后，含浮盈浮亏）
  const netPnl =
    totalPnlWithUnrealized -
    Number(data.totalTradingFee) -
    Number(data.totalFundingFee);

  return (
    <div className="space-y-8 p-1">
      {/* 概览 */}
      <section>
        <SectionTitle title="资产概览" subtitle="Asset Overview" />
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          <MetricCard
            label="初始资金"
            value={fmtNum(data.initialCapital)}
            icon="💰"
            accent="sky"
          />
          <MetricCard
            label="当前资产"
            value={fmtNum(currentAssetWithUnrealized)}
            icon="📈"
            accent="emerald"
            valueClass={signClass(currentAssetWithUnrealized)}
            hint={
              hasPosition
                ? `含浮盈亏: ${fmtNum(unrealizedPnl)}`
                : "无持仓"
            }
          />
          <MetricCard
            label="资产峰值"
            value={fmtNum(data.peakAsset)}
            icon="🚀"
            accent="violet"
          />
          <MetricCard
            label="当前回撤率"
            value={fmtPct(data.drawdownRate)}
            icon="📉"
            accent={dd > 0 ? "rose" : "slate"}
            valueClass={dd > 0 ? "text-rose-600" : "text-slate-700"}
          />
        </div>
      </section>

      {/* 盈亏明细 */}
      <section>
        <SectionTitle title="盈亏明细" subtitle="P&L Breakdown" />
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          <MetricCard
            label="累计盈亏"
            value={fmtNum(totalPnlWithUnrealized)}
            icon="💹"
            accent={totalPnlWithUnrealized >= 0 ? "emerald" : "rose"}
            valueClass={signClass(totalPnlWithUnrealized)}
            hint={`净盈亏(扣费后): ${fmtNum(netPnl)}`}
          />
          <MetricCard
            label="当前盈亏"
            value={fmtNum(currentPnlWithUnrealized)}
            icon="⚡"
            accent={currentPnlWithUnrealized >= 0 ? "emerald" : "rose"}
            valueClass={signClass(currentPnlWithUnrealized)}
            hint={hasPosition ? `含浮盈亏: ${fmtNum(unrealizedPnl)}` : undefined}
          />
          <MetricCard
            label="未实现盈亏"
            value={fmtNum(unrealizedPnl)}
            icon="🌊"
            accent={unrealizedPnl >= 0 ? "emerald" : "rose"}
            valueClass={signClass(unrealizedPnl)}
            hint={hasPosition ? "来自当前持仓" : "无持仓"}
          />
          <MetricCard
            label="累计交易手续费"
            value={fmtNum(data.totalTradingFee)}
            icon="🧾"
            accent="amber"
            valueClass="text-amber-600"
          />
          <MetricCard
            label="累计资金费"
            value={fmtNum(data.totalFundingFee)}
            icon="🏦"
            accent="amber"
            valueClass="text-amber-600"
          />
          <MetricCard
            label="当日交易手续费"
            value={fmtNum(data.tradingFee)}
            icon="🧮"
            accent="slate"
          />
          <MetricCard
            label="当日资金费"
            value={fmtNum(data.fundingFee)}
            icon="💳"
            accent="slate"
          />
        </div>
      </section>

      {/* 回撤 & 成交量 */}
      <section>
        <SectionTitle title="风险与成交" subtitle="Risk & Turnover" />
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          <MetricCard
            label="历史最大回撤率"
            value={fmtPct(data.maxDrawdownRate)}
            icon="⚠️"
            accent="rose"
            valueClass={mdd > 0 ? "text-rose-600" : "text-slate-700"}
          />
          <MetricCard
            label="当日成交额"
            value={fmtNum(data.dailyTurnover)}
            icon="🔁"
            accent="sky"
          />
          <MetricCard
            label="累计成交额"
            value={fmtNum(data.cumulativeTurnover)}
            icon="🌐"
            accent="sky"
            wide
          />
        </div>
      </section>
    </div>
  );
}