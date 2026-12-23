/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useCallback } from 'react';
import { useApiRequest } from "./useApiRequest";
import { StrategyInstanceListResp } from '@/types/strategy.response.dto';
import { strategyInstanceService } from '@/services/crypto/strategy-instance.service';
import { OrderSnap, StrategyLogQuery, StrategyOperateRequest } from '@/types/strategy.request.dto';
import { StrategyLogListResp, StrategyPositionListResp, StrategyRiskResp } from '@/types/strategy-instance-response.dto';
import { OrderSnapItem } from '@/types/order';
import { StrategyProfitDailyListResp, StrategyProfitSummaryResp } from '@/types/profit.dto';

export function useStrategyInstance() {
  const { run } = useApiRequest();

  const getRunningStrategyList = useCallback(
    async (apiId: number): Promise<StrategyInstanceListResp> => {
      return run(() => strategyInstanceService.getRunningStrategyList(apiId));
    },
    [run]
  );

  const strategyInstanceOperate = useCallback(
    async (requst: StrategyOperateRequest): Promise<void> => {
      return run(() => strategyInstanceService.instanceOperate(requst));
    },
    [run]
  );

  const getPositionList = useCallback(
    async (strategyId: string): Promise<StrategyPositionListResp> => {
      return run(() => strategyInstanceService.getPositionList(strategyId));
    },
    [run]
  );

  const getStrategyRisk = useCallback(
    async (strategyId: string): Promise<StrategyRiskResp> => {
      return run(() => strategyInstanceService.getStrategyRisk(strategyId));
    },
    [run]
  );

  const getStrategyProfitSummary = useCallback(
    async (strategyId: string): Promise<StrategyProfitSummaryResp> => {
      return run(() => strategyInstanceService.getStrategyProfitSummary(strategyId));
    },
    [run]
  );

  const getStrategyProfitDailyList = useCallback(
    async (strategyId: string): Promise<StrategyProfitDailyListResp> => {
      return run(() => strategyInstanceService.getStrategyProfitDailyList(strategyId));
    },
    [run]
  );

  const getOrderSnap = useCallback(
    async (order_snap: OrderSnap): Promise<OrderSnapItem> => {
      return run(() => strategyInstanceService.getOrderSnap(order_snap));
    },
    [run]
  );

  const getStrategyLogList = useCallback(
    async (query: StrategyLogQuery): Promise<StrategyLogListResp> => {
      return run(() =>
        strategyInstanceService.getStrategyLogList(
          query.strategyId,
          query.page,
          query.pageSize
        )
      );
    },
    [run]
  );

  return {
    getRunningStrategyList,
    strategyInstanceOperate,
    getPositionList,
    getStrategyRisk,
    getStrategyProfitSummary,
    getStrategyProfitDailyList,
    getOrderSnap,
    getStrategyLogList,
  };
}
