/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/crypto-strategies/instance/[strategyId]/components/tabs/RiskTab.tsx
import { ProductType } from "@/types/strategy";
import { StrategyRiskResp } from "@/types/strategy-instance-response.dto";


interface Props {
  data: StrategyRiskResp | null;
  loading: boolean;
  /** 产品类型：SPOT / USDT_FUTURES */
  productType?: ProductType;
  /** 初始资金（后端 Decimal 字符串） */
  initialCapital?: string | number;
}

function fmt(n: number | string | undefined | null, digits = 2): string {
  if (n === undefined || n === null || n === "") return "0";
  const num = Number(n);
  if (Number.isNaN(num)) return "0";
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

function MetricCard({
  label,
  value,
  valueClass = "",
}: {
  label: string;
  value: string | number;
  valueClass?: string;
}) {
  return (
    <div className="border p-4 rounded-lg">
      <div className="text-gray-500 text-sm">{label}</div>
      <div className={`font-medium ${valueClass}`}>{value}</div>
    </div>
  );
}

export default function RiskTab({
  data,
  loading,
  productType,
  initialCapital,
}: Props) {
  if (loading) return <div className="py-10 text-center">加载风险数据...</div>;
  if (!data) return <div>暂无风险数据</div>;

  // ✅ 用 ProductType.SPOT 判断现货
  const isSpot = productType === ProductType.SPOT;

  const initCapitalNum = Number(initialCapital ?? 0) || 0;

  // 现货：已投入资金 / 可用资金 / 占用率
  const invested = Number(data.longNotional ?? 0);
  const available = Math.max(initCapitalNum - invested, 0);
  const occupancy =
    initCapitalNum > 0 ? Math.min((invested / initCapitalNum) * 100, 100) : 0;

  const riskLevel =
    occupancy >= 95
      ? { label: "高", cls: "text-red-600" }
      : occupancy >= 80
      ? { label: "中", cls: "text-amber-600" }
      : { label: "低", cls: "text-green-600" };

  // ── 现货视图 ──────────────────────────────────────────────
  if (isSpot) {
    return (
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-xs text-green-700">
          现货模式无杠杆、无强平风险。以下展示资金占用与持仓敞口。
        </div>

        {/* 持仓概览 */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <MetricCard label="交易对" value={data.symbol} />
          <MetricCard label="持仓数量" value={fmt(data.longQty, 6)} />
          <MetricCard label="净持仓数量" value={fmt(data.netQty, 6)} />
          <MetricCard label="持仓名义价值" value={fmt(data.totalNotional)} />
          <MetricCard
            label="未实现盈亏"
            value={fmt(data.totalUnrealizedProfit)}
            valueClass={
              Number(data.totalUnrealizedProfit) >= 0
                ? "text-green-600"
                : "text-red-600"
            }
          />
          <MetricCard
            label="存在有效仓位"
            value={data.hasPosition ? "是" : "否"}
          />
        </div>

        {/* 资金占用 */}
        <div className="border p-4 rounded-lg">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium">资金占用</span>
            <span className={`text-xs font-semibold ${riskLevel.cls}`}>
              风险等级：{riskLevel.label}
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <MetricCard label="初始资金" value={fmt(initCapitalNum)} />
            <MetricCard label="已投入资金" value={fmt(invested)} />
            <MetricCard label="可用资金" value={fmt(available)} />
            <MetricCard
              label="资金占用率"
              value={`${occupancy.toFixed(1)}%`}
            />
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full transition-all ${
                occupancy >= 95
                  ? "bg-red-600"
                  : occupancy >= 80
                  ? "bg-amber-500"
                  : "bg-green-600"
              }`}
              style={{ width: `${occupancy}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  // ── 合约视图（保留原字段） ─────────────────────────────
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <MetricCard label="交易对" value={data.symbol} />
      <MetricCard label="保证金币种" value={data.marginAsset} />
      <MetricCard label="多仓数量" value={data.longQty} />
      <MetricCard label="空仓数量" value={data.shortQty} />
      <MetricCard label="净持仓数量" value={data.netQty} />
      <MetricCard label="多仓名义价值" value={data.longNotional} />
      <MetricCard label="空仓名义价值" value={data.shortNotional} />
      <MetricCard label="总名义价值" value={data.totalNotional} />
      <MetricCard label="净名义价值" value={data.netNotional} />
      <MetricCard
        label="未实现盈亏"
        value={data.totalUnrealizedProfit}
        valueClass={
          Number(data.totalUnrealizedProfit) >= 0
            ? "text-green-600"
            : "text-red-600"
        }
      />
      <MetricCard label="占用初始保证金" value={data.totalInitialMargin} />
      <MetricCard label="维持保证金" value={data.totalMaintMargin} />
      <MetricCard label="是否对冲" value={data.isHedged ? "是" : "否"} />
      <MetricCard label="存在有效仓位" value={data.hasPosition ? "是" : "否"} />
    </div>
  );
}