/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { Exchange, KlineInterval } from "./common_enum";
import { StrategyCommonParams } from "./strategy";

export interface BacktestTaskCreateRequest extends StrategyCommonParams {
  /** 开始时间戳(秒) */
  startTs: number;
  /** 结束时间戳(秒) */
  endTs: number;
  /** K线间隔 */
  interval: KlineInterval;
  /** K线数量 */
  limit: number;
  /** 交易所，默认 BINANCE */
  exchange?: Exchange;
}