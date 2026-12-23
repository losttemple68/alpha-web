/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import * as React from "react";
import { OrderSnapItem } from "@/types/order";
import { OrderSnap } from "@/types/strategy.request.dto";
import { useStrategyInstance } from "@/hooks/useStrategyInstance";

import { buildSnapKey } from "./snap-key";
import { LOG_PREFIX } from "./constants";
import { isOrderSnapItem } from "./type-guards";
import { logRequestError, resolveErrorMessage } from "./error-utils";
import { getCachedSnap, setCachedSnap } from "../tables/snap-cache";

interface Params {
  open: boolean;
  orderSnap?: OrderSnap;
}

/**
 * 封装快照查询的完整逻辑：
 * - 缓存命中作为首屏初值
 * - open 时自动拉取
 * - 关闭时清空 UI 状态（缓存保留）
 * - 提供 retry
 */
export function useOrderSnap({ open, orderSnap }: Params) {
  const { getOrderSnap } = useStrategyInstance();

  const snapKey = orderSnap ? buildSnapKey(orderSnap) : undefined;

  // 有缓存就直接作为初始值，避免首屏闪烁
  const [snap, setSnap] = React.useState<OrderSnapItem | undefined>(() => {
    const cached = snapKey ? getCachedSnap(snapKey) : undefined;
    console.log(`${LOG_PREFIX} init state`, { snapKey, cached: !!cached });
    return cached;
  });
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchSnap = React.useCallback(async () => {
    if (!orderSnap || !snapKey) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getOrderSnap(orderSnap);
      console.log(`${LOG_PREFIX} response raw------------------`);
      let latest: OrderSnapItem | undefined;
      if (Array.isArray(res)) {
        latest = res[0];
      } else if (isOrderSnapItem(res)) {
        latest = res;
      }
      return latest;
    } catch (e) {
      logRequestError("fetch error", { snapKey }, e);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [getOrderSnap, orderSnap, snapKey]);

  React.useEffect(() => {
    console.log(`${LOG_PREFIX} effect run`, { open, orderSnap, snapKey });

    if (!open || !orderSnap || !snapKey) {
      console.log(`${LOG_PREFIX} effect skip (missing open/orderSnap/snapKey)`);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchSnap()
      .then((latest) => {
        //console.log(`${LOG_PREFIX} response`, { snapKey, cancelled, latest });
        if (cancelled) {
          console.log(`${LOG_PREFIX} response ignored (cancelled)`);
          return;
        }
        if (latest) {
          setCachedSnap(snapKey, latest);
          setSnap(latest);
        } else {
          setSnap(undefined);
        }
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(resolveErrorMessage(e));
      });

    return () => {
      console.log(`${LOG_PREFIX} effect cleanup (cancel)`, { snapKey });
      cancelled = true;
    };
  }, [open, orderSnap, snapKey, fetchSnap]);

  // 关闭时清空 UI 状态（缓存保留，下次打开还能命中）
  React.useEffect(() => {
    if (!open) {
      console.log(`${LOG_PREFIX} closed, reset ui state`, { snapKey });
      setSnap(undefined);
      setError(null);
      setLoading(false);
    }
  }, [open, snapKey]);

  /** 手动重试：重新查询（缓存仅作为首屏初值） */
  const retry = React.useCallback(() => {
    console.log(`${LOG_PREFIX} retry clicked`, { orderSnap, snapKey });
    if (!orderSnap || !snapKey) {
      console.log(`${LOG_PREFIX} retry skip (missing orderSnap/snapKey)`);
      return;
    }
    fetchSnap()
      .then((latest) => {
        if (latest) {
          setCachedSnap(snapKey, latest);
          setSnap(latest);
        } else {
          setSnap(undefined);
        }
      })
      .catch((e: unknown) => {
        setError(resolveErrorMessage(e));
      });
  }, [fetchSnap, orderSnap, snapKey]);

  return { snap, loading, error, retry };
}