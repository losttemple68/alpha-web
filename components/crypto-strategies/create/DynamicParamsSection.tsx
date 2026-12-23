/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { FormSection } from './FormSection';
import { DynamicField } from './DynamicField';
import { ParamSchemaItem } from '@/types/strategy.response.dto';
import { ProductType } from '@/types/strategy'; // 确保引入了 ProductType

export function DynamicParamsSection({
  schema,
  values,
  onFieldChangeAction,
  productType,
}: {
  schema: ParamSchemaItem[] | undefined;
  values: Record<string, unknown>;
  onFieldChangeAction: (key: string, v: unknown) => void;
  productType: ProductType; // 【新增】补上类型定义
}) {
  if (!schema || schema.length === 0) return null;

  return (
    <FormSection title="策略参数">
      <div className="grid grid-cols-2 gap-x-6">
        {schema.map((item) => {
          // 判断是否现货
          const isSpot = productType === ProductType.SPOT;
          
          // 现货时，且当前字段是 grid_mode 时禁用
          const isDisabled = isSpot && item.name === 'grid_mode';

          // 现货且是 grid_mode 时，只保留做多选项
          const currentOptions = isDisabled
            ? (item.options?.filter((opt) => opt === 'SINGLE_LONG') ?? ['SINGLE_LONG'])
            : item.options;

          return (
            <DynamicField
              key={item.name}
              name={item.name}
              label={item.label}
              // 覆盖 schema，传入过滤后的 options
              schema={{ ...item, options: currentOptions }} 
              value={values[item.name]}
              onChangeAction={(val) => onFieldChangeAction(item.name, val)}
              disabled={isDisabled} // 【新增】传给下层禁用
            />
          );
        })}
      </div>
    </FormSection>
  );
}