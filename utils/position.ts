/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { OrderUpdateData } from "@/types/order";

/**
 * 格式化数字字符串，科学计数法兼容，保留3位小数
 */
export function formatDecimal(val: string | number | null | undefined): string {
  if (val === null || val === undefined || val === "") return "-";
  const num = Number(val);
  if (Number.isNaN(num)) return "-";
  return num.toFixed(3);
}

/**
 * 格式化时间戳为 MM-DD HH:mm:ss
 */
export function formatTime(ts: number): string {
  if (!ts) return "-";
  return new Date(ts).toLocaleString("zh-CN", {
    month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"
  });
}

/**
 * 从平仓 clientOrderId 反向解析出对应的开仓 clientOrderId
 */
export function getOpenClientIdFromClose(closeClientId: string | null | undefined): string | null {
  if (!closeClientId) return null;
  if (!closeClientId.startsWith("s_close_")) return null;
  const body = closeClientId.replace("s_close_", "");
  const parts = body.split("_");
  const openRawPart = parts.slice(0, -1).join("_");
  return `s_open_${openRawPart}`;
}

/**
 * 根据 id 列表从字典中提取订单，过滤 null
 */
export function pickOrders(
  ids: string[] | undefined,
  dict: Record<string, OrderUpdateData | null> | undefined
): OrderUpdateData[] {
  if (!ids || !dict) return [];
  return ids.map((id) => dict[id]).filter((o): o is OrderUpdateData => Boolean(o));
}

/**
 * 按 openClientId 分组构建 Map (一开多平)
 */
export function buildCloseGroupMap(orders: OrderUpdateData[]): Map<string, OrderUpdateData[]> {
  const map = new Map<string, OrderUpdateData[]>();
  for (const order of orders) {
    const openClientId = getOpenClientIdFromClose(order.clientOrderId);
    if (!openClientId) continue;
    if (!map.has(openClientId)) map.set(openClientId, []);
    map.get(openClientId)!.push(order);
  }
  return map;
}