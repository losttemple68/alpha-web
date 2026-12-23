/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/assets/hooks/useAssets.ts
import { useState, useCallback } from 'react';

interface Asset {
  id: number;
  name: string;
  symbol: string;
  value: number;
  change: number;
}

export function useAssets() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    dayChange: 0,
    profitableAssets: 0
  });

  const loadAssets = useCallback(async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 模拟API调用获取资产
      const mockAssets: Asset[] = [
        { id: 1, name: '比特币', symbol: 'BTC', value: 25000, change: 2.5 },
        { id: 2, name: '以太坊', symbol: 'ETH', value: 15000, change: -1.2 },
        { id: 3, name: 'USDT', symbol: 'USDT', value: 5000, change: 0 },
      ];
      
      setAssets(mockAssets);
      
      const total = mockAssets.reduce((sum, a) => sum + a.value, 0);
      const profitableAssets = mockAssets.filter(a => a.change > 0).length;
      
      setStats({
        total,
        dayChange: 1.2,
        profitableAssets
      });
    } catch (error) {
      console.error('加载资产失败:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { assets, stats, isLoading, loadAssets };
}