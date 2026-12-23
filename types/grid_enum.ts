/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { RiskLevel } from "./common_enum";

export enum GridMode {
  AUTO = "AUTO",
  HEDGE_ONLY = "HEDGE_ONLY",
  SINGLE_LONG = "SINGLE_LONG",
  SINGLE_SHORT = "SINGLE_SHORT",
}

export interface GridSnapMeta {
  /** 网格中心价格 */
  gridCenterPrice: string;
  /** 网格步进 */
  step: string;
  /** 当前网格模式 */
  currentGridMode: GridMode;
  /** 上一次网格重建时间戳 */
  lastRebuildTs: number;
  /** 是否正在执行网格重建（重建锁） */
  isRebuilding: boolean;
  /** 快照时刻风控等级 */
  riskLevel: RiskLevel;
  /** 待重建止盈单队列数量 */
  pendingAdjustCount: number;
  /** 待平仓补挂队列数量 */
  pendingRefillCount: number;
}

/**
 * 任意订单快照内容（这里等价于GridSnapMeta）
 */
export type AnyOrderSnapContent = GridSnapMeta;