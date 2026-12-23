/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStrategy } from '@/hooks/useStrategy';
import { useBacktest } from '@/hooks/useBacktest';
import { useApiAccountSelector } from '@/hooks/useApiAccountSelector';
import { StrategyModelResponse } from '@/types/strategy.response.dto';
import { useGoBack } from '@/lib/router-helper';
import { Exchange } from '@/types/common_enum';

import { BacktestCreateHeader } from '@/components/crypto-strategies/backtest/create/BacktestCreateHeader';
import { BacktestAccountSection } from '@/components/crypto-strategies/backtest/create/BacktestAccountSection';
import { BacktestStrategyParamsSection } from '@/components/crypto-strategies/backtest/create/BacktestStrategyParamsSection';
import { BacktestKlineSection } from '@/components/crypto-strategies/backtest/create/BacktestKlineSection';
import { BacktestFormActions } from '@/components/crypto-strategies/backtest/create/BacktestFormActions';
import { useCreateBacktestForm } from '@/hooks/useCreateBacktestForm';
import { BacktestTaskCreateRequest } from '@/types/backtest.request.dto';

export default function CreateBacktestContent() {
  const searchParams = useSearchParams();
  const strategyCode = searchParams.get('code') || 'grid';

  const { getStrategyModel } = useStrategy();
  const { createBacktestTask } = useBacktest();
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

  if (loadError || !template) {
    return (
      <div className="py-24 text-center text-red-500">
        {loadError || '加载策略模板失败'}
        <div className="mt-4">
          <button onClick={handleBack} className="text-blue-600 hover:underline">
            返回
          </button>
        </div>
      </div>
    );
  }

  return (
    <CreateBacktestForm
      template={template}
      apiId={selectedApiId}
      exchange={exchange}
      currentAccountName={
        currentAccount
          ? `${currentAccount.name ?? `API #${currentAccount.id}`}（${currentAccount.exchange}）`
          : undefined
      }
      onBack={handleBack}
      onSubmitAction={async (payload: BacktestTaskCreateRequest) => {
        try {
          await createBacktestTask(payload);
          handleBack();
        } catch (err) {
          console.log('[创建回测失败]', err);
          setLoadError((err as Error).message);
          throw err;
        }
      }}
    />
  );
}

function CreateBacktestForm({
  template,
  apiId,
  exchange,
  currentAccountName,
  onBack,
  onSubmitAction,
}: {
  template: StrategyModelResponse;
  apiId: number | null;
  exchange: Exchange;
  currentAccountName?: string;
  onBack: () => void;
  onSubmitAction: (payload: BacktestTaskCreateRequest) => Promise<void>;
}) {
  const form = useCreateBacktestForm({
    template,
    apiId,
    exchange,
    onSubmitAction,
  });

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <BacktestCreateHeader
        title="创建回测"
        subtitle={template.label}
        onBackAction={onBack}
      />

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <BacktestAccountSection
          accountName={currentAccountName}
          exchange={exchange}
        />

        <BacktestStrategyParamsSection
          template={template}
          value={form.basic}
          dynamic={form.dynamic}
          onChangeAction={form.updateBasic}
          onDynamicChangeAction={form.updateDynamic}
        />

        <BacktestKlineSection
          value={form.basic}
          exchange={exchange}
          onChangeAction={form.updateBasic}
        />
        {form.error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {form.error}
          </div>
        )}

        <BacktestFormActions
          submitting={form.submitting}
          onCancelAction={onBack}
          onSubmitAction={form.submit}
        />
      </main>
    </div>
  );
}