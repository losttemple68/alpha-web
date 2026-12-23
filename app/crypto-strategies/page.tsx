/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useState } from 'react';
import { Grid } from 'lucide-react';
import { ControlBar } from '@/components/crypto-strategies/ControlBar';
import { ApiAccountSelector } from '@/components/crypto-strategies/ApiAccountSelector';
import { StrategyHubContentView } from '@/components/crypto-strategies/StrategyHubContentView';
import { useStrategyHubData } from '@/hooks/useStrategyHubData';
import { useRouter } from 'next/navigation';
import { PAGE_ROUTES } from '@/config/routes';
import { ViewMode, VIEW_CONFIG_MAP } from '@/app/crypto-strategies/strategy.config';
import { StrategyConfigResponse, StrategyRunningMetaBase } from '@/types/strategy.response.dto';
import { StrategyConfigDetailDialog } from '@/components/crypto-strategies/config/detail/StrategyConfigDetailDialog';
import { useStrategyInstanceData } from '@/hooks/useStrategyInstanceData';
import { InstanceActionType } from '@/types/strategy';
import { showErrorAlert } from '@/lib/toast';

export default function CryptoStrategyHub() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>('strategySquare');
  const {
    list,
    selectedApiId,
    handleAccountChange,
    handleUnbindApi,
    fetchUserAsset,
    handleBindApi,
    getViewData,
    fetchStrategyConfig,
    handleDeleteSavedStrategy,
    handleCreateStrategyInstance,
    refetchViewData
  } = useStrategyHubData(viewMode);
  const {
    startInstance,
    pauseInstance,
    stopInstance,
    unbindInstance,
  } = useStrategyInstanceData();
  const viewData = getViewData();
  const cfg = VIEW_CONFIG_MAP[viewMode];
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [detailDialogData, setDetailDialogData] = useState<StrategyConfigResponse | null>(null);

  const handleCreateStrategyConfig = () => {
    if (!selectedApiId) {
      showErrorAlert('请先选择一个 API 账户');
      return;
    }
    console.log('创建策略------------');
    router.push(PAGE_ROUTES.CREATE_STRATEGY);
  };

  const handleOpenConfigDetail = async (configId: string) => {
    try {
      const rawRes = await fetchStrategyConfig(configId);
      if (!rawRes) {
        throw new Error('未找到该策略');
      }
      setDetailDialogData(rawRes);
      setDetailDialogOpen(true);
    } catch (error) {
      console.error('获取策略详情失败', error);
    }
  };

  const handleEditSavedStrategy = (configId: string) => {
    console.debug('[handleEditSavedStrategy] 点击编辑按钮，configId=', configId);
    const targetUrl = PAGE_ROUTES.STRATEGY_CONFIG_EDIT(configId);
    console.log('[handleEditSavedStrategy] targetUrl =', targetUrl);
    router.push(targetUrl);
  };

  const handleStartSavedStrategy = async (configId: string, instanceName: string) => {
    console.log('启动策略实例', configId, 'instanceName=', instanceName);
    try {
      await handleCreateStrategyInstance(configId, instanceName);
      refetchViewData();
    } catch (e) {
      console.error('启动策略异常', e);
    }
  };

  const onDelete = async (configId: string) => {
    console.log('删除策略', configId);
    try {
      await handleDeleteSavedStrategy(configId);
      refetchViewData();
    } catch (e) {
      console.error('删除策略异常', e);
    }
  };

  const handleInstanceAction = async (action: InstanceActionType, strategyId: string, meta?: StrategyRunningMetaBase) => {
    try {
      switch (action) {
        case 'start':
          await startInstance(strategyId);
          refetchViewData();
          break;
        case 'stop':
          await stopInstance(strategyId);
          refetchViewData();
          break;
        case 'pause':
          await pauseInstance(strategyId);
          refetchViewData();
          break;
        case 'unbind':
          await unbindInstance(strategyId);
          refetchViewData();
          break;
        case 'detail':
          if (meta) {
            sessionStorage.setItem(`strategy_meta_${strategyId}`, JSON.stringify(meta));
          }
          router.push(PAGE_ROUTES.STRATEGY_INSTANCE_DETAIL(strategyId));
          break;
      }
    } catch (err) {
      showErrorAlert(err instanceof Error ? err.message : '实例操作失败');
      console.error('实例操作失败', err);
    }
  };

  // ========== 回测相关处理函数（新增） ==========

  // 创建回测：需要先选 API 账户
  const handleCreateBacktest = () => {
    if (!selectedApiId) {
      showErrorAlert('请先选择一个 API 账户');
      return;
    }
    router.push(PAGE_ROUTES.CREATE_BACKTEST);
  };

  // 查看运行中的回测
  const handleViewRunningBacktests = () => {
    router.push(PAGE_ROUTES.RUNNING_BACKTESTS);
  };

  // 查看回测列表
  const handleViewBacktestList = () => {
    router.push(PAGE_ROUTES.BACKTEST_LIST);
  };

  // 查看回测结果：需要传入 backtestId
  const handleViewBacktestResult = (backtestId: string) => {
    console.log('查看回测结果', backtestId);
    if (!backtestId) {
      showErrorAlert('请先选择一个回测任务');
      return;
    }
    console.log('查看回测结果', backtestId);
    router.push(PAGE_ROUTES.BACKTEST_RESULT(backtestId));
  };

  const handleLogout = () => {
    router.push(PAGE_ROUTES.LOGIN);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center">
              <Grid className="h-9 w-9 text-blue-600" />
              <div className="ml-3">
                <h1 className="text-2xl font-bold text-gray-900">量化策略中心</h1>
                <p className="text-sm text-gray-500">智能量化交易平台</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <ApiAccountSelector
                list={list}
                selectedApiId={selectedApiId}
                onAccountChange={handleAccountChange}
                onBindApi={handleBindApi}
                fetchAsset={fetchUserAsset}
                onUnbindApi={handleUnbindApi}
              />
              <button onClick={handleLogout} className="px-4 py-2 text-blue-600 border border-blue-600 rounded hover:bg-blue-50">
                更换账号
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <ControlBar viewMode={viewMode} onViewModeChange={setViewMode} />
        </div>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">{cfg.label}</h2>
          <p className="text-gray-600 text-lg">{cfg.description}</p>
        </div>
        <StrategyHubContentView
          viewMode={viewMode}
          viewData={viewData}
          apiId={selectedApiId}
          onCreateStrategyConfig={handleCreateStrategyConfig}
          onViewSavedDetail={handleOpenConfigDetail}
          onEditSaved={handleEditSavedStrategy}
          onStartSaved={handleStartSavedStrategy}
          onDeleteSaved={onDelete}
          onInstanceAction={handleInstanceAction}
          onCreateBacktest={handleCreateBacktest}
          onViewRunningBacktests={handleViewRunningBacktests}
          onViewBacktestList={handleViewBacktestList}
          onViewBacktestResult={handleViewBacktestResult}
        />
      </main>
      <StrategyConfigDetailDialog
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        data={detailDialogData}
      />
    </div>
  );
}