/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { OrderSnapItem } from "@/types/order";

export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;

// 类型守卫：判断是否是 OrderSnapItem
export function isOrderSnapItem(v: unknown): v is OrderSnapItem {
  return isRecord(v) && typeof v.clientOrderId === "string";
}