/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { StrategyModelResponse } from "@/types/strategy.response.dto";

interface StrategyCardProps {
  strategy: StrategyModelResponse;
  onViewDetails: (id: string) => void;
}
export function StrategyCard({
  strategy,
  onViewDetails
}: StrategyCardProps) {
  return (
    <article className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 p-6 flex flex-col h-full border border-gray-100">
      {/* 标题区域 */}
      <div className="mb-3">
        <h3 className="text-xl font-semibold text-gray-900">{strategy.label}</h3>
      </div>
      {/* 策略描述，弹性填充 */}
      <p className="text-sm text-gray-600 leading-relaxed mb-6 grow">
        {strategy.description}
      </p>
      {/* 按钮区域 */}
      <div className="self-start">
        <button
          onClick={() => onViewDetails(strategy.code)}
          className="bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors"
        >
          创建策略
        </button>
      </div>
    </article>
  );
}