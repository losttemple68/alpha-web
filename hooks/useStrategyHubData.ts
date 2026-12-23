/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { StrategyConfigItem, StrategyInstanceListResp, StrategyModelResponse, ViewDataResult } from '@/types/strategy.response.dto';
import { useApiAccountSelector } from './useApiAccountSelector';
import { useStrategy } from './useStrategy';
import { useStrategyInstanceData } from './useStrategyInstanceData';
import { BusinessError } from '@/services/base.service';
import { CreateStrategyInstanceByConfigRequest } from '@/types/strategy.request.dto';
import { showErrorAlert } from '@/lib/toast';
import { BacktestParams } from '@/types/backtest.response.dto';

export function useStrategyHubData(viewMode: string) {
  const {
    list,
    selectedApiId,
    handleAccountChange,
    handleUnbindApi,
    fetchUserAsset,
    handleBindApi,
  } = useApiAccountSelector();
  const { getStrategyModel, getStrategyConfigList, getStrategyConfig, deleteStrategyConfig, createStrategyInstance } = useStrategy();
  const { runningInstances, runningLoading, runningError, fetchRunningStrategies } = useStrategyInstanceData();

  const getStrategyModelRef = useRef(getStrategyModel);
  useEffect(() => {
    getStrategyModelRef.current = getStrategyModel;
  }, [getStrategyModel]);

  const [strategyTemplates, setStrategyTemplates] = useState<StrategyModelResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savedConfigs, setSavedConfigs] = useState<StrategyConfigItem[]>([]);
  const [savedConfigLoading, setSavedConfigLoading] = useState(false);
  const [savedConfigError, setSavedConfigError] = useState('');
  const [configDetailLoading, setConfigDetailLoading] = useState(false);
  const [configDetailError, setConfigDetailError] = useState('');
  // 标记running实例列表是否已经加载
  const [instanceLoaded, setInstanceLoaded] = useState(false);

  // ===== 回测任务状态（新增） =====
  const [backtestList, setBacktestList] = useState<BacktestParams[]>([]);
  const [backtestLoading, setBacktestLoading] = useState(false);
  const [backtestError, setBacktestError] = useState('');
  const [backtestLoaded, setBacktestLoaded] = useState(false);

  const fetchStrategyTemplates = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getStrategyModelRef.current();
      setStrategyTemplates(res.items);
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      showErrorAlert(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStrategyConfigList = useCallback(async (apiId: number) => {
    console.log('fetchStrategyConfigList------------------------')
    try {
      setSavedConfigLoading(true);
      setSavedConfigError('');
      const res = await getStrategyConfigList(apiId);
      setSavedConfigs(res.items);
    } catch (err) {
      const msg = (err as Error).message;
      setSavedConfigError(msg);
      showErrorAlert(msg);
    } finally {
      setSavedConfigLoading(false);
    }
  }, [getStrategyConfigList]);

  // ===== 拉取回测任务列表（新增） =====
  // 说明：当前 useStrategy 未暴露回测接口，这里先留空实现；
  // 后端接口就绪后，把 useStrategy 里的 getBacktestList 解构出来并在此调用即可。
  const fetchBacktestList = useCallback(async (apiId: number) => {
    try {
      setBacktestLoading(true);
      setBacktestError('');
      // TODO: 接入真实接口，例如：
      // const res = await getBacktestList(apiId);
      // setBacktestList(res.items);
      setBacktestList([]); // 暂无接口时返回空列表，保证 Tab 可用
    } catch (err) {
      const msg = (err as Error).message;
      setBacktestError(msg);
      showErrorAlert(msg);
    } finally {
      setBacktestLoading(false);
    }
  }, []);

  // 获取单条策略配置详情
  const fetchStrategyConfig = useCallback(async (configId: string) => {
    try {
      setConfigDetailLoading(true);
      setConfigDetailError('');
      const res = await getStrategyConfig(configId);
      return res;
    } catch (err) {
      const msg = (err as Error).message;
      setConfigDetailError(msg);
      showErrorAlert(msg);
      throw err;
    } finally {
      setConfigDetailLoading(false);
    }
  }, [getStrategyConfig]);

  const handleDeleteSavedStrategy = useCallback(async (configId: string) => {
    try {
      await deleteStrategyConfig(configId);
    } catch (err) {
      // 业务码1：记录不存在，视为成功
      if (err instanceof BusinessError && err.code === 1) {
        // ok
      } else {
        const msg = (err as Error).message;
        showErrorAlert(msg);
        throw err;
      }
    } finally {
      // 有选中账户则刷新列表
      if (selectedApiId) {
        await fetchStrategyConfigList(selectedApiId);
      }
    }
  }, [deleteStrategyConfig, selectedApiId, fetchStrategyConfigList]);

  const handleCreateStrategyInstance = useCallback(async (configId: string, instanceName: string) => {
    try {
      const payload: CreateStrategyInstanceByConfigRequest = {
        configId: configId,
        instanceName: instanceName,
      };
      await createStrategyInstance(payload);
    } catch (err) {
      // 业务码1：记录不存在，视为成功
      if (err instanceof BusinessError && err.code === 1) {
        // ok
      } else {
        const msg = (err as Error).message;
        showErrorAlert(msg);
        throw err;
      }
    }
  }, [createStrategyInstance]);

  const refetchViewData = useCallback(async () => {
    if (!selectedApiId) return;

    switch (viewMode) {
      case 'runningStrategies':
        // 重新拉取运行实例，强制刷新，重置loaded标记
        setInstanceLoaded(false);
        await fetchRunningStrategies(selectedApiId);
        setInstanceLoaded(true);
        break;
      case 'savedStrategies':
        await fetchStrategyConfigList(selectedApiId);
        break;
      case 'backtestTasks':
        // ===== 回测刷新（新增） =====
        setBacktestLoaded(false);
        await fetchBacktestList(selectedApiId);
        setBacktestLoaded(true);
        break;
      case 'historyStrategies':
        break;
      default:
        await fetchStrategyTemplates();
        break;
    }
  }, [viewMode, selectedApiId, fetchRunningStrategies, fetchStrategyConfigList, fetchBacktestList, fetchStrategyTemplates]);

  // 加载策略广场模板
  useEffect(() => {
    fetchStrategyTemplates();
  }, [fetchStrategyTemplates]);

  const prevApiIdRef = useRef<number | null>(null);
  // 切换账户：只刷新已保存策略，重置实例加载标记
  useEffect(() => {
    //console.log('handle account change-------------1')
    const oldVal = prevApiIdRef.current;
    const newVal = selectedApiId;
    const isChanged = !Object.is(oldVal, newVal);
    //console.log('👉进入effect判断：old selectedApiId=', oldVal, 'new selectedApiId=', newVal, 'isChanged=', isChanged);
    prevApiIdRef.current = selectedApiId;
    if (selectedApiId) {
      fetchStrategyConfigList(selectedApiId);
    } else {
      setSavedConfigs([]);
    }
    // 换账户，实例数据失效，下次切到实例页面重新拉
    setInstanceLoaded(false);
    // 换账户，回测数据也失效（新增）
    setBacktestLoaded(false);
    setBacktestList([]);
  }, [selectedApiId, fetchStrategyConfigList]);

  // 仅切换到runningStrategies视图、且有选中账户、未加载过，才拉取实例列表
  useEffect(() => {
    console.log('runningStrategies viewMode change: ', viewMode, "selectedApiId: ", selectedApiId, "instanceLoaded: ", instanceLoaded)
    if (viewMode !== 'runningStrategies') return;
    if (!selectedApiId) return;
    // if (instanceLoaded) return;
    console.log('fetch running strategies')
    fetchRunningStrategies(selectedApiId)
      .then(() => {
        setInstanceLoaded(true);
      });
  }, [viewMode, selectedApiId, instanceLoaded, fetchRunningStrategies]);

  // ===== 切到回测视图时拉取回测列表（新增） =====
  useEffect(() => {
    if (viewMode !== 'backtestTasks') return;
    if (!selectedApiId) return;
    if (backtestLoaded) return;
    console.log('fetch backtest list');
    fetchBacktestList(selectedApiId).then(() => {
      setBacktestLoaded(true);
    });
  }, [viewMode, selectedApiId, backtestLoaded, fetchBacktestList]);

  const getViewData = (): ViewDataResult => {
    switch (viewMode) {
      case 'runningStrategies':
        return {
          type: 'instance',
          item: { instanceList: runningInstances } as StrategyInstanceListResp,
          loading: runningLoading,
          error: runningError,
        };
      case 'backtestTasks':
        // ===== 回测分支（新增），返回 type: 'backtest' =====
        return {
          type: 'backtest',
          items: backtestList,
          loading: backtestLoading,
          error: backtestError,
        } as ViewDataResult;
      case 'historyStrategies':
        return {
          type: 'other',
          items: [],
          loading: false,
        };
      case 'savedStrategies':
        return {
          type: 'saved',
          items: savedConfigs,
          loading: savedConfigLoading,
          error: savedConfigError,
        };
      default:
        return { type: 'template', items: strategyTemplates, loading, error };
    }
  };

  return {
    list,
    selectedApiId,
    handleAccountChange,
    handleUnbindApi,
    fetchUserAsset,
    handleBindApi,
    getViewData,
    fetchStrategyConfig,
    configDetailLoading,
    configDetailError,
    handleDeleteSavedStrategy,
    handleCreateStrategyInstance,
    refetchViewData,
    // 回测相关（新增）
    backtestList,
    backtestLoading,
    backtestError,
    fetchBacktestList,
  };
}