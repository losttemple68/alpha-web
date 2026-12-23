/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useState, useCallback, useMemo, useEffect } from 'react';
import { StrategyModelResponse, StrategyConfigResponse } from '@/types/strategy.response.dto';
import { CreateStrategyConfigRequest, UpdateStrategyConfigRequest } from '@/types/strategy.request.dto';
import { PositionSide, ProductType, SymbolList } from '@/types/strategy';

export interface BasicFormState {
  symbol: string;
  positionSide: PositionSide | undefined;
  productType: ProductType;
  leverage: number;
  initialCapital: string;
  maxHoldOrders: number;
  configName: string;
}

const DEFAULT_BASIC: BasicFormState = {
  symbol: SymbolList.BTCUSDT,
  positionSide: PositionSide.LONG,
  productType: ProductType.USDT_FUTURES,
  leverage: 5,
  initialCapital: "1000",
  maxHoldOrders: 6,
  configName: '',
};

function buildKeyIndex(obj: Record<string, unknown> | null | undefined) {
  const idx: Record<string, unknown> = {};
  if (!obj) return idx;
  for (const [k, v] of Object.entries(obj)) {
    idx[k] = v;
    idx[k.replace(/[A-Z]/g, (m) => '_' + m.toLowerCase())] = v; // snake
    idx[k.replace(/_([a-z])/g, (_, c) => c.toUpperCase())] = v; // camel
  }
  return idx;
}

export function useCreateStrategyForm(params: {
  template: StrategyModelResponse | undefined;
  apiId: number | null;
  /** 创建回调，创建模式必填 */
  onSubmitAction: (payload: CreateStrategyConfigRequest) => Promise<void>;
  /** 编辑回调，编辑模式传入 */
  onEditSubmitAction?: (payload: UpdateStrategyConfigRequest) => Promise<void>;
  /** 存在即为编辑模式 */
  editData?: StrategyConfigResponse | null;
}) {
  const { template, apiId, onSubmitAction, onEditSubmitAction, editData } = params;

  const [basic, setBasic] = useState<BasicFormState>(() => {
    if (editData) {
      return {
        symbol: editData.symbol,
        positionSide: editData.positionSide,
        productType: editData.productType,
        leverage: editData.leverage,
        initialCapital: String(editData.initialCapital),
        maxHoldOrders: editData.maxHoldOrders,
        configName: editData.configName,
      };
    }
    return { ...DEFAULT_BASIC };
  });

  const [dynamic, setDynamic] = useState<Record<string, unknown>>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!editData) return;
    setBasic({
      symbol: editData.symbol,
      positionSide: editData.positionSide,
      productType: editData.productType,
      leverage: editData.leverage,
      initialCapital: String(editData.initialCapital),
      maxHoldOrders: editData.maxHoldOrders,
      configName: editData.configName,
    });
  }, [editData]);

  /**
   * initDynamic：
   * 有editData：回填编辑params
   * 无editData：走schema默认值（原有逻辑不变）
   */
  const initDynamic = useCallback((s: StrategyModelResponse, editOrigin?: StrategyConfigResponse) => {
    if (editOrigin) {
      const schemaNames = (s.paramsSchema ?? []).map((x) => x.name); // snake_case
      const idx = buildKeyIndex(editOrigin.params as Record<string, unknown> | null);

      const mapped: Record<string, unknown> = {};
      for (const name of schemaNames) {
        if (name in idx) mapped[name] = idx[name];
      }
      console.log('[initDynamic] mapped params =', mapped);
      setDynamic(mapped);
      return;
    }
    const initial: Record<string, unknown> = {};
    const schemaList = s.paramsSchema ?? [];
    for (const schemaObj of schemaList) {
      const key = schemaObj.name;
      if (schemaObj.default !== undefined) {
        initial[key] = schemaObj.default;
      } else if (schemaObj.type === 'boolean') {
        initial[key] = false;
      } else if (schemaObj.type === 'number' || schemaObj.type === 'integer') {
        initial[key] = schemaObj.minimum ?? 0;
      } else if (schemaObj.type === 'array') {
        initial[key] = [];
      } else {
        initial[key] = '';
      }
    }
    setDynamic(initial);
  }, []);

  useEffect(() => {
    if (template) {
      initDynamic(template, editData ?? undefined);
    } else {
      setDynamic({});
    }
    // editData切换时重新初始化basic状态（编辑页面路由切换）
  }, [template, editData, initDynamic]);

  const updateBasic = useCallback(
    <K extends keyof BasicFormState>(key: K, value: BasicFormState[K]) => {
      setBasic((prev) => ({
        ...prev,
        [key]: value,
      } as BasicFormState));
    },
    []
  );

  const updateDynamic = useCallback((key: string, value: unknown) => {
    setDynamic((prev) => ({ ...prev, [key]: value }));
  }, []);

  useEffect(() => {
    // 【修正】schema 里的 name 是 snake_case (grid_mode)，不是驼峰 gridMode
    if (!template?.paramsSchema?.some((s) => s.name === 'grid_mode')) return;

    if (basic.productType === ProductType.SPOT) {
      setDynamic((prev) => {
        // 【修正】dynamic 里的 key 也是 snake_case
        if (prev.grid_mode === 'SINGLE_LONG') return prev;
        return { ...prev, grid_mode: '' };
      });
    }
  }, [basic.productType, template]);

  const validate = useCallback((): string => {
    if (!apiId) return '请先在顶部选择 API 账户';
    if (!template) return '策略模板未加载';
    if (!basic.symbol.trim()) return '请填写交易对';
    if (!basic.positionSide) return '请选择持仓方向';
    if (!basic.productType) return '请选择产品类型';
    if (basic.leverage < 1) return '杠杆倍数至少为 1';
    const capitalNum = parseFloat(basic.initialCapital.trim());
    if (isNaN(capitalNum)) return '初始资金请输入合法数字';
    if (capitalNum < 0) return '初始资金不能为负';
    if (basic.maxHoldOrders < 0) return '最大持仓单数不能为负';
    return '';
  }, [apiId, template, basic]);

  const submit = useCallback(async () => {
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }
    if (!template || !apiId || !basic.positionSide || !basic.productType) return;

    try {
      setSubmitting(true);
      setError('');

      // 【新增】提交前兜底：如果是现货，强制要求 grid_mode 为 SINGLE_LONG
      const finalParams = basic.productType === ProductType.SPOT 
        ? { ...dynamic, grid_mode: 'SINGLE_LONG' } 
        : dynamic;

      if (editData) {
        // ========== 编辑模式：构造UpdateStrategyConfigRequest ==========
        if (!onEditSubmitAction) {
          setError('编辑回调未提供');
          return;
        }
        const payload: UpdateStrategyConfigRequest = {
          apiId,
          symbol: basic.symbol.trim(),
          positionSide: basic.positionSide,
          productType: basic.productType,
          leverage: basic.leverage,
          initialCapital: basic.initialCapital,
          maxHoldOrders: basic.maxHoldOrders,
          code: template.code,
          params: finalParams, // 【修改】这里用 finalParams
          configId: editData.configId,
          configName: basic.configName,
        };
        console.debug('edit payload:', payload);
        await onEditSubmitAction(payload);
      } else {
        // ========== 创建模式，原有逻辑完全保留 ==========
        const payload: CreateStrategyConfigRequest = {
          apiId,
          symbol: basic.symbol.trim(),
          positionSide: basic.positionSide,
          productType: basic.productType,
          leverage: basic.leverage,
          initialCapital: basic.initialCapital,
          maxHoldOrders: basic.maxHoldOrders,
          code: template.code,
          params: finalParams, // 【修改】这里用 finalParams
          configName: basic.configName
        };
        console.debug('create payload:', payload);
        await onSubmitAction(payload);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }, [validate, template, apiId, basic, dynamic, editData, onSubmitAction, onEditSubmitAction]);

  return useMemo(
    () => ({
      basic,
      dynamic,
      error,
      submitting,
      updateBasic,
      updateDynamic,
      setError,
      submit,
    }),
    [basic, dynamic, error, submitting, updateBasic, updateDynamic, submit]
  );
}
