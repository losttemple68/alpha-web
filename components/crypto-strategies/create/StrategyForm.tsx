/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { StrategyModelResponse, StrategyConfigResponse } from '@/types/strategy.response.dto';
import { CreateStrategyHeader } from './CreateStrategyHeader';
import { AccountInfoSection } from './AccountInfoSection';
import { BasicParamsSection } from './BasicParamsSection';
import { DynamicParamsSection } from './DynamicParamsSection';
import { ErrorBanner } from './ErrorBanner';
import { FormActions } from './FormActions';
import { useCreateStrategyForm } from '@/hooks/useCreateStrategyConfigForm';
import { CreateStrategyConfigRequest, UpdateStrategyConfigRequest } from '@/types/strategy.request.dto';
import { Exchange } from '@/types/common_enum';

export interface StrategyFormProps {
  template: StrategyModelResponse;
  apiId: number | null;
  exchange: Exchange;
  currentAccountName?: string;
  onBack: () => void;
  // 创建回调
  onSubmitAction: (payload: CreateStrategyConfigRequest) => Promise<void>;
  // 编辑回调：编辑场景传入
  onEditSubmitAction?: (payload: UpdateStrategyConfigRequest) => Promise<void>;
  // 编辑数据，存在则开启编辑模式
  editData?: StrategyConfigResponse | null;
}

export function StrategyForm({
  template,
  apiId,
  exchange,
  currentAccountName,
  onBack,
  onSubmitAction,
  onEditSubmitAction,
  editData,
}: StrategyFormProps) {
  // console.log('[StrategyForm] render props', {apiId, currentAccountName });

  const form = useCreateStrategyForm({
    template,
    apiId,
    onSubmitAction,
    onEditSubmitAction,
    editData,
  });

  const isEdit = !!editData;
  const submitText = isEdit ? '更新策略' : '创建策略';
  const submittingText = isEdit ? '更新中...' : '创建中...';

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <CreateStrategyHeader
        title={editData ? "编辑策略" : "创建策略"}
        subtitle={template.label}
        onBackAction={onBack}
      />
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <AccountInfoSection
          accountName={currentAccountName}
          exchange={exchange}
        />
        <BasicParamsSection
          value={form.basic}
          onChangeAction={form.updateBasic}
        />
        <DynamicParamsSection
          schema={template.paramsSchema}
          values={form.dynamic}
          onFieldChangeAction={form.updateDynamic}
          productType={form.basic.productType} 
        />
        <ErrorBanner message={form.error} />
        <FormActions
          submitting={form.submitting}
          onCancelAction={onBack}
          onSubmitAction={form.submit}
          submitText={submitText}
          submittingText={submittingText}
        />
      </main>
    </div>
  );
}
