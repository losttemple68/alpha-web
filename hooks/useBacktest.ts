/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { useCallback } from 'react';
import { useApiRequest } from './useApiRequest';
import { backtestService } from '@/services/crypto/backtest.service';
import { BacktestTaskCreateRequest } from '@/types/backtest.request.dto';

export function useBacktest() {
  const { run } = useApiRequest();

  const getBacktestSupportTimeRange = useCallback(
    async () => {
      return run(() => backtestService.getBacktestSupportTimeRange());
    },
    [run]
  );

  const createBacktestTask = useCallback(
    async (data: BacktestTaskCreateRequest) => {
      return run(() => backtestService.createBacktestTask(data));
    },
    [run]
  );
  
  const getBacktestTaskList = useCallback(
    async (apiId: number) => {
    return run(() => backtestService.getBacktestTaskList(apiId));
  }, [run]);

  const deleteBacktestTask = useCallback(
    async (taskId: string) => {
      return run(() => backtestService.deleteBacktestTask(taskId));
    },
    [run]
  );

  const getBacktestResult = useCallback(
    async (taskId: string) => {
      return run(() => backtestService.getBacktestResult(taskId));
    },
    [run]
  );

  return {
    getBacktestSupportTimeRange,
    createBacktestTask,
    getBacktestTaskList,
    getBacktestResult,
    deleteBacktestTask,
  };
}