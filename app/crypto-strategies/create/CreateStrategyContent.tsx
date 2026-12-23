/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/crypto-strategies/create/CreateStrategyContent.tsx
'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStrategy } from '@/hooks/useStrategy';
import { useApiAccountSelector } from '@/hooks/useApiAccountSelector';
import { StrategyModelResponse } from '@/types/strategy.response.dto';
import { StrategyForm } from '@/components/crypto-strategies/create/StrategyForm';
import { useGoBack } from '@/lib/router-helper';
import { Exchange } from '@/types/common_enum';

export default function CreateStrategyContent() {
  const searchParams = useSearchParams();
  const strategyCode = searchParams.get('code') || 'grid';
  const { getStrategyModel, createStrategyConfig, updateStrategyConfig } = useStrategy();
  const { list, selectedApiId } = useApiAccountSelector();
  const [template, setTemplate] = useState<StrategyModelResponse | undefined>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const handleBack = useGoBack();
  const currentAccount = useMemo(
    () => list.find(item => item.id === selectedApiId),
    [list, selectedApiId]
  );
  const exchange = currentAccount?.exchange || Exchange.BINANCE;

  // 拉模板，增加日志
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        console.debug('开始调用 getStrategyModel');
        setLoading(true);
        setLoadError('');
        const res = await getStrategyModel();
        if (cancelled) {
          console.debug('cancelled=true，丢弃结果');
          return;
        }
        const found = res.items.find(item => item.code === strategyCode);
        if (!found) {
          setLoadError(`未找到策略模板：${strategyCode}`);
          return;
        }
        setTemplate(found);
      } catch (err) {
        if (!cancelled) setLoadError((err as Error).message);
        console.error('getStrategyModel异常', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [strategyCode, getStrategyModel]);

  if (loading) {
    return <div className="py-24 text-center text-gray-500">加载策略模板中...</div>;
  }
  if (loadError) {
    return (
      <div className="py-24 text-center text-red-500">
        {loadError}
        <div className="mt-4">
          <button onClick={handleBack} className="text-blue-600 hover:underline">
            返回
          </button>
        </div>
      </div>
    );
  }

  return (
    <StrategyForm
      template={template!}
      apiId={selectedApiId}
      exchange={exchange}
      currentAccountName={
        currentAccount
          ? `${currentAccount.name?.trim() || currentAccount.id}`
          : undefined
      }
      onBack={handleBack}
      onSubmitAction={async (payload) => {
        try {
          await createStrategyConfig(payload);
          handleBack();
        } catch (err) {
          console.log('[创建策略失败]', err);
          setLoadError((err as Error).message);
          // 异常不需要跳转，留在表单页面展示错误，交给form内部error展示
          throw err;
        }
      }}
    />
  );
}
