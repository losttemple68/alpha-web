/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useState, use } from 'react';
import { useEffect, useMemo, useRef } from 'react';
import { useStrategy } from '@/hooks/useStrategy';
import { useApiAccountSelector } from '@/hooks/useApiAccountSelector';
import { StrategyModelResponse, StrategyConfigResponse } from '@/types/strategy.response.dto';
import { StrategyForm } from '@/components/crypto-strategies/create/StrategyForm';

import { useGoBack } from '@/lib/router-helper';
import { CreateStrategyConfigRequest, UpdateStrategyConfigRequest } from '@/types/strategy.request.dto';
import { usePathname } from 'next/navigation';
import { HttpError } from '@/services/base.service';
import { showErrorAlert } from '@/lib/toast';
import { Exchange } from '@/types/common_enum';

interface Props {
  params: Promise<{ id: string }>;
}

export default function EditStrategyPage({ params }: Props) {
  const pathname = usePathname();
  const { id } = use(params);
  console.log('[EditPage] render, pathname=', pathname, 'params.id=', id);

  const strategyHook = useStrategy();
  const { list, selectedApiId } = useApiAccountSelector();

  const [template, setTemplate] = useState<StrategyModelResponse | undefined>();
  const [editOriginData, setEditOriginData] = useState<StrategyConfigResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const handleBack = useGoBack();
  const currentAccount = useMemo(
    () => {
      const found = list.find(item => item.id === selectedApiId);
      return found;
    },
    [list, selectedApiId]
  );
  const exchange = currentAccount?.exchange || Exchange.BINANCE;

  const hookRef = useRef(strategyHook);
  hookRef.current = strategyHook;

  useEffect(() => {
    console.log('[EditPage] useEffect trigger, id=', id);
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setLoadError('');
        const { getStrategyModel, getStrategyConfig } = hookRef.current;

        const res = await getStrategyModel();
        if (cancelled) {
          console.debug('[EditPage] cancelled=true，丢弃结果');
          return;
        }

        const detail = await getStrategyConfig(id);

        const found = res.items.find(item => item.code === detail.code);
        if (!found) {
          setLoadError(`未找到策略模板：${detail.code}`);
          return;
        }
        setTemplate(found);
        setEditOriginData(detail);
        console.log('[EditPage] 4) setEditOriginData with params =', detail.params);
      } catch (err) {
        if (!cancelled) {
          const msg = (err as Error).message;
          setLoadError(msg);
          console.error('[EditPage] load error:', msg, err);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleEditSubmit = async (payload: UpdateStrategyConfigRequest) => {
    console.log('[EditPage] handleEditSubmit payload=', payload);
    try {
      await hookRef.current.updateStrategyConfig(payload);
      handleBack();
    } catch (err) {
      console.error('[更新策略失败]', err);
      let errorMessage = '更新策略发生未知错误';
      if (err instanceof HttpError) {
        console.log('[HttpError] status=', err.status, 'responseBody=', err.body);
        const rawBody = err.body;
        if (typeof rawBody === 'string') {
          errorMessage = rawBody;
        } else if (rawBody != null) {
          errorMessage = JSON.stringify(rawBody);
        } else {
          errorMessage = `HTTP error! status: ${err.status}`;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      showErrorAlert(errorMessage);
    }
  };

  const dummyCreateSubmit = async (_payload: CreateStrategyConfigRequest) => {
    console.warn('[EditPage] dummyCreateSubmit 不应该被调用');
    return Promise.resolve();
  };

  // ⬇⬇⬇ 日志 5：渲染时最终传入 StrategyForm 的 editData
  console.log(
    '[EditPage] 5) render -> editData =',
    editOriginData,
    '| editData?.params =',
    editOriginData?.params,
    '| loading =',
    loading,
    '| loadError =',
    loadError
  );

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
          ? `${currentAccount.name ?? `账户#${currentAccount.id}`}`
          : undefined
      }
      onBack={handleBack}
      editData={editOriginData}
      onSubmitAction={dummyCreateSubmit}
      onEditSubmitAction={handleEditSubmit}
    />
  );
}