/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import type { OrderSnapItem } from "@/types/order";

interface CacheEntry {
  data: OrderSnapItem;
  expiresAt: number;
}

/** 默认 TTL：30 分钟。快照会随网格重建/成交变化，不宜存太久 */
const DEFAULT_TTL_MS = 30 * 60 * 1000;

/** 容量上限：超出后淘汰最旧条目，防止无限膨胀 */
const MAX_ENTRIES = 50;

const cache = new Map<string, CacheEntry>();

/** 读取：命中且未过期才返回；过期则删掉并返回 undefined */
export function getCachedSnap(key: string, now = Date.now()): OrderSnapItem | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;

  if (entry.expiresAt <= now) {
    cache.delete(key);
    return undefined;
  }

  // LRU：命中后移到末尾（Map 保持插入顺序，重新 set 即移到末尾）
  cache.delete(key);
  cache.set(key, entry);
  return entry.data;
}

/** 写入：带 TTL；超容量时淘汰最旧的条目 */
export function setCachedSnap(
  key: string,
  data: OrderSnapItem,
  ttlMs = DEFAULT_TTL_MS
): void {
  // 已存在先删，保证 LRU 顺序正确
  cache.delete(key);

  // 超容量：从最旧开始淘汰，直到低于上限
  while (cache.size >= MAX_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey === undefined) break;
    cache.delete(oldestKey);
  }

  cache.set(key, {
    data,
    expiresAt: Date.now() + ttlMs,
  });
}

/** 主动删除（重试时用） */
export function deleteCachedSnap(key: string): void {
  cache.delete(key);
}

/** 清空（如登出、切换账户时可调） */
export function clearSnapCache(): void {
  cache.clear();
}