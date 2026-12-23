/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { JsonObject } from "./common";
import { OrderUpdateData, PositionStats } from "./order";
import { LogLevel, ProductType, StrategyInstanceStatus, StrategyLogType } from "./strategy";



/**
 * 策略持仓列表响应结构体 (前端驼峰版)
 */
export interface StrategyPositionListResp {
  /** 当前持仓明细总条数 */
  totalCount: number;
  /** 策略实例唯一ID */
  strategyId: string;

  /** 多头持仓成交单ID集合 */
  longActiveOrderIds: string[];
  /** 空头持仓成交单ID集合 */
  shortActiveOrderIds: string[];

  /** 多头未成交开仓挂单ID集合 */
  pendingLongOpenOrderIds: string[];
  /** 空头未成交开仓挂单ID集合 */
  pendingShortOpenOrderIds: string[];

  /** 多头平仓挂单ID集合 */
  pendingLongCloseOrderIds: string[];
  /** 空头平仓挂单ID集合 */
  pendingShortCloseOrderIds: string[];

  /** 多头：已被平仓的开仓订单ID集合 */
  longCloseOpenOrderIds: string[];
  /** 多头：平仓成交订单ID集合 */
  longCloseCloseOrderIds: string[];
  /** 空头：已被平仓的开仓订单ID集合 */
  shortCloseOpenOrderIds: string[];
  /** 空头：平仓成交订单ID集合 */
  shortCloseCloseOrderIds: string[];

  /** 多头开仓撤单ID集合 */
  canceledLongOpenOrderIds: string[];
  /** 空头开仓撤单ID集合 */
  canceledShortOpenOrderIds: string[];
  /** 多头平仓撤单ID集合 */
  canceledLongCloseOrderIds: string[];
  /** 空头平仓撤单ID集合 */
  canceledShortCloseOrderIds: string[];

  /** 订单ID -> 订单明细映射字典 */
  positionList: Record<string, OrderUpdateData | null>;
}

/**
 * 单个策略整体风险
 * 继承 PositionStats，单策略仅1个交易对
 */
export interface StrategyRiskResp extends PositionStats {
  /** 策略实例ID */
  strategyId: string;
}



/** 策略日志公共字段 */
export interface StrategyLogDTO {
  /** 操作用户ID（后端 user_id） */
  userId: number;
  /** 交易所API账户ID（后端 api_id） */
  apiId: number;
  /** 策略运行实例ID（后端 strategy_id，max_length=64） */
  strategyId: string;

  /** 日志分类类型（后端 log_type） */
  logType: StrategyLogType;
  /** 日志级别，默认 Info（后端 log_level） */
  logLevel: LogLevel;

  /** 交易对，如 BTCUSDT（max_length=32） */
  symbol: string;
  /** 产品类型：现货/永续/交割（后端 product_type） */
  productType: ProductType;
  /** 记录时策略实例状态（后端 instance_status） */
  instanceStatus: StrategyInstanceStatus;

  /** 日志简短标题，前端列表展示（max_length=256） */
  title: string;
  /** 日志详情文本 */
  message: string;
  /** 扩展结构化数据：订单、参数、异常堆栈等 */
  extra?: JsonObject | null;
  createdAt: string;
}

/** 策略日志分页列表返回 */
export interface StrategyLogListResp {
  /** 总条数 */
  total: number;
  /** 日志列表 */
  items: StrategyLogDTO[];
}