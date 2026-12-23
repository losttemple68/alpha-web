/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { StrategyModelResponse } from '@/types/strategy.response.dto';
import { BacktestTaskCreateRequest } from '@/types/backtest.request.dto';
import {
  Exchange,
  KlineInterval,
} from '@/types/common_enum';
import {
  PositionSide,
  ProductType,
  SymbolList,
} from '@/types/strategy';
import { GridMode } from '@/types/grid_enum';

export interface BasicFormState {
  symbol: string;
  positionSide: PositionSide | undefined;
  productType: ProductType;
  leverage: number;
  initialCapital: string;
  maxHoldOrders: number;

  // 回测独有
  startTs: number;
  endTs: number;
  interval: KlineInterval;
  limit: number;
}

const now = Math.floor(Date.now() / 1000);

const DEFAULT_BASIC: BasicFormState = {
  symbol: SymbolList.BTCUSDT,
  positionSide: PositionSide.LONG,
  productType: ProductType.USDT_FUTURES,
  leverage: 5,
  initialCapital: '1000',
  maxHoldOrders: 6,

  startTs: now - 7 * 24 * 3600,
  endTs: now,
  interval: KlineInterval.M1,
  limit: 1000,
};

export function useCreateBacktestForm(params: {
  template: StrategyModelResponse | undefined;
  apiId: number | null;
  exchange: Exchange;
  onSubmitAction: (payload: BacktestTaskCreateRequest) => Promise<void>;
}) {
  const { template, apiId, exchange, onSubmitAction } = params;

  const [basic, setBasic] = useState<BasicFormState>({ ...DEFAULT_BASIC });
  const [dynamic, setDynamic] = useState<Record<string, unknown>>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const initDynamic = useCallback((s: StrategyModelResponse) => {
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

    // grid_mode 默认兜底为 AUTO（如果有该字段且没默认值）
    if ('grid_mode' in initial && !initial.grid_mode) {
      initial.grid_mode = GridMode.AUTO;
    }

    setDynamic(initial);
  }, []);

  useEffect(() => {
    if (template) {
      initDynamic(template);
    } else {
      setDynamic({});
    }
  }, [template, initDynamic]);

  const updateBasic = useCallback(
    <K extends keyof BasicFormState>(key: K, value: BasicFormState[K]) => {
      setBasic(prev => ({ ...prev, [key]: value }));
    },
    []
  );

  const updateDynamic = useCallback((key: string, value: unknown) => {
    setDynamic(prev => ({ ...prev, [key]: value }));
  }, []);

  // 现货强制 grid_mode = SINGLE_LONG（与创建策略一致）
  useEffect(() => {
    if (!template?.paramsSchema?.some(s => s.name === 'grid_mode')) return;

    if (basic.productType === ProductType.SPOT) {
      setDynamic(prev => {
        if (prev.grid_mode === GridMode.SINGLE_LONG) return prev;
        return { ...prev, grid_mode: GridMode.SINGLE_LONG };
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

    if (basic.startTs <= 0 || basic.endTs <= 0) return '请选择回测时间范围';
    if (basic.startTs >= basic.endTs) return '开始时间必须早于结束时间';
    if (basic.limit <= 0) return 'K线数量必须大于 0';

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

      // 提交前兜底：现货强制 SINGLE_LONG
      const finalParams =
        basic.productType === ProductType.SPOT
          ? { ...dynamic, grid_mode: GridMode.SINGLE_LONG }
          : dynamic;

      const payload: BacktestTaskCreateRequest = {
        apiId,
        symbol: basic.symbol.trim(),
        positionSide: basic.positionSide,
        productType: basic.productType,
        leverage: basic.leverage,
        initialCapital: basic.initialCapital,
        maxHoldOrders: basic.maxHoldOrders,
        code: template.code,
        params: finalParams,

        startTs: basic.startTs,
        endTs: basic.endTs,
        interval: basic.interval,
        limit: basic.limit,
        exchange,
      };

      console.debug('create backtest payload:', payload);
      await onSubmitAction(payload);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }, [validate, template, apiId, basic, dynamic, exchange, onSubmitAction]);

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