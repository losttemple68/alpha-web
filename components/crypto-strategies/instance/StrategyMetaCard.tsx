/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import React, { useState, useEffect } from 'react';
import { POSITION_SIDES, StrategyInstanceStatus } from '@/types/strategy';
import { StrategyRunningMetaBase } from '@/types/strategy.response.dto';

interface Props {
  meta: StrategyRunningMetaBase;
}

export default function StrategyMetaCard({ meta }: Props) {
  const [durationText, setDurationText] = useState<string>('-');

  const calcDuration = (startTime: string | number | Date) => {
    try {
      const start = new Date(startTime).getTime();
      if (isNaN(start)) return '-';
      const diff = Date.now() - start;
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (d > 0) return `${d}天 ${h}h ${m}m`;
      return `${h}h ${m}m`;
    } catch {
      return '-';
    }
  };

  useEffect(() => {
    const refresh = () => setDurationText(calcDuration(meta.startTime));
    refresh();
    const timer = setInterval(refresh, 60 * 1000);
    return () => clearInterval(timer);
  }, [meta.startTime]);

  const formatNumber = (num: number | string) => {
    if (num === null || num === undefined) return '-';
    const parsed = Number(num);
    if (isNaN(parsed)) return num;
    return parsed % 1 === 0 ? parsed.toString() : parsed.toFixed(2);
  };

  const renderStatusBadge = (status: string) => {
    let badgeClass = 'bg-green-50 text-green-700 border border-green-200';
    const upperStatus = String(status).toUpperCase();
    if (upperStatus === StrategyInstanceStatus.Stopped || upperStatus === 'CLOSED') {
      badgeClass = 'bg-red-50 text-red-700 border border-red-200';
    } else if (upperStatus === 'PENDING' || upperStatus === StrategyInstanceStatus.Paused) {
      badgeClass = 'bg-amber-50 text-amber-700 border border-amber-200';
    } else if (upperStatus === StrategyInstanceStatus.Running || upperStatus === 'ACTIVE') {
      badgeClass = 'bg-green-50 text-green-700 border border-green-200';
    } else if (upperStatus === 'UNKNOWN') {
      badgeClass = 'bg-gray-50 text-gray-600 border border-gray-200';
    }

    return (
      <span className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${badgeClass}`}>
        {status}
      </span>
    );
  };

  const fields = [
    { label: '实例名称', value: meta.instanceName },
    { label: '持仓方向', value: POSITION_SIDES.find((s) => s.value === meta.positionSide)?.label ?? meta.positionSide },
    { label: '策略编码', value: meta.code },
    { label: '交易对', value: meta.symbol },
    { label: '产品类型', value: meta.productType },
    { label: '杠杆倍数', value: `${meta.leverage}x` },
    { label: '初始资金', value: formatNumber(meta.initialCapital) },
    { label: '最大持仓单数', value: meta.maxHoldOrders },
    { label: '启动时间', value: new Date(meta.startTime).toLocaleString('zh-CN', { hour12: false }) },
    { label: '运行状态', value: meta.status, isStatus: true },
    { label: '运行时长', value: durationText },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 shadow-sm hover:shadow-md transition-shadow duration-200">
      {/* 头部：标题 + 策略ID */}
      <div className="flex flex-wrap items-center mb-4 pb-3 border-b border-gray-100 gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-medium text-gray-700">策略实例参数</h2>
          <span
            className="text-sm font-mono text-gray-800 bg-gray-100 px-2 py-0.5 rounded truncate"
            title={meta.strategyId}
          >
            {meta.strategyId}
          </span>
        </div>
      </div>

      {/* 自适应网格：运行状态和运行时长已移到下方 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-y-4 gap-x-3">
        {fields.map((field, index) => (
          <div key={index} className="min-w-0">
            <span className="block text-xs text-gray-500 mb-0.5">{field.label}</span>
            {field.isStatus ? (
              <div className="h-5 flex items-center">
                {renderStatusBadge(String(field.value))}
              </div>
            ) : (
              <span
                className="block text-sm text-gray-900 truncate"
                title={String(field.value)}
              >
                {field.value ?? '-'}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}