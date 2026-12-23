/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { memo, useCallback, useState } from "react";
import { OrderOperateType, OrderUpdateData } from "@/types/order";
import { OrderSnap } from "@/types/strategy.request.dto";
import { OrderCard } from "./OrderCard";
import { OrderSnapDialog } from "../order-snap-dialog/order-snap-dialog";
import { OrderStatus } from "@/types/common_enum";

interface Props {
  open: OrderUpdateData;
  closes: OrderUpdateData[];
  statusType: "pending" | "active" | "closed" | "canceled";
  isClosedTab: boolean;
  showSideTag: boolean;
}

/** 判断一条订单是否仍处于"待成交/挂单中" */
function isPendingOrder(order: OrderUpdateData): boolean {
  return (
    order.orderStatus === OrderStatus.NEW ||
    order.orderStatus === OrderStatus.PARTIALLY_FILLED
  );
}

/** 判断一组平仓单是否"全部已成交" */
function isAllFilled(closes: OrderUpdateData[]): boolean {
  return (
    closes.length > 0 &&
    closes.every((c) => c.orderStatus === OrderStatus.FILLED)
  );
}

function buildOrderSnap(order: OrderUpdateData): OrderSnap | undefined {
  if (!order.clientOrderId) return undefined;

  const isCloseOrder = order.isClose;
  const isCanceled =
    order.orderStatus === OrderStatus.CANCELED ||
    order.orderStatus === OrderStatus.EXPIRED ||
    order.orderStatus === OrderStatus.EXPIRED_IN_MATCH;

  let operateType: OrderOperateType;
  if (isCanceled) {
    operateType = OrderOperateType.CANCEL;
  } else if (isCloseOrder) {
    operateType = OrderOperateType.CLOSE;
  } else {
    operateType = OrderOperateType.OPEN;
  }

  return { clientOrderId: order.clientOrderId, operateType };
}

export const PositionCard = memo(function PositionCard({
  open,
  closes,
  statusType,
  isClosedTab,
  showSideTag,
}: Props) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeSnap, setActiveSnap] = useState<OrderSnap | undefined>(undefined);

  const handleOpenSnap = useCallback((order: OrderUpdateData) => {
    const snap = buildOrderSnap(order);
    if (!snap) return;
    setActiveSnap(snap);
    setDialogOpen(true);
  }, []);

  const handleCloseDialog = useCallback(() => {
    setDialogOpen(false);
    setActiveSnap(undefined);
  }, []);

  const isActive = statusType === "active";
  const isClosed = statusType === "closed";

  // ── 右栏（平仓）状态判定：按平仓单自身状态 + tab 语义区分 ──────────
  const hasPendingClose = closes.some(isPendingOrder);
  const allFilledClose = isAllFilled(closes);

  let leftTitle = "";
  let rightTitle = "";
  let leftClass = "";
  let rightClass = "";

  // 左栏（开仓）标题/样式
  if (isActive) {
    leftTitle = "持仓开仓";
    leftClass = "rounded-2xl bg-white border border-[#e8eaed] p-2";
  } else if (isClosed) {
    leftTitle = "开仓记录";
    leftClass = "rounded-2xl bg-[#f8f9fa] border border-[#e8eaed] p-2";
  }

  // 右栏（平仓）标题/样式 —— 关键改动：三档独立样式
  if (closes.length > 0) {
    if (hasPendingClose) {
      // 档1：存在待成交平仓单 → 暖黄色（持仓中 tab 的待成交委托）
      rightTitle = "待成交平仓委托";
      rightClass = "rounded-2xl bg-[#fff7e8] border border-[#ffe6c2] p-2";
    } else if (isClosed && allFilledClose) {
      // 档2：已平仓 tab 且平仓单全部成交 → 绿色系「已成交平仓记录」
      rightTitle = "已成交平仓记录";
      rightClass = "rounded-2xl bg-[#eefaf1] border border-[#c6ecd2] p-2";
    } else if (allFilledClose) {
      // 档3：持仓中 tab 里平仓单已成交（非已平仓 tab）→ 白色
      rightTitle = "已成交平仓记录";
      rightClass = "rounded-2xl bg-white border border-[#e8eaed] p-2";
    } else {
      // 兜底：已撤/过期等
      rightTitle = "平仓记录";
      rightClass = "rounded-2xl bg-[#f8f9fa] border border-[#e8eaed] p-2";
    }
  } else {
    rightClass = "";
  }

  return (
    <>
      <div
        className="
          flex flex-col gap-2.5 rounded-3xl bg-white p-2.5 ring-1 ring-[#e8eaed]
          md:flex-row md:items-stretch
          md:h-60 md:min-h-60 md:max-h-60
          contain-[layout]
        "
      >
        {/* 左栏：开仓 */}
        <div
          className={`flex min-w-0 flex-col md:w-1/2 md:shrink-0 h-full ${leftClass}`}
        >
          {leftTitle && (
            <div className="text-xs font-medium text-[#5f6368] mb-2">
              {leftTitle}
            </div>
          )}
          <div className="h-full overflow-y-auto pr-1 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-gray-300">
            <OrderCard
              order={open}
              isClosed={isClosedTab}
              showSideTag={showSideTag}
              statusType={statusType}
              onClick={handleOpenSnap}
            />
          </div>
        </div>

        {/* 右栏：平仓 */}
        <div
          className={`flex min-w-0 flex-col md:w-1/2 md:shrink-0 h-full ${rightClass}`}
        >
          {closes.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-[#dadce0] bg-white/60 text-xs text-[#9aa0a6]">
              暂无关联平仓订单
            </div>
          ) : (
            <div className="flex flex-col h-full">
              {rightTitle && (
                <div className="text-xs font-medium text-[#5f6368] mb-2">
                  {rightTitle}
                </div>
              )}
              <div className="flex flex-col gap-2.5 flex-1 overflow-y-auto pr-1 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-gray-300">
                {closes.map((close) => (
                  <OrderCard
                    key={close.orderId}
                    order={close}
                    isClosed={isClosedTab}
                    showSideTag={showSideTag}
                    statusType={statusType}
                    onClick={handleOpenSnap}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <OrderSnapDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        orderSnap={activeSnap}
      />
    </>
  );
});