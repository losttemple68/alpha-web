/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { memo } from "react";
import { OrderUpdateData } from "@/types/order";
import { formatDecimal, formatTime } from "@/utils/position";
import { InfoItem } from "./InfoItem";

interface Props {
  order: OrderUpdateData;
  isClosed: boolean;
  /** 订单状态类型，用于动态调整文案 */
  statusType?: "pending" | "active" | "closed" | "canceled" | string;
  className?: string;
  showSideTag?: boolean;
  /** 点击卡片时回调，由父组件决定是否打开快照弹窗；不传则为纯展示卡片 */
  onClick?: (order: OrderUpdateData) => void;
}

export const OrderCard = memo(function OrderCard({
  order,
  isClosed,
  statusType,
  className = "",
  showSideTag,
  onClick,
}: Props) {
  const pnlNum = Number(order.realizedPnl);
  const isLong = order.positionSide === "LONG";
  const interactive = Boolean(onClick);

  const sideChip = isLong
    ? "bg-[#e6f4ea] text-[#1e8e3e]"
    : "bg-[#fce8e6] text-[#d93025]";

  const pnlColor =
    pnlNum > 0 ? "text-[#1e8e3e]" : pnlNum < 0 ? "text-[#d93025]" : "text-[#5f6368]";

  // 判断是否没有实际成交量（或者状态是待成交/已撤）
  const executedNum = Number(order.executedQty || order.fillQty || 0);
  const isNotFilled = executedNum === 0 || statusType === "pending" || statusType === "canceled";
  
  // 动态计算均价文案：未成交/待成交/已撤 -> 委托均价；有成交 -> 成交均价
  const avgPriceLabel = isNotFilled ? "委托均价" : "成交均价";

  return (
    <div
      onClick={interactive ? () => onClick!(order) : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick!(order);
              }
            }
          : undefined
      }
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : -1}
      className={`flex w-full min-w-0 flex-col overflow-hidden rounded-2xl bg-white p-4 [layout_paint] transition-shadow duration-200 [@media(hover:hover)]:hover:shadow-[0_1px_3px_0_rgba(60,64,67,0.3),0_4px_8px_3px_rgba(60,64,67,0.12)] ${interactive ? "cursor-pointer" : ""} ${className}`}
    >
      {/* 头部：方向 + 类型 + 订单号 */}
      <div className="mb-3 flex min-w-0 items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2">
            {showSideTag && (
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-wide ${sideChip}`}>
                {order.positionSide}
              </span>
            )}
            <span className="min-w-0 truncate text-sm font-medium text-[#1f1f1f]">
              {order.orderType}
            </span>
          </div>
          {/* 订单号行：clientOrderId 取消 truncate 完整展示，orderId 保持截断 */}
          <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-[#9aa0a6]">
            <span
              className="shrink-0 break-all"
              title={order.clientOrderId || ""}
            >
              {order.clientOrderId || "-"}
            </span>
            <span className="shrink-0 text-[#dadce0]">·</span>
            <span
              className="min-w-0 flex-1 truncate"
              title={order.orderId}
            >
              {order.orderId}
            </span>
          </div>
        </div>

        {/* 已实现盈亏：固定宽度，防止数字变化导致横向回流 */}
        <div className="flex w-24 shrink-0 flex-col items-end">
          <span className="text-[10px] uppercase tracking-wide text-[#9aa0a6]">已实现盈亏</span>
          <span className={`w-full truncate text-right text-sm font-semibold tabular-nums ${pnlColor}`}>
            {formatDecimal(order.realizedPnl)}
          </span>
        </div>
      </div>

      {/* 数据网格：每列 minmax(0,1fr)，防止长数字撑破列 */}
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-4 gap-y-2.5 border-t border-[#f1f3f4] pt-3">
        <InfoItem label="时间" value={formatTime(order.tradeTime)} />
        <InfoItem label="挂单价" value={formatDecimal(order.orderPrice)} />
        {/* 动态文案：委托均价 / 成交均价 */}
        <InfoItem label={avgPriceLabel} value={formatDecimal(order.avgFillPrice)} highlight />
        <InfoItem label="挂单量" value={formatDecimal(order.orderQty)} />
        <InfoItem
          label="手续费"
          value={`${formatDecimal(order.tradeFee)} ${order.feeCurrency ?? ""}`}
        />
        <InfoItem
          label="成交量"
          value={formatDecimal(order.executedQty || order.fillQty)}
          highlight
        />
      </div>
    </div>
  );
});