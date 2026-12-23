/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { Play, Edit3, Trash2, Eye } from 'lucide-react';
import { StrategyConfigItem } from '@/types/strategy.response.dto';

export interface SavedStrategyCardProps {
  strategy: StrategyConfigItem;
  onViewDetail: (configId: string) => void;
  onEdit: (configId: string) => void;
  onStart: (configId: string, instanceName: string) => void;
  onDelete: (configId: string) => void;
}

export function SavedStrategyCard({
  strategy,
  onViewDetail,
  onEdit,
  onStart,
  onDelete,
}: SavedStrategyCardProps) {
  return (
    <article className="relative bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col h-full">
      {/* 删除按钮放到卡片右上角 */}
      <button
        onClick={() => onDelete(strategy.configId)}
        className="absolute top-4 right-4 w-9 h-9 inline-flex items-center justify-center border border-red-300 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      <div className="mb-3">
        <h3 className="text-xl font-bold text-gray-900 truncate">{strategy.configName}</h3>
      </div>

      <div className="text-sm text-gray-600 space-y-1 grow mb-6">
        <div>策略编码：{strategy.code}</div>
        <div className="text-xs text-gray-400 break-all">configId：{strategy.configId}</div>
      </div>

      {/* 底部只保留3个按钮，xl大屏强制一行，小屏幕自动换行 */}
      <div className="flex gap-2 xl:flex-nowrap flex-wrap">
        <button
          onClick={() => {
            // ✅ 新增：存入sessionStorage，和详情页读取key对齐
            sessionStorage.setItem(`strategy_meta_${strategy.configId}`, JSON.stringify(strategy));
            onViewDetail(strategy.configId);
          }}
          className="inline-flex items-center gap-1.5 whitespace-nowrap border border-gray-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
        >
          <Eye className="w-4 h-4" />
          详情
        </button>
        <button
          onClick={() => onEdit(strategy.configId)}
          className="inline-flex items-center gap-1.5 whitespace-nowrap border border-gray-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
        >
          <Edit3 className="w-4 h-4" />
          编辑
        </button>
        <button
          onClick={() => onStart(strategy.configId, strategy.configName)}
          className="inline-flex items-center gap-1.5 whitespace-nowrap bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors"
        >
          <Play className="w-4 h-4" />
          启动
        </button>
      </div>
    </article>
  );
}
