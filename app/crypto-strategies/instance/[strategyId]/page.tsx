/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/crypto-strategies/instance/[strategyId]/page.tsx
'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { StrategyRunningMetaBase } from '@/types/strategy.response.dto';
import {
  StrategyPositionListResp,
  StrategyRiskResp,
} from '@/types/strategy-instance-response.dto';
import { useStrategyInstance } from '@/hooks/useStrategyInstance';
import { showErrorAlert } from '@/lib/toast';
import StrategyMetaCard from '@/components/crypto-strategies/instance/StrategyMetaCard';
import PositionListTab from '@/components/crypto-strategies/instance/tables/PositionListTab';
import RiskTab from '@/components/crypto-strategies/instance/tables/RiskTab';
import ProfitTab from '@/components/crypto-strategies/instance/tables/ProfitTab';
import DailyProfitTab from '@/components/crypto-strategies/instance/tables/DailyProfitTab';
import StrategyLogTab from '@/components/crypto-strategies/instance/tables/StrategyLogTab';
import { PositionSide } from '@/types/strategy';
import { StrategyProfitDailyListResp, StrategyProfitSummaryResp } from '@/types/profit.dto';

type TabKey = 'positionList' | 'risk' | 'profit' | 'dailyProfit' | 'log';

export default function StrategyInstanceDetailPage() {
  const router = useRouter();
  const {
    getPositionList,
    getStrategyRisk,
    getStrategyProfitSummary,
    getStrategyProfitDailyList,
  } = useStrategyInstance();
  const params = useParams<{ strategyId: string }>();
  const strategyId = params.strategyId;

  // ✅ 惰性初始化：首帧就同步读到 meta，避免"加载中"结构被替换
  const [meta, setMeta] = useState<StrategyRunningMetaBase | null>(() => {
    if (typeof window === 'undefined' || !strategyId) return null;
    const stored = sessionStorage.getItem(`strategy_meta_${strategyId}`);
    if (!stored) return null;
    try {
      return JSON.parse(stored) as StrategyRunningMetaBase;
    } catch (e) {
      console.error('JSON.parse meta 失败', e);
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState<TabKey>('positionList');

  const [positionList, setPositionList] = useState<StrategyPositionListResp | null>(null);
  const [riskData, setRiskData] = useState<StrategyRiskResp | null>(null);
  const [profitData, setProfitData] = useState<StrategyProfitSummaryResp | null>(null);
  const [dailyProfitData, setDailyProfitData] = useState<StrategyProfitDailyListResp | null>(null);

  const [loadingPosition, setLoadingPosition] = useState(false);
  const [loadingRisk, setLoadingRisk] = useState(false);
  const [loadingProfit, setLoadingProfit] = useState(false);
  const [loadingDailyProfit, setLoadingDailyProfit] = useState(false);

  const loadedRef = useRef({
    positionList: false,
    risk: false,
    profit: false,
    dailyProfit: false,
  });

  useEffect(() => {
    if (!strategyId) return;
    const stored = sessionStorage.getItem(`strategy_meta_${strategyId}`);
    if (stored) {
      try {
        setMeta(JSON.parse(stored) as StrategyRunningMetaBase);
      } catch (e) {
        console.error('JSON.parse meta 失败', e);
        showErrorAlert('策略基础信息解析失败');
      }
    }
  }, [strategyId]);

  useEffect(() => {
    if (!strategyId) return;

    const load = async () => {
      const flag = loadedRef.current;
      try {
        if (activeTab === 'positionList' && !flag.positionList) {
          flag.positionList = true;
          setLoadingPosition(true);
          const data = await getPositionList(strategyId);
          setPositionList(data);
        } else if (activeTab === 'risk' && !flag.risk) {
          flag.risk = true;
          setLoadingRisk(true);
          const data = await getStrategyRisk(strategyId);
          setRiskData(data);
        } else if (activeTab === 'profit' && !flag.profit) {
          flag.profit = true;
          setLoadingProfit(true);
          const data = await getStrategyProfitSummary(strategyId);
          setProfitData(data);
        } else if (activeTab === 'dailyProfit' && !flag.dailyProfit) {
          flag.dailyProfit = true;
          setLoadingDailyProfit(true);
          const data = await getStrategyProfitDailyList(strategyId);
          setDailyProfitData(data);
        }
      } catch (err) {
        showErrorAlert(err instanceof Error ? err.message : '请求失败');
        console.error(err);
      } finally {
        setLoadingPosition(false);
        setLoadingRisk(false);
        setLoadingProfit(false);
        setLoadingDailyProfit(false);
      }
    };

    load();
  }, [
    activeTab,
    strategyId,
    getPositionList,
    getStrategyRisk,
    getStrategyProfitSummary,
    getStrategyProfitDailyList,
  ]);

  if (!meta) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f8f9fa] p-8">
        <div className="flex flex-col items-center gap-4 text-[#5f6368]">
          <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#e8eaed] border-t-[#0b57d0]" />
          <span className="text-sm">正在加载策略参数…</span>
        </div>
      </div>
    );
  }

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'positionList', label: '持仓列表' },
    { key: 'risk', label: '持仓风险' },
    { key: 'profit', label: '策略盈亏' },
    { key: 'dailyProfit', label: '每日盈亏' },
    { key: 'log', label: '策略日志' },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <div className="mx-auto max-w-300 px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-6 px-1">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="返回"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5f6368] transition-colors duration-200 hover:bg-[#f1f3f4] active:bg-[#e8eaed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b57d0]/40"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20"
                viewBox="0 96 960 960"
                width="20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M760 856 400 496l360-360-56-56-416 416 416 416 56-56Z" />
              </svg>
            </button>

            <h1 className="text-[22px] font-medium leading-10 tracking-tight text-[#1f1f1f]">
              策略实例
            </h1>
          </div>
        </header>
        <div className="mb-6">
          <StrategyMetaCard meta={meta} />
        </div>

        <section className="rounded-[28px] bg-white p-2 shadow-[0_1px_3px_0_rgba(60,64,67,0.3),0_4px_8px_3px_rgba(60,64,67,0.15)] sm:p-3">
          <div className="flex justify-center sm:justify-start">
            <div
              role="tablist"
              aria-label="策略实例数据视图"
              className="flex w-full gap-1 overflow-x-auto rounded-full bg-[#f1f3f4] p-1 sm:w-auto"
            >
              {tabs.map((t) => {
                const isActive = activeTab === t.key;
                return (
                  <button
                    key={t.key}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(t.key)}
                    className={`flex-1 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition-[color,background-color,box-shadow] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#0b57d0]/40 sm:flex-none ${
                      isActive
                        ? 'bg-white text-[#0b57d0] shadow-[0_1px_2px_0_rgba(60,64,67,0.3),0_1px_3px_1px_rgba(60,64,67,0.15)]'
                        : 'text-[#444746] hover:bg-[#e8eaed] active:bg-[#dfe1e5]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative mt-3 min-h-105 rounded-3xl p-3 sm:p-5">
            <div className={activeTab === 'positionList' ? 'block' : 'hidden'}>
              <PositionListTab
                data={positionList}
                loading={loadingPosition}
                positionSide={meta?.positionSide as PositionSide}
              />
            </div>
            <div className={activeTab === 'risk' ? 'block' : 'hidden'}>
              <RiskTab
                data={riskData}
                loading={loadingRisk}
                productType={meta?.productType}
                initialCapital={meta?.initialCapital}
              />
            </div>
            <div className={activeTab === 'profit' ? 'block' : 'hidden'}>
              <ProfitTab data={profitData} loading={loadingProfit} strategyId={strategyId} />
            </div>
            <div className={activeTab === 'dailyProfit' ? 'block' : 'hidden'}>
              <DailyProfitTab data={dailyProfitData} loading={loadingDailyProfit} />
            </div>
            <div className={activeTab === 'log' ? 'block' : 'hidden'}>
              <StrategyLogTab strategyId={strategyId} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}