/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { KlineInterval } from '@/types/common_enum';
import { useBacktest } from '@/hooks/useBacktest';
import { SymbolTimeRange } from '@/types/backtest.response.dto';
import type { BasicFormState } from '@/hooks/useCreateBacktestForm';
import {
  tsToDateTimeLocal,
  dateTimeLocalToTs,
} from '@/utils/time';

const inputClass =
  'mt-1 w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition';

const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000;

export function BacktestKlineSection({
  value,
  exchange,
  onChangeAction,
}: {
  value: BasicFormState;
  exchange: string;
  onChangeAction: <K extends keyof BasicFormState>(
    key: K,
    value: BasicFormState[K]
  ) => void;
}) {
  const { getBacktestSupportTimeRange } = useBacktest();
  const [ranges, setRanges] = useState<SymbolTimeRange[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError('');
        const res = await getBacktestSupportTimeRange();
        if (cancelled) return;
        setRanges(res.symbolRanges || []);
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [getBacktestSupportTimeRange]);

  /** 按 exchange + symbol 筛选 */
  const symbolRanges = useMemo(() => {
    return ranges.filter(
      r => r.exchange === exchange && r.symbol === value.symbol
    );
  }, [ranges, exchange, value.symbol]);

  /** 按当前 interval 筛选 */
  const availableRanges = useMemo(() => {
    if (!value.interval) return symbolRanges;
    return symbolRanges.filter(r => r.interval === value.interval);
  }, [symbolRanges, value.interval]);

  /** 当前选中的 symbol + interval 对应的时间范围 */
  const currentRange = useMemo(() => {
    if (!availableRanges.length) return undefined;
    return availableRanges[0];
  }, [availableRanges]);

  /** interval 变化或范围变化时，校验并默认最近两周（从起始时间开始算） */
  useEffect(() => {
    if (!currentRange) return;

    const { startTs, endTs } = currentRange;

    // 默认结束时间：起始时间 + 14 天，且不超过支持范围结束
    const defaultEndTs = Math.min(startTs + TWO_WEEKS_MS, endTs);

    const startValid =
      value.startTs >= startTs && value.startTs <= endTs;
    const endValid =
      value.endTs >= startTs && value.endTs <= endTs;

    // 若当前值不在支持范围内，或未选择，则重置为默认范围
    const shouldResetStart =
      !startValid || value.startTs === 0 || value.startTs === undefined;
    const shouldResetEnd =
      !endValid || value.endTs === 0 || value.endTs === undefined;

    if (shouldResetStart) {
      onChangeAction('startTs', startTs);
    }

    if (shouldResetEnd) {
      // 如果开始时间被重置，结束时间也按“开始 + 14天”算
      onChangeAction('endTs', defaultEndTs);
    } else if (endValid && value.endTs < value.startTs) {
      // 结束时间早于开始时间，兜底修正
      onChangeAction('endTs', Math.min(value.startTs + TWO_WEEKS_MS, endTs));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRange]);

  if (loading) {
    return (
      <section className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5">
        <div className="py-8 text-center text-sm text-gray-500">
          加载支持的时间范围中...
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5">
        <div className="py-8 text-center text-sm text-red-500">
          加载时间范围失败：{error}
        </div>
      </section>
    );
  }

  if (!symbolRanges.length) {
    return (
      <section className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5">
        <div className="py-8 text-center text-sm text-gray-500">
          当前交易对暂不支持回测
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-gray-900">回测范围</h2>
        <p className="text-xs text-gray-500 mt-1">
          设置回测时间范围、K 线间隔和数量（默认最近两周）
        </p>
        {currentRange && (
          <p className="text-xs text-gray-400 mt-1">
            支持范围：{currentRange.startDate} ~ {currentRange.endDate}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-sm text-gray-600">开始时间</span>
          <input
            type="datetime-local"
            value={tsToDateTimeLocal(value.startTs)}
            min={currentRange ? tsToDateTimeLocal(currentRange.startTs) : undefined}
            max={currentRange ? tsToDateTimeLocal(currentRange.endTs) : undefined}
            onChange={e =>
              onChangeAction('startTs', dateTimeLocalToTs(e.target.value))
            }
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className="text-sm text-gray-600">结束时间</span>
          <input
            type="datetime-local"
            value={tsToDateTimeLocal(value.endTs)}
            min={currentRange ? tsToDateTimeLocal(currentRange.startTs) : undefined}
            max={currentRange ? tsToDateTimeLocal(currentRange.endTs) : undefined}
            onChange={e =>
              onChangeAction('endTs', dateTimeLocalToTs(e.target.value))
            }
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className="text-sm text-gray-600">K 线间隔</span>
          <select
            value={value.interval}
            onChange={e =>
              onChangeAction('interval', e.target.value as KlineInterval)
            }
            className={`${inputClass} bg-white`}
          >
            {Object.values(KlineInterval).map(i => {
              const supported = symbolRanges.some(r => r.interval === i);
              return (
                <option key={i} value={i} disabled={!supported}>
                  {i}
                  {!supported ? '（不支持）' : ''}
                </option>
              );
            })}
          </select>
        </label>

        <label className="block">
          <span className="text-sm text-gray-600">K 线数量</span>
          <input
            type="number"
            value={value.limit}
            onChange={e => onChangeAction('limit', Number(e.target.value))}
            className={inputClass}
          />
        </label>
      </div>
    </section>
  );
}