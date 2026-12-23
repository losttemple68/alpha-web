/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */



interface ProfitBaseSchema {
  profitLoss: string;
  calcProfitLoss: string;
  tradingFee: string;
  fundingFee: string;
  dailyTurnover: string;
  totalProfitLoss: string;
  totalCalcProfitLoss: string;
  totalTradingFee: string;
  totalFundingFee: string;
  cumulativeTurnover: string;
  currentAsset: string;
  date:string;
}

export interface StrategyProfitBaseSchema extends ProfitBaseSchema {
  strategyId: string;
  initialCapital: string;
  peakAsset: string;
  drawdownRate: string;
  maxDrawdownRate: string;
}

/**
 * 策略盈亏汇总响应
 * 继承 StrategyProfitBaseSchema
 */
export type StrategyProfitSummaryResp = StrategyProfitBaseSchema;


/**
 * 策略每日利润明细
 * 继承 StrategyProfitBaseSchema
 */
export type StrategyProfitDailySchema = StrategyProfitBaseSchema;

/**
 * 策略每日利润列表响应
 */
export interface StrategyProfitDailyListResp {
  /** 每日利润列表 */
  profitList: StrategyProfitDailySchema[];
}