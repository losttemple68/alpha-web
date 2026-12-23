/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { StrategyCard } from './StrategyCard';
import { SavedStrategyList } from './SavedStrategyList';
import { ViewMode, VIEW_CONFIG_MAP } from '@/app/crypto-strategies/strategy.config';
import { EmptyState } from './StrategyHubEmpty';
import { RunningStrategyList } from './instance/RunningStrategyList';
import {
  StrategyConfigItem,
  StrategyModelResponse,
  StrategyRunningMetaBase,
  ViewDataResult,
  ViewDataType,
} from '@/types/strategy.response.dto';
import { BacktestParams } from '@/types/backtest.response.dto';
import { InstanceActionType } from '@/types/strategy';
import { BacktestTaskList } from './backtest/BacktestTaskList';
import { BacktestActionBar } from './backtest/BacktestActionBar';

interface StrategyHubContentViewProps {
  viewMode: ViewMode;
  viewData: ViewDataResult;
  apiId?: number | null;

  onCreateStrategyConfig: (id: string) => void;
  onViewSavedDetail: (configId: string) => void;
  onEditSaved: (configId: string) => void;
  onStartSaved: (configId: string, instanceName: string) => void;
  onDeleteSaved: (configId: string) => void;

  onInstanceAction: (action: InstanceActionType, strategyId: string) => void;

  // ===== 回测相关 =====
  onCreateBacktest: () => void;
  onViewRunningBacktests: () => void;
  onViewBacktestList: () => void;
  onViewBacktestResult: (backtestId: string) => void;
}

export function StrategyHubContentView(props: StrategyHubContentViewProps) {
  const {
    viewMode,
    viewData,
    apiId,
    onCreateStrategyConfig,
    onViewSavedDetail,
    onEditSaved,
    onStartSaved,
    onDeleteSaved,
    onInstanceAction,
    onCreateBacktest,
    onViewBacktestResult,
  } = props;

  const cfg = VIEW_CONFIG_MAP[viewMode];

  const validApiId =
    typeof apiId === 'number' && Number.isInteger(apiId) && apiId > 0
      ? apiId
      : undefined;

  let displayItems:
    | StrategyRunningMetaBase[]
    | StrategyConfigItem[]
    | StrategyModelResponse[]
    | BacktestParams[] = [];

  if (viewData.type === ViewDataType.Instance) {
    displayItems = viewData.item?.instanceList ?? [];
  } else {
    displayItems = viewData.items;
  }

  // 回测 Tab：左按钮 + 右列表（列表由 BacktestTaskList 内部轮询）
  if (viewMode === 'backtestTasks') {
    return (
      <>
        <div className="flex flex-col lg:flex-row gap-6 items-stretch">
          {/* 左侧：创建回测卡片 */}
          <div className="w-full lg:w-72 shrink-0">
            <BacktestActionBar onCreateBacktest={onCreateBacktest} />
          </div>

          {/* 右侧：回测任务列表卡片 */}
          <div className="flex-1 min-w-0">
            {validApiId ? (
              <BacktestTaskList
                apiId={validApiId}
                onViewBacktestResult={onViewBacktestResult}
              />
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200/80 p-16 text-center text-gray-500 min-h-105 flex items-center justify-center">
                请先选择 API
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-600 bg-white p-4 rounded-xl shadow-sm border border-gray-200/80">
          在 <span className="font-semibold text-blue-600">{cfg.label}</span> 中显示回测任务
        </div>
      </>
    );
  }

  // 其他 Tab
  return (
    <>
      {viewData.type === ViewDataType.Instance ? (
        <>
          {viewData.error ? (
            <div className="py-16 text-center text-red-500">
              加载失败：{viewData.error}
            </div>
          ) : (
            <RunningStrategyList
              items={displayItems as StrategyRunningMetaBase[]}
              loading={viewData.loading}
              onInstanceAction={onInstanceAction}
            />
          )}
        </>
      ) : viewData.type === ViewDataType.Saved ? (
        <>
          {viewData.error ? (
            <div className="py-16 text-center text-red-500">
              加载失败：{viewData.error}
            </div>
          ) : (
            <SavedStrategyList
              items={viewData.items}
              loading={viewData.loading}
              onViewDetail={onViewSavedDetail}
              onEdit={onEditSaved}
              onStart={onStartSaved}
              onDelete={onDeleteSaved}
            />
          )}
        </>
      ) : viewData.type === ViewDataType.Template ? (
        <>
          {viewData.loading && (
            <div className="py-16 text-center">加载策略中...</div>
          )}
          {viewData.error && (
            <div className="py-16 text-center text-red-500">
              加载失败：{viewData.error}
            </div>
          )}
          {!viewData.loading && !viewData.error && (
            viewData.items.length === 0 ? (
              <EmptyState viewMode={viewMode} />
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {viewData.items.map(strategy => (
                  <StrategyCard
                    key={strategy.code}
                    strategy={strategy}
                    onViewDetails={onCreateStrategyConfig}
                  />
                ))}
              </div>
            )
          )}
        </>
      ) : viewData.type === ViewDataType.Backtest ? (
        <>
          {validApiId ? (
            <BacktestTaskList
              apiId={validApiId}
              onViewBacktestResult={onViewBacktestResult}
            />
          ) : (
            <div className="py-16 text-center text-gray-500">请先选择 API</div>
          )}
        </>
      ) : (
        <EmptyState viewMode={viewMode} />
      )}

      <div className="mt-12 text-center text-sm text-gray-600 bg-white p-4 rounded-xl shadow-sm border">
        在 <span className="font-semibold text-blue-600">{cfg.label}</span> 中显示
        <span className="font-semibold text-blue-600 mx-1">
          {displayItems.length}
        </span>
        个策略
      </div>
    </>
  );
}