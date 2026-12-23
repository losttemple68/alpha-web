/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/assets/AssetPage/StatsCards.tsx
import { DollarSign, TrendingUp, Wallet } from 'lucide-react';

interface StatsCardsProps {
  stats: {
    total: number;
    dayChange: number;
    profitableAssets: number;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex items-center">
          <DollarSign className="w-8 h-8 text-blue-500 mr-3" />
          <div>
            <p className="text-gray-600">总资产</p>
            <p className="text-2xl font-bold text-gray-900">${stats.total.toLocaleString()}</p>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex items-center">
          <TrendingUp className="w-8 h-8 text-green-500 mr-3" />
          <div>
            <p className="text-gray-600">24小时涨跌</p>
            <p className="text-2xl font-bold text-green-600">+{stats.dayChange}%</p>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex items-center">
          <Wallet className="w-8 h-8 text-purple-500 mr-3" />
          <div>
            <p className="text-gray-600">盈利资产</p>
            <p className="text-2xl font-bold text-gray-900">
              {stats.profitableAssets}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}