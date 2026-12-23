/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { StrategyRunningMetaBase, StrategyInstanceListResp } from '@/types/strategy.response.dto';
import { useStrategyInstance } from './useStrategyInstance';
import { showErrorAlert } from '@/lib/toast';
import { StrategyOperateAction, StrategyOperateRequest } from '@/types/strategy.request.dto';


export function useStrategyInstanceData() {
  const { getRunningStrategyList, strategyInstanceOperate } = useStrategyInstance();

  const getRunningStrategyListRef = useRef(getRunningStrategyList);
  useEffect(() => {
    getRunningStrategyListRef.current = getRunningStrategyList;
  }, [getRunningStrategyList]);

  const [runningInstances, setRunningInstances] = useState<StrategyRunningMetaBase[]>([]);
  const [runningLoading, setRunningLoading] = useState(false);
  const [runningError, setRunningError] = useState('');

  const fetchRunningStrategies = useCallback(async (apiId: number) => {
    try {
      console.log('fetchRunningStrategies------------1:', apiId);
      setRunningLoading(true);
      setRunningError('');
      const res: StrategyInstanceListResp = await getRunningStrategyListRef.current(apiId);
      setRunningInstances(res.instanceList);
    } catch (err) {
      const msg = (err as Error).message;
      setRunningError(msg);
      showErrorAlert(msg);
    } finally {
      setRunningLoading(false);
    }
  }, []);

  const startInstance = useCallback(async (strategyId: string) => {
    try {
      setRunningLoading(true);
      setRunningError('');
      const req: StrategyOperateRequest = {
        strategyId,
        operate: StrategyOperateAction.START,
      };
      await strategyInstanceOperate(req);
    } catch (err) {
      const msg = (err as Error).message;
      setRunningError(msg);
      showErrorAlert(msg);
    } finally {
      setRunningLoading(false);
    }
  }, [strategyInstanceOperate]);

  const pauseInstance = useCallback(async (strategyId: string) => {
    try {
      setRunningLoading(true);
      setRunningError('');
      const req: StrategyOperateRequest = {
        strategyId,
        operate: StrategyOperateAction.PAUSE,
      };
      await strategyInstanceOperate(req);
    } catch (err) {
      const msg = (err as Error).message;
      setRunningError(msg);
      showErrorAlert(msg);
    } finally {
      setRunningLoading(false);
    }
  }, [strategyInstanceOperate]);

  const stopInstance = useCallback(async (strategyId: string) => {
    try {
      setRunningLoading(true);
      setRunningError('');
      const req: StrategyOperateRequest = {
        strategyId,
        operate: StrategyOperateAction.STOP,
      };
      await strategyInstanceOperate(req);
    } catch (err) {
      const msg = (err as Error).message;
      setRunningError(msg);
      showErrorAlert(msg);
    } finally {
      setRunningLoading(false);
    }
  }, [strategyInstanceOperate]);

  const unbindInstance = useCallback(async (strategyId: string) => {
      try {
        setRunningLoading(true);
        setRunningError('');
        const req: StrategyOperateRequest = {
          strategyId,
          operate: StrategyOperateAction.UNBIND,
        };
        await strategyInstanceOperate(req);
      } catch (err) {
        const msg = (err as Error).message;
        setRunningError(msg);
        showErrorAlert(msg);
      } finally {
        setRunningLoading(false);
      }
    }, [strategyInstanceOperate]);

  return {
    runningInstances,
    runningLoading,
    runningError,
    fetchRunningStrategies,
    startInstance,
    pauseInstance,
    stopInstance,
    unbindInstance,
  };
}
