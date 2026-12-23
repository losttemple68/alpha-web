/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { StrategyRunningBaseParmas, StrategyRunningParams } from "./strategy";

export enum BacktestStatus {
  PENDING = 'pending',     // 等待执行
  RUNNING = 'running',     // 执行中
  SUCCESS = 'success',     // 执行成功
  FAILED = 'failed',       // 执行失败
  CANCELED = 'canceled',   // 已取消
  DELETED = 'deleted',     // 已删除
}

// 回测公共参数
export interface BacktestBaseParams {
  taskId: string;
  jobStatus: BacktestStatus;
  interval: string;
  startTs: number;
  endTs: number;
}

// 回测参数
export interface BacktestParams extends BacktestBaseParams, StrategyRunningParams {}

// 回测任务参数
export interface BacktestJobParams extends BacktestBaseParams, StrategyRunningBaseParmas {
  progress: number;
}

// ===== 回测任务列表响应 =====
export interface BacktestJobListResponse {
  total: number;
  items: BacktestJobParams[];
}

/**
 * 单个标的的回测支持时间范围
 */
export type SymbolTimeRange = {
  symbol: string;
  exchange: string;
  interval: string;
  startTs: number;
  endTs: number;
  startDate: string;
  endDate: string;
};

/**
 * 回测支持的时间范围响应
 */
export type BacktestTimeRangeResponse = {
  symbolRanges: SymbolTimeRange[];
};

/**
 * @typedef {Object} EquitySnapshot
 * @property {number} timestamp - 时间戳
 * @property {string} price - 价格（Decimal 序列化为字符串）
 * @property {string} longPosition - 多头持仓
 * @property {string} shortPosition - 空头持仓
 * @property {number} longTradeCount - 多头交易次数
 * @property {number} shortTradeCount - 空头交易次数
 * @property {string} longRealizedPnl - 多头已实现盈亏
 * @property {string} shortRealizedPnl - 空头已实现盈亏
 * @property {string} longUnrealizedPnl - 多头未实现盈亏
 * @property {string} shortUnrealizedPnl - 空头未实现盈亏
 * @property {string} totalFee - 总手续费
 * @property {string} totalFundingFee - 总资金费率
 */

export type EquitySnapshot = {
  timestamp: number;
  price: string;
  longPosition: string;
  shortPosition: string;
  longTradeCount: number;
  shortTradeCount: number;
  longRealizedPnl: string;
  shortRealizedPnl: string;
  longUnrealizedPnl: string;
  shortUnrealizedPnl: string;
  totalFee: string;
  totalFundingFee: string;
};

export type EquityCurve = {
  initialCapital: string;
  snapshots: EquitySnapshot[];
};

export type BacktestResultResponse = {
  taskId: string;
  equityCurve: EquityCurve | null;
};