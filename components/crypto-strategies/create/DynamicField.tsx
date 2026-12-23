/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { FormField } from './FormField';
import { ParamSchemaItem } from '@/types/strategy.response.dto';

type DynamicFieldProps = {
  name: string;
  label: string;
  schema: ParamSchemaItem;
  value: unknown;
  onChangeAction: (val: unknown) => void;
  disabled?: boolean; // 【新增】禁用状态
};

export function DynamicField({ name, label, schema, value, onChangeAction, disabled }: DynamicFieldProps) {
  const options = schema.options ?? [];
  
  // 存在options数组：渲染下拉选择框
  if (Array.isArray(options) && options.length > 0) {
    const selectVal = String(value ?? '');
    // console.log('[DynamicField] select mode, selectVal=', selectVal, 'disabled=', disabled);
    return (
      <FormField label={label}>
        <select
          name={name}
          value={selectVal}
          disabled={disabled} // 【新增】绑定禁用
          onChange={(e) => {
            const v = e.target.value;
            // console.log('[DynamicField] select onChange', name, '=>', v);
            onChangeAction(v);
          }}
          // 【新增】根据 disabled 切换灰色不可点击样式
          className={`w-full px-2 py-1 border rounded ${
            disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'
          }`}
        >
          {options.map((optVal: string) => (
            <option key={optVal} value={optVal}>
              {optVal}
            </option>
          ))}
        </select>
      </FormField>
    );
  }

  // 无options：普通输入框，number / string
  const inputVal = String(value ?? '');
  // console.log('[DynamicField] input mode, inputVal=', inputVal);
  return (
    <FormField label={label}>
      <input
        name={name}
        type={schema.type === 'number' || schema.type === 'integer' ? 'number' : 'text'}
        value={inputVal}
        disabled={disabled} // 【新增】兼容输入框禁用
        onChange={(e) => {
          const raw = e.target.value;
          console.log('[DynamicField] input onChange', name, 'raw=', raw);
          if (schema.type === 'number' || schema.type === 'integer') {
            // 空输入传 null，不要 undefined，避免 value="undefined"
            onChangeAction(raw ? Number(raw) : null);
          } else {
            onChangeAction(raw);
          }
        }}
        // 【新增】根据 disabled 切换样式
        className={`w-full px-2 py-1 border rounded ${
          disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'
        }`}
      />
    </FormField>
  );
}