/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */



export enum OrderStatus {
  NEW = "NEW",
  PARTIALLY_FILLED = "PARTIALLY_FILLED",
  FILLED = "FILLED",
  CANCELED = "CANCELED",
  EXPIRED = "EXPIRED",
  EXPIRED_IN_MATCH = "EXPIRED_IN_MATCH",
}

export enum OrderType {
  MARKET = "MARKET",
  LIMIT = "LIMIT",
}

/**
 * 交易所枚举
 */
export enum Exchange {
  BINANCE = 'BINANCE',
}

export enum RiskLevel {
  SAFE = 0,
  WARNING = 1,
  DANGER = 2,
}

/**
 * ADX 指标结果
 */
export interface ADXResult {
  adx: string;
  plusDi: string;
  minusDi: string;
}

/**
 * 单周期指标（1m/4h/1d 等）
 */
export interface SingleIntervalIndicators {
  ATR: string;
  ATR_AVG: string;
  adxResult: ADXResult;
  RSI_24: string;
  PRICE_CHANGE: string;
  timestamp: number;
}

/**
 * 一个交易对的所有周期指标
 */
export interface SymbolIndicators {
  m1: SingleIntervalIndicators;
  h1: SingleIntervalIndicators;
  h4: SingleIntervalIndicators;
}

export enum KlineInterval {
  M1 = '1m',
  H1 = '1h',
  H4 = '4h',
  D1 = '1d',
}