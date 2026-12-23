/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { FormSection } from './FormSection';
import { FormField } from './FormField';
import { BasicFormState } from '@/hooks/useCreateStrategyConfigForm';
import { getSymbolOptions, POSITION_SIDES, PositionSide, PRODUCT_TYPES, ProductType} from '@/types/strategy';

const inputCls =
  'w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed';

export function BasicParamsSection({
  value,
  onChangeAction,
}: {
  value: BasicFormState;
  onChangeAction: <K extends keyof BasicFormState>(key: K, v: BasicFormState[K]) => void;
}) {
  const isSpot = value.productType === ProductType.SPOT;

  return (
    <FormSection title="基础参数">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField label="策略名称">
          <input
            type="text"
            value={value.configName}
            onChange={e => onChangeAction('configName', e.target.value)}
            className={inputCls}
            placeholder=""
          />
        </FormField>
        <FormField label="交易对" required>
          <select
            value={value.symbol}
            onChange={e => onChangeAction('symbol', e.target.value)}
            className={inputCls}
          >
            {getSymbolOptions().map(item => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="持仓方向" required>
          <select
            value={value.positionSide}
            onChange={(e) => onChangeAction('positionSide', e.target.value as PositionSide)}
            className={inputCls}
          >
            {POSITION_SIDES.map(item => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="产品类型" required>
          <select
            value={value.productType}
            onChange={e => {
              const pt = e.target.value as ProductType;
              onChangeAction('productType', pt);
              // 切换到现货的时候，同步把杠杆改成1
              if (pt === ProductType.SPOT) {
                onChangeAction('leverage', 1);
              }
            }}
            className={inputCls}
          >
            {PRODUCT_TYPES.map(item => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="杠杆倍数" required>
          <input
            type="number"
            min={1}
            disabled={isSpot}
            value={value.leverage}
            onChange={e => onChangeAction('leverage', Number(e.target.value))}
            className={inputCls}
          />
        </FormField>
        <FormField label="策略初始资金" required>
          <input
            type="number"
            min={0}
            step="50"
            value={value.initialCapital}
            onChange={e => onChangeAction('initialCapital', e.target.value)}
            className={inputCls}
          />
        </FormField>
        <FormField label="最大持仓单数" required>
          <input
            type="number"
            min={0}
            value={value.maxHoldOrders}
            onChange={e => onChangeAction('maxHoldOrders', Number(e.target.value))}
            className={inputCls}
          />
        </FormField>
      </div>
    </FormSection>
  );
}
