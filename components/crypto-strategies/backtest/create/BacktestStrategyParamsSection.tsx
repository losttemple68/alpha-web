/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { DynamicField } from '@/components/crypto-strategies/create/DynamicField';
import { FormSection } from '@/components/crypto-strategies/create/FormSection';
import { StrategyModelResponse, ParamSchemaItem } from '@/types/strategy.response.dto';
import { PositionSide, ProductType, SymbolList } from '@/types/strategy';
import { BasicFormState } from '@/hooks/useCreateBacktestForm';

interface Props {
  template: StrategyModelResponse;
  value: BasicFormState;
  dynamic: Record<string, unknown>;
  onChangeAction: <K extends keyof BasicFormState>(
    key: K,
    value: BasicFormState[K]
  ) => void;
  onDynamicChangeAction: (key: string, value: unknown) => void;
}

const inputClass =
  'mt-1 w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition disabled:bg-gray-100 disabled:text-gray-500';

export function BacktestStrategyParamsSection({
  template,
  value,
  dynamic,
  onChangeAction,
  onDynamicChangeAction,
}: Props) {
  const isSpot = value.productType === ProductType.SPOT;

  return (
    <section className="space-y-5">
      {/* 公共策略参数 */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-gray-900">
            策略公共参数 · {template.label}
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            配置交易对、仓位方向和资金参数
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <label className="block">
            <span className="text-sm text-gray-600">交易对</span>
            <select
              value={value.symbol}
              onChange={e => onChangeAction('symbol', e.target.value)}
              className={`${inputClass} bg-white`}
            >
              {Object.values(SymbolList).map(sym => (
                <option key={sym} value={sym}>
                  {sym}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm text-gray-600">持仓方向</span>
            <select
              value={value.positionSide ?? ''}
              onChange={e =>
                onChangeAction('positionSide', e.target.value as PositionSide)
              }
              disabled={isSpot}
              className={`${inputClass} bg-white`}
            >
              {Object.values(PositionSide).map(side => (
                <option key={side} value={side}>
                  {side}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm text-gray-600">产品类型</span>
            <select
              value={value.productType}
              onChange={e =>
                onChangeAction('productType', e.target.value as ProductType)
              }
              className={`${inputClass} bg-white`}
            >
              {Object.values(ProductType).map(type => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm text-gray-600">杠杆倍数</span>
            <input
              type="number"
              value={value.leverage}
              disabled={isSpot}
              onChange={e => onChangeAction('leverage', Number(e.target.value))}
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="text-sm text-gray-600">初始资金</span>
            <input
              value={value.initialCapital}
              onChange={e => onChangeAction('initialCapital', e.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="text-sm text-gray-600">最大持仓订单数</span>
            <input
              type="number"
              value={value.maxHoldOrders}
              onChange={e =>
                onChangeAction('maxHoldOrders', Number(e.target.value))
              }
              className={inputClass}
            />
          </label>
        </div>
      </div>

      {/* 动态策略参数：完全参考创建策略 */}
      {template.paramsSchema && template.paramsSchema.length > 0 && (
        <FormSection title="策略参数">
          <div className="grid grid-cols-2 gap-x-6">
            {template.paramsSchema.map((item: ParamSchemaItem) => {
              const isDisabled = isSpot && item.name === 'grid_mode';

              const currentOptions = isDisabled
                ? (item.options?.filter(opt => opt === 'SINGLE_LONG') ?? [
                    'SINGLE_LONG',
                  ])
                : item.options;

              return (
                <DynamicField
                  key={item.name}
                  name={item.name}
                  label={item.label}
                  schema={{ ...item, options: currentOptions }}
                  value={dynamic[item.name]}
                  onChangeAction={val => onDynamicChangeAction(item.name, val)}
                  disabled={isDisabled}
                />
              );
            })}
          </div>
        </FormSection>
      )}
    </section>
  );
}