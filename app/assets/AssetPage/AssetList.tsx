/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/assets/AssetPage/AssetList.tsx
interface Asset {
  id: number;
  name: string;
  symbol: string;
  value: number;
  change: number;
}

interface AssetListProps {
  assets: Asset[];
  onRefresh: () => void;
  onDisconnect: () => void;
}

export function AssetList({ assets, onRefresh, onDisconnect }: AssetListProps) {
  return (
    <div className="bg-white rounded-xl shadow overflow-hidden">
      <div className="px-6 py-4 border-b flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">资产列表</h3>
        <div className="space-x-3">
          <button
            onClick={onRefresh}
            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            刷新
          </button>
          <button
            onClick={onDisconnect}
            className="px-4 py-2 text-sm text-red-600 hover:text-red-700"
          >
            断开连接
          </button>
        </div>
      </div>
      
      <div className="divide-y">
        {assets.map(asset => (
          <div key={asset.id} className="px-6 py-4 hover:bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{asset.name}</p>
                <p className="text-sm text-gray-500">{asset.symbol}</p>
              </div>
              
              <div className="text-right">
                <p className="font-medium text-gray-900">${asset.value.toLocaleString()}</p>
                <p className={`text-sm ${asset.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {asset.change >= 0 ? '+' : ''}{asset.change}%
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {assets.length === 0 && (
        <div className="py-12 text-center text-gray-500">
          暂无资产数据
        </div>
      )}
    </div>
  );
}