/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { Play, Eye, RotateCcw, Trash2, Clock } from 'lucide-react';
import { BacktestParams } from '@/types/backtest.response.dto';

export interface BacktestTaskCardProps {
  task: BacktestParams;
  onAction: (action: BacktestActionType, taskId: string, item?: BacktestParams) => void;
}

export type BacktestActionType =
  | 'view'
  | 'run'
  | 'stop'
  | 'delete'
  | 'retry';

export function BacktestTaskCard({ task, onAction }: BacktestTaskCardProps) {
  const taskId = task.taskId;

  return (
    <article className="relative bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col h-full">
      {/* 右上角删除按钮，和 SavedStrategyCard 一致 */}
      <button
        onClick={() => onAction('delete', taskId, task)}
        className="absolute top-4 right-4 w-9 h-9 inline-flex items-center justify-center border border-red-300 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      <div className="mb-3 pr-10">
        <h3 className="text-xl font-bold text-gray-900 truncate">
          {`回测任务 ${taskId}`}
        </h3>
      </div>

      <div className="text-sm text-gray-600 space-y-1 grow mb-6">
        <div>策略编码：{task.code}</div>
        <div className="text-xs text-gray-400 break-all">
          taskId：{taskId}
        </div>
        {task.status && (
          <div className="inline-flex items-center gap-1 text-xs text-gray-500 mt-1">
            <Clock className="w-3.5 h-3.5" />
            状态：{task.status}
          </div>
        )}
      </div>

      <div className="flex gap-2 xl:flex-nowrap flex-wrap">
        <button
          onClick={() => onAction('view', taskId, task)}
          className="inline-flex items-center gap-1.5 whitespace-nowrap border border-gray-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
        >
          <Eye className="w-4 h-4" />
          详情
        </button>

        <button
          onClick={() => onAction('run', taskId, task)}
          className="inline-flex items-center gap-1.5 whitespace-nowrap bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors"
        >
          <Play className="w-4 h-4" />
          运行
        </button>

        <button
          onClick={() => onAction('retry', taskId, task)}
          className="inline-flex items-center gap-1.5 whitespace-nowrap border border-gray-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          重试
        </button>
      </div>
    </article>
  );
}