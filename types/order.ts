/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { Exchange, OrderStatus, OrderType, SymbolIndicators } from "./common_enum";
import { AnyOrderSnapContent } from "./grid_enum";
import { PositionSide, ProductType } from "./strategy";
import { StrategyPositionListResp } from "./strategy-instance-response.dto";

export enum OrderOperateType {
  OPEN = "open",
  CLOSE = "close",
  CANCEL = "cancel",
}

export enum OrderSnapRemark {
  APPEND_FARTHEST_OPEN_ORDER = "APPEND_FARTHEST_OPEN_ORDER",
  FILLED_PLACE_TP_CLOSE = "FILLED_PLACE_TP_CLOSE",
  REBUILD_TP_PENDING = "REBUILD_TP_PENDING",
  CANCEL_OPPOSITE_ORDERS = "CANCEL_OPPOSITE_ORDERS",
  INIT_LONG_GRID_ORDERS = "INIT_LONG_GRID_ORDERS",
  INIT_SHORT_GRID_ORDERS = "INIT_SHORT_GRID_ORDERS",
  ORDER_FILLED_CALLBACK = "ORDER_FILLED_CALLBACK",
  REFILL_GRID_SLOT = "MERGE_CLOSE_ORDER",
}

export const OrderSnapRemarkDescMap: Record<OrderSnapRemark, string> = {
  [OrderSnapRemark.APPEND_FARTHEST_OPEN_ORDER]: "补一张同方向开仓单",
  [OrderSnapRemark.FILLED_PLACE_TP_CLOSE]: "成交后挂止盈平仓单",
  [OrderSnapRemark.REBUILD_TP_PENDING]: "劣仓止盈单批量重建",
  [OrderSnapRemark.CANCEL_OPPOSITE_ORDERS]: "趋势判定，清理反向对冲订单",
  [OrderSnapRemark.INIT_LONG_GRID_ORDERS]: "初始化多头网格档位挂单",
  [OrderSnapRemark.INIT_SHORT_GRID_ORDERS]: "初始化空头网格档位挂单",
  [OrderSnapRemark.ORDER_FILLED_CALLBACK]: "订单成交回调触发",
  [OrderSnapRemark.REFILL_GRID_SLOT]: "平仓后恢复对称档位",
};

/**
 * 获取枚举描述
 */
export function getOrderSnapRemarkDesc(val: OrderSnapRemark): string {
  return OrderSnapRemarkDescMap[val];
}

export interface BaseOrderData {
  symbol: string;
  positionSide: PositionSide;
  tradeTime: number;
  isClose: boolean;
  orderId: string;
  clientOrderId: string | null;
  orderPrice: string; // Decimal 后端返回一般用string防止精度丢失，如需number可自行改
  avgFillPrice: string;
  executedQty: string;
  tradeFee: string;
  feeCurrency: string | null;
  realizedPnl: string;
}

export interface OrderUpdateData extends BaseOrderData {
  orderType: OrderType;
  orderStatus: OrderStatus;
  orderQty: string;
  fillQty: string;
}

/**
 * 持仓统计信息
 */
export interface PositionStats {
  /** 交易对代码，例如 BTCUSDT */
  symbol: string;
  /** 保证金币种，默认 USDT */
  marginAsset: string;

  /** 多仓持仓数量（正数） */
  longQty: number;
  /** 空仓持仓数量（正数） */
  shortQty: number;
  /** 净持仓数量 = longQty - shortQty */
  netQty: number;

  /** 多仓名义价值（仓位面额） */
  longNotional: number;
  /** 空仓名义价值（仓位面额） */
  shortNotional: number;
  /** 总名义价值 = 多仓 + 空仓 */
  totalNotional: number;
  /** 净名义价值 = 多仓 - 空仓 */
  netNotional: number;

  /** 总未实现盈亏（多仓 + 空仓） */
  totalUnrealizedProfit: number;

  /** 总开仓占用保证金 */
  totalInitialMargin: number;
  /** 总维持保证金（爆仓临界保证金） */
  totalMaintMargin: number;

  /** 是否为对冲状态（同时持有多仓 + 空仓） */
  isHedged: boolean;
  /** 是否持有任何有效仓位 */
  hasPosition: boolean;
}

/**
 * 订单快照条目
 */
export interface OrderSnapItem {
  /** 所属用户ID */
  userId: number;
  /** 策略实例唯一ID */
  strategyId: string;
  /** 本地客户端订单ID */
  clientOrderId: string;
  /** 下单动作类型 */
  operateType: OrderOperateType;
  /** 交易所标识 */
  exchange: Exchange;
  /** 当前价格 */
  currentPrice: string;
  /** 当前K线指标 */
  currentIndicators: SymbolIndicators;
  /** 交易对 */
  symbol: string;
  /** 产品类型 */
  productType: ProductType;
  /** 持仓方向 */
  positionSide: PositionSide;
  /** 当前持仓列表 */
  positionList: StrategyPositionListResp;
  /** 策略动作标记枚举码 */
  snapRemark: OrderSnapRemark | null;
  /** 备注，可存放下单失败原因 */
  remark: string;
  /** 策略决策上下文，不同策略结构不同 */
  snapContent: AnyOrderSnapContent;
}