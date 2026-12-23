/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/assets/AssetPage/AssetPage.tsx
'use client';

import { Wallet, Link as LinkIcon, RefreshCw } from 'lucide-react';
import { StatsCards } from './StatsCards';
import { AssetList } from './AssetList';

interface AssetPageProps {
  stats: {
    total: number;
    dayChange: number;
    profitableAssets: number;
  };
  assets: Array<{
    id: number;
    name: string;
    symbol: string;
    value: number;
    change: number;
  }>;
  onRefresh: () => void;
  onDisconnect: () => void;
  isLoading?: boolean;
}

export function AssetPage({ 
  stats, 
  assets, 
  onRefresh, 
  onDisconnect,
  isLoading = false 
}: AssetPageProps) {
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <Wallet className="w-8 h-8 text-blue-600 mr-3" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">资产总览</h1>
              <p className="text-gray-600">已连接至交易账户</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              {isLoading ? '刷新中...' : '刷新'}
            </button>
            
            <div className="flex items-center px-4 py-2 bg-green-50 text-green-700 rounded-lg">
              <LinkIcon className="w-4 h-4 mr-2" />
              已连接
            </div>
          </div>
        </div>

        {/* 统计卡片 */}
        <StatsCards stats={stats} />

        {/* 资产列表 */}
        <AssetList 
          assets={assets} 
          onRefresh={onRefresh}
          onDisconnect={onDisconnect}
        />
      </div>
    </div>
  );
}