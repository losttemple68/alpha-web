/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */


export enum PositionSide {
  LONG = "LONG",
  SHORT = "SHORT",
  BOTH = "BOTH",
}

export const POSITION_SIDES = [
  { value: PositionSide.LONG, label: '多头' },
  { value: PositionSide.SHORT, label: '空头' },
  { value: PositionSide.BOTH, label: '双向' },
];

export enum ProductType {
  USDT_FUTURES = "USDT-FUTURES",
  SPOT = "SPOT",
}

export const PRODUCT_TYPES = [
  { value: ProductType.USDT_FUTURES, label: '合约' },
  { value: ProductType.SPOT, label: '现货' },
];

export enum StrategyCode {
  GRID = "grid",
}

export enum SymbolList {
  BTCUSDT = "BTCUSDT",
  ETHUSDT = "ETHUSDT",
  BNBUSDT = "BNBUSDT",
}

export enum InstanceActionType {
  START = 'start',
  STOP = 'stop',
  PAUSE = 'pause',
  DETAIL = 'detail',
  UNBIND = 'unbind',
}

export const getSymbolOptions = () => {
  return Object.values(SymbolList).map(v => ({
    value: v,
    label: v
  }))
}

export type StrategyCommonParams = {
  apiId: number;
  symbol: string;
  positionSide: PositionSide;
  productType: ProductType;
  leverage: number;
  initialCapital: string; // Decimal 后端接收字符串，避免浮点精度丢失
  maxHoldOrders: number;
  code: string;
  params?: Record<string, unknown> | null;
};

export interface StrategyRunningBaseParmas extends StrategyCommonParams {
  userId: number;   // 用户ID
  exchange: string; // 交易所名称
}

export interface StrategyRunningParams extends StrategyRunningBaseParmas {
  strategyId: string;        // 策略实例唯一ID
  configId: string;          // 策略配置ID
  instanceName: string;      // 策略实例名称
  status: StrategyInstanceStatus; // 策略运行状态
  availableBalance: number;  // 可用余额（后端 Decimal）
  profit: number;            // 已实现利润（后端 Decimal）
  startTime: string;         // 启动时间戳(ms)（后端 datetime，JSON 序列化为字符串）
}



/** 策略实例 - 参数模型（对应后端 StrategyInstanceParams） */
export interface StrategyInstanceParams extends StrategyRunningBaseParmas {
  configId: string;          // 策略配置ID
  configName: string;        // 策略名称
}



export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical',
}

export enum StrategyLogType {
  // 生命周期
  START = 'start',
  PAUSE = 'pause',
  RESUME = 'resume',
  STOP = 'stop',
  INIT = 'init',
  UNBIND = 'unbind',

  // 网格构建
  GRID_INIT = 'grid_init',
  GRID_REBUILD = 'grid_rebuild',
  GRID_REBUILD_FAILED = 'grid_rebuild_failed',

  // 订单
  ORDER_OPEN_FILLED = 'order_open_filled',
  ORDER_CLOSE_FILLED = 'order_close_filled',
  ORDER_CANCELED = 'order_canceled',
  ORDER_REFILL = 'order_refill',

  // 止盈 / 劣仓
  TP_ADJUST = 'tp_adjust',
  BAD_POS_SCAN = 'bad_pos_scan',

  // 风控 / 趋势
  RISK_TRIGGER = 'risk_trigger',
  H4_TREND = 'h4_trend',
  STOP_LOSS = 'stop_loss',

  // 异常
  EXCEPTION = 'exception',
}

export enum StrategyInstanceStatus {
  /** 等待启动 */
  Waiting = 'WAITING',
  /** 运行中 */
  Running = 'RUNNING',
  /** 暂停 */
  Paused = 'PAUSED',
  /** 正在停止（中止循环、不再下单） */
  Stopping = 'STOPPING',
  /** 停止 */
  Stopped = 'STOPPED',
  /** 解绑中（解除策略与仓位绑定，任意状态可发起） */
  Unbinding = 'UNBINDING',
  /** 已解绑：策略不再管这个仓位，仓位保留，不再接管 */
  Unbound = 'UNBOUND',
}
