/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { StrategyConfigItem } from '@/types/strategy.response.dto';
import { SavedStrategyCard } from './SavedStrategyCard';
import { FileText } from 'lucide-react';

export interface SavedStrategyListProps {
  items: StrategyConfigItem[];
  loading: boolean;
  onViewDetail: (configId: string) => void;
  onEdit: (configId: string) => void;
  onStart: (configId: string, instanceName: string) => void;
  onDelete: (configId: string) => void;
}

export function SavedStrategyList({
  items,
  loading,
  onViewDetail,
  onEdit,
  onStart,
  onDelete,
}: SavedStrategyListProps) {
  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="inline-flex items-center gap-3 text-gray-500">
          <div className="w-5 h-5 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
          <span>加载已保存策略...</span>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-20 px-6 text-center bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-slate-50 mb-4">
          <FileText className="w-7 h-7 text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">暂无已保存策略</h3>
        <p className="text-gray-500 max-w-md mx-auto">
          从策略广场创建并保存策略，配置完成后就会展示在这里
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-5">
      {items.map((item) => (
        <SavedStrategyCard
          key={item.configId}
          strategy={item}
          onViewDetail={onViewDetail}
          onEdit={onEdit}
          onStart={onStart}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
