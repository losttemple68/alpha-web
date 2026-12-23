/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { Wallet, ChevronDown, Plus, RefreshCw, Trash2, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useState, useEffect, useCallback } from 'react';
import { Button } from '../ui/Button';
import { ApiKeyInfo } from '@/types/account.dto';

export type Exchange = string;
export type AssetSummary = {
  totalBalance: number;
  usdValue: number;
  available: number;
  inOrder: number;
};

interface ApiAccountSelectorProps {
  list: ApiKeyInfo[];
  selectedApiId: number | null;
  onAccountChange: (id: number) => void;
  onBindApi: (exchange: Exchange) => void;
  onUnbindApi: (id: number) => void;
  fetchAsset: (apiId: number) => Promise<AssetSummary>;
}

export function ApiAccountSelector({
  list,
  selectedApiId,
  onAccountChange,
  onBindApi,
  onUnbindApi,
  fetchAsset,
}: ApiAccountSelectorProps) {
  const [assetSummary, setAssetSummary] = useState<AssetSummary | null>(null);
  const [loadingAsset, setLoadingAsset] = useState(false);

  const hasAccounts = list.length > 0;

  // 1. 没有历史选择 / 选中项已失效 → 选第一个；列表为空 → 不动父组件状态，仅内部兜底
  useEffect(() => {
    if (list.length === 0) return;
    const exists =
      selectedApiId !== null && list.some(item => item.id === selectedApiId);
    if (!exists) {
      onAccountChange(list[0].id);
    }
  }, [list, selectedApiId, onAccountChange]);

  // 2. 加载资产
  const loadAsset = useCallback(
    async (id: number) => {
      setLoadingAsset(true);
      try {
        const data = await fetchAsset(id);
        setAssetSummary(data);
      } catch {
        setAssetSummary(null);
      } finally {
        setLoadingAsset(false);
      }
    },
    [fetchAsset],
  );

  useEffect(() => {
    if (selectedApiId !== null) {
      loadAsset(selectedApiId);
    } else {
      setAssetSummary(null);
    }
  }, [selectedApiId, loadAsset]);

  const handleRefreshAsset = () => {
    if (selectedApiId !== null) loadAsset(selectedApiId);
  };

  // 3. 当前账户与触发器文案（三种态：已选 / 有账户未选 / 无账户）
  const currentAccount = hasAccounts
    ? list.find(item => item.id === selectedApiId)
    : undefined;

  const triggerText = currentAccount
    ? `${currentAccount.name ?? currentAccount.exchange} (${currentAccount.apiKey})`
    : hasAccounts
      ? '选择账户'
      : '未绑定API账户';

  // 4. 解绑：阻止冒泡，避免触发选中
  const handleUnbind = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    onUnbindApi(id);
  };

  return (
    <div className="flex items-center gap-4 flex-wrap">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" size="sm" className="gap-2">
              <Wallet size={18} />
              <span className="truncate max-w-[220px]">{triggerText}</span>
              <ChevronDown size={18} />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-64">
          {hasAccounts ? (
            list.map(acc => (
              <DropdownMenuItem
                key={acc.id}
                onClick={() => onAccountChange(acc.id)}
                className={`flex flex-col items-start gap-0.5 py-1.5 text-sm w-full pr-8 relative ${
                  acc.id === selectedApiId ? 'bg-slate-100' : ''
                }`}
              >
                {/* 第一行：别名 + 交易所标签 + 选中对勾 */}
                <div className="w-full flex items-center gap-2">
                  <span className="font-medium truncate">{acc.name}</span>
                  <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] text-slate-600 shrink-0">
                    {acc.exchange}
                  </span>
                  {acc.id === selectedApiId && (
                    <Check size={14} className="text-green-600 ml-auto shrink-0" />
                  )}
                </div>
                {/* 第二行：脱敏 apiKey */}
                <span className="text-xs text-gray-500 truncate max-w-full">
                  {acc.apiKey}
                </span>
                {/* 第三行：id，测试用 */}
                <span className="text-[10px] text-gray-400">id: {acc.id}</span>
                {/* 解绑按钮 */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1 h-6 w-6 text-red-500 hover:text-red-600 hover:bg-red-50"
                  onClick={e => handleUnbind(acc.id, e)}
                >
                  <Trash2 size={14} />
                </Button>
              </DropdownMenuItem>
            ))
          ) : (
            <div className="px-3 py-2 text-sm text-gray-500">
              暂无API账户，请先添加
            </div>
          )}

          <DropdownMenuItem
            onClick={() => onBindApi('new')}
            className="text-blue-600 border-t mt-1 py-1.5 text-sm"
          >
            <Plus size={18} className="mr-2" />
            添加新API账户
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 资产区：仅在有选中账户且账户激活时显示 */}
      {currentAccount?.isActive ? (
        <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-lg border">
          <div>
            <div className="text-xs text-gray-500">总资产(USDT)</div>
            <div className="font-semibold text-gray-900">
              {loadingAsset
                ? '加载中...'
                : assetSummary
                  ? `$${assetSummary.totalBalance.toLocaleString()}`
                  : '--'}
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRefreshAsset}
            disabled={loadingAsset}
          >
            <RefreshCw size={16} className={loadingAsset ? 'animate-spin' : ''} />
          </Button>
        </div>
      ) : null}
    </div>
  );
}