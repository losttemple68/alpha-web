/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { useState, useMemo, useEffect } from "react";
import { StrategyPositionListResp } from "@/types/strategy-instance-response.dto";
import { OrderUpdateData } from "@/types/order";
import { pickOrders, buildCloseGroupMap } from "@/utils/position";
import { PositionCard } from "./PositionCard";
import { PositionSide } from "@/types/strategy";

interface Props {
  data: StrategyPositionListResp | null;
  loading: boolean;
  positionSide?: PositionSide | string;
}

type TabType =
  | "pending_long" | "pending_short"
  | "active_long" | "active_short"
  | "closed_long" | "closed_short"
  | "canceled_open_long" | "canceled_open_short"
  | "canceled_close_long" | "canceled_close_short";

/** 单条记录：一条开仓单 + 与之关联的平仓单（可能为空） */
interface PairedRecord {
  open: OrderUpdateData;
  closes: OrderUpdateData[];
}

/** 开仓单 + 可选平仓 Map 配对 */
function pairWithCloses(
  openOrders: OrderUpdateData[],
  closeMap?: Map<string, OrderUpdateData[]>
): PairedRecord[] {
  return openOrders.map((open) => {
    const openClientId = open.clientOrderId;
    const closes =
      closeMap && openClientId ? closeMap.get(openClientId) ?? [] : [];
    return { open, closes };
  });
}

/** 无配对：每条订单独立成一条记录 */
function standalone(list: OrderUpdateData[]): PairedRecord[] {
  return list.map((o) => ({ open: o, closes: [] as OrderUpdateData[] }));
}

// 固定列表容器高度
const LIST_FIX_HEIGHT = 650;

export default function PositionListTab({ data, loading, positionSide }: Props) {
  const isBoth =
    !positionSide ||
    positionSide === PositionSide.BOTH ||
    positionSide === "BOTH";

  const isShort =
    positionSide === PositionSide.SHORT || positionSide === "SHORT";

  const defaultTab = useMemo<TabType>(() => {
    if (isBoth) return "pending_long";
    return isShort ? "active_short" : "active_long";
  }, [isBoth, isShort]);

  const [activeTab, setActiveTab] = useState<TabType>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const orders = useMemo(
    () => ({
      pendingLong: pickOrders(data?.pendingLongOpenOrderIds, data?.positionList),
      pendingShort: pickOrders(data?.pendingShortOpenOrderIds, data?.positionList),
      activeLong: pickOrders(data?.longActiveOrderIds, data?.positionList),
      activeShort: pickOrders(data?.shortActiveOrderIds, data?.positionList),
      closedLongOpen: pickOrders(data?.longCloseOpenOrderIds, data?.positionList),
      closedShortOpen: pickOrders(data?.shortCloseOpenOrderIds, data?.positionList),
      canceledLongOpen: pickOrders(data?.canceledLongOpenOrderIds, data?.positionList),
      canceledShortOpen: pickOrders(data?.canceledShortOpenOrderIds, data?.positionList),

      pendingLongClose: pickOrders(data?.pendingLongCloseOrderIds, data?.positionList),
      pendingShortClose: pickOrders(data?.pendingShortCloseOrderIds, data?.positionList),
      closedLongClose: pickOrders(data?.longCloseCloseOrderIds, data?.positionList),
      closedShortClose: pickOrders(data?.shortCloseCloseOrderIds, data?.positionList),
      canceledLongClose: pickOrders(data?.canceledLongCloseOrderIds, data?.positionList),
      canceledShortClose: pickOrders(data?.canceledShortCloseOrderIds, data?.positionList),
    }),
    [data]
  );

  const closeMaps = useMemo(
    () => ({
      pendingLongClose: buildCloseGroupMap(orders.pendingLongClose),
      pendingShortClose: buildCloseGroupMap(orders.pendingShortClose),
      closedLongClose: buildCloseGroupMap(orders.closedLongClose),
      closedShortClose: buildCloseGroupMap(orders.closedShortClose),
    }),
    [orders]
  );

  const pairedLists = useMemo<Record<TabType, PairedRecord[]>>(
    () => ({
      pending_long: standalone(orders.pendingLong),
      pending_short: standalone(orders.pendingShort),

      active_long: pairWithCloses(orders.activeLong, closeMaps.pendingLongClose),
      active_short: pairWithCloses(orders.activeShort, closeMaps.pendingShortClose),

      closed_long: pairWithCloses(orders.closedLongOpen, closeMaps.closedLongClose),
      closed_short: pairWithCloses(orders.closedShortOpen, closeMaps.closedShortClose),

      canceled_open_long: standalone(orders.canceledLongOpen),
      canceled_open_short: standalone(orders.canceledShortOpen),

      canceled_close_long: standalone(orders.canceledLongClose),
      canceled_close_short: standalone(orders.canceledShortClose),
    }),
    [orders, closeMaps]
  );

  const allTabs = useMemo(() => {
    if (isBoth) {
      return [
        { key: "pending_long", label: "多单·待成交开仓", count: orders.pendingLong.length, color: "blue", side: "LONG" },
        { key: "pending_short", label: "空单·待成交开仓", count: orders.pendingShort.length, color: "gray", side: "SHORT" },
        { key: "active_long", label: "多单·持仓中", count: orders.activeLong.length, color: "blue", side: "LONG" },
        { key: "active_short", label: "空单·持仓中", count: orders.activeShort.length, color: "gray", side: "SHORT" },
        { key: "closed_long", label: "多单·已平仓", count: orders.closedLongOpen.length, color: "orange", side: "LONG" },
        { key: "closed_short", label: "空单·已平仓", count: orders.closedShortOpen.length, color: "orange", side: "SHORT" },
        { key: "canceled_open_long", label: "多单·已撤开单", count: orders.canceledLongOpen.length, color: "gray", side: "LONG" },
        { key: "canceled_open_short", label: "空单·已撤开单", count: orders.canceledShortOpen.length, color: "gray", side: "SHORT" },
        { key: "canceled_close_long", label: "多单·已撤平单", count: orders.canceledLongClose.length, color: "gray", side: "LONG" },
        { key: "canceled_close_short", label: "空单·已撤平单", count: orders.canceledShortClose.length, color: "gray", side: "SHORT" },
      ];
    }

    const sideKey = isShort ? "short" : "long";
    const sideLabel = isShort ? "SHORT" : "LONG";
    const pendingCount = isShort ? orders.pendingShort.length : orders.pendingLong.length;
    const activeCount = isShort ? orders.activeShort.length : orders.activeLong.length;
    const closedCount = isShort ? orders.closedShortOpen.length : orders.closedLongOpen.length;
    const canceledOpenCount = isShort ? orders.canceledShortOpen.length : orders.canceledLongOpen.length;
    const canceledCloseCount = isShort ? orders.canceledShortClose.length : orders.canceledLongClose.length;

    return [
      { key: `pending_${sideKey}`, label: "待成交开仓", count: pendingCount, color: isShort ? "gray" : "blue", side: sideLabel },
      { key: `active_${sideKey}`, label: "持仓中", count: activeCount, color: isShort ? "gray" : "blue", side: sideLabel },
      { key: `closed_${sideKey}`, label: "已平仓", count: closedCount, color: "orange", side: sideLabel },
      { key: `canceled_open_${sideKey}`, label: "已撤开单", count: canceledOpenCount, color: "gray", side: sideLabel },
      { key: `canceled_close_${sideKey}`, label: "已撤平单", count: canceledCloseCount, color: "gray", side: sideLabel },
    ];
  }, [isBoth, isShort, orders]);

  const tabs = allTabs;

  const effectiveTab = useMemo(() => {
    return tabs.some((t) => t.key === activeTab) ? activeTab : tabs[0]?.key;
  }, [tabs, activeTab]) as TabType;

  const displayList = pairedLists[effectiveTab];

  const getStatusType = (tab: TabType) => {
    if (tab.startsWith("pending")) return "pending";
    if (tab.startsWith("active")) return "active";
    if (tab.startsWith("closed")) return "closed";
    return "canceled";
  };
  const currentStatus = getStatusType(effectiveTab);
  const isClosedTab = effectiveTab.startsWith("closed");
  const showSideTag = isBoth;

  const getChipClasses = (color: string, isSelected: boolean) => {
    if (isSelected) {
      if (color === "blue") return "bg-[#e8f0fe] text-[#0b57d0]";
      if (color === "orange") return "bg-[#fef7e0] text-[#b06000]";
      return "bg-[#e8eaed] text-[#3c4043]";
    }
    return "bg-transparent text-[#444746] hover:bg-[#f1f3f4] active:bg-[#e8eaed]";
  };

  const getBadgeClasses = (color: string, isSelected: boolean) => {
    if (isSelected) {
      if (color === "blue") return "bg-[#0b57d0] text-white";
      if (color === "orange") return "bg-[#b06000] text-white";
      return "bg-[#5f6368] text-white";
    }
    if (color === "blue") return "bg-[#e8f0fe] text-[#0b57d0]";
    if (color === "orange") return "bg-[#fef7e0] text-[#b06000]";
    return "bg-[#f1f3f4] text-[#5f6368]";
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      {/* Filter Chips */}
      <div
        role="tablist"
        aria-label="持仓状态筛选"
        className="hide-scrollbar -mx-1 flex min-w-0 gap-2 overflow-x-auto whitespace-nowrap px-1 pb-1"
      >
        {tabs.map((tab) => {
          const isSelected = effectiveTab === tab.key;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.key as TabType)}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#0b57d0]/40 ${getChipClasses(
                tab.color,
                isSelected
              )} ${isSelected ? "border-transparent" : "border-[#dadce0]"}`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${getBadgeClasses(
                  tab.color,
                  isSelected
                )}`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 固定高度列表容器 */}
      <div
        className="hide-scrollbar w-full min-w-0 space-y-3 overflow-y-auto overflow-x-hidden pr-1"
        style={{ height: LIST_FIX_HEIGHT }}
      >
        {displayList.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#dadce0] bg-[#f8f9fa] text-[#80868b]">
            <span className="text-sm">暂无记录</span>
            <span className="text-xs text-[#9aa0a6]">切换上方筛选查看其他状态</span>
          </div>
        ) : (
          displayList.map((pair) => (
            <PositionCard
              key={pair.open.orderId}
              open={pair.open}
              closes={pair.closes}
              statusType={currentStatus}
              isClosedTab={isClosedTab}
              showSideTag={showSideTag}
            />
          ))
        )}
      </div>
    </div>
  );
}