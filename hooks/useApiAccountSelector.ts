/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { useState, useEffect, useRef } from 'react';
import { ApiKeyInfo, UnbindApiKeysRequest } from '@/types/account.dto';
import { useAccountApi } from './useAccountApi';
import { type AssetSummary } from '@/components/crypto-strategies/ApiAccountSelector';
import { showErrorAlert, showSuccessAlert } from '@/lib/toast';
import { PAGE_ROUTES } from '@/config/routes';
import { useRouter } from 'next/navigation';

export function useApiAccountSelector() {
  const router = useRouter();
  const { fetchApiKeyList, unbindApiKey } = useAccountApi();
  const [list, setList] = useState<ApiKeyInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApiId, setSelectedApiId] = useState<number | null>(null);
  const loadListRef = useRef<(() => Promise<void>) | null>(null);
  const fetchApiKeyListRef = useRef(fetchApiKeyList);

  useEffect(() => {
    fetchApiKeyListRef.current = fetchApiKeyList;
  });

  useEffect(() => {
    console.log('加载账户列表');
    let cancelled = false;
    const loadList = async () => {
      setLoading(true);
      try {
        const resp = await fetchApiKeyListRef.current();
        if (!cancelled) {
          const apiList = resp.apiKeys ?? [];
          setList(apiList);

          // 只有一个 API 时，直接选中它并持久化
          if (apiList.length === 1) {
            const onlyId = apiList[0].id;
            setSelectedApiId(onlyId);
            localStorage.setItem('selectedApiId', onlyId.toString());
            return;
          }

          // 优先读取localStorage保存的id
          const savedRaw = localStorage.getItem('selectedApiId');
          if (savedRaw) {
            const savedId = Number(savedRaw);
            const found = apiList.find(item => item.id === savedId);
            if (found) {
              setSelectedApiId(savedId);
            } else {
              // 存储的id不存在，清除
              localStorage.removeItem('selectedApiId');
              // 兜底选中第一个激活账户
              const activeAccount = apiList.find(item => item.isActive);
              if (activeAccount) {
                setSelectedApiId(activeAccount.id);
                localStorage.setItem('selectedApiId', activeAccount.id.toString());
              }
            }
          } else {
            // 无本地存储，默认选中第一个激活账户
            const activeAccount = apiList.find(item => item.isActive);
            if (activeAccount) {
              setSelectedApiId(activeAccount.id);
              localStorage.setItem('selectedApiId', activeAccount.id.toString());
            }
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    loadListRef.current = loadList;
    loadList();
    return () => { cancelled = true; };
  }, []);

  // 切换选中账户，持久化到localStorage
  const handleAccountChange = (id: number) => {
    console.log('切换选中账户:', id);
    setSelectedApiId(id);
    localStorage.setItem('selectedApiId', id.toString());
  };

  // 解绑账户
  const handleUnbindApi = async (id: number) => {
    try {
      console.log('[handleUnbindApi] 开始解绑api id =', id);
      // interface不能用new，直接字面量，字段名是apiId
      const data: UnbindApiKeysRequest = { apiId: id };
      await unbindApiKey(data);
      showSuccessAlert('解绑成功');
      if (id === selectedApiId) {
        console.log('[handleUnbindApi] 解绑的是当前选中账户，清空selectedApiId');
        setSelectedApiId(null);
        localStorage.removeItem('selectedApiId');
      }
      await loadListRef.current?.();
    } catch (err) {
      console.error('[handleUnbindApi] 解绑失败：', err);
      const msg = err instanceof Error ? err.message : String(err);
      showErrorAlert(msg);
    }
  };

  // 伪接口：获取资产信息
  const fetchUserAsset = async (apiId: number): Promise<AssetSummary> => {
    await new Promise(resolve => setTimeout(resolve, 600));
    const target = list.find(item => item.id === apiId);
    if (!target?.isActive) {
      throw new Error('账户未绑定');
    }
    return {
      totalBalance: 125680.42,
      usdValue: 125680.42,
      available: 98230.11,
      inOrder: 27450.31,
    };
  };

  // 跳转绑定页面（绑定成功后由绑定页回跳，本 hook 重新 mount 时自动选中）
  const handleBindApi = (exchange: string) => {
    console.log('[handleBindApi] 跳转绑定页面，exchange =', exchange);
    router.push(PAGE_ROUTES.BIND_API);
  };

  return {
    list,
    loading,
    selectedApiId,
    handleAccountChange,
    handleUnbindApi,
    fetchUserAsset,
    handleBindApi,
    reloadList: loadListRef.current,
  };
}