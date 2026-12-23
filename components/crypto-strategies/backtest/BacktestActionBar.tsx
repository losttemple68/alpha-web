/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { Play, PlusCircle } from 'lucide-react';

export interface BacktestActionBarProps {
  onCreateBacktest: () => void;
}

export function BacktestActionBar({ onCreateBacktest }: BacktestActionBarProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-6 flex flex-col justify-between min-h-[420px]">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">新建回测</h3>
            <p className="text-xs text-gray-500">验证策略历史收益</p>
          </div>
        </div>

        <p className="text-sm text-gray-600 leading-relaxed">
          选择已保存的策略与参数配置，创建新的回测任务并查看运行结果。
        </p>
      </div>

      <button
        onClick={onCreateBacktest}
        className="w-full inline-flex items-center justify-center gap-2 bg-green-600 text-white px-5 py-3 rounded-xl text-base font-medium shadow-sm hover:bg-green-700 active:scale-[0.99] transition-all"
      >
        <Play className="w-5 h-5" />
        创建回测
      </button>
    </div>
  );
}