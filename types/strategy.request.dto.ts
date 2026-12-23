/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { OrderOperateType } from "./order";
import { StrategyCommonParams } from "./strategy";


export type CreateStrategyConfigRequest = StrategyCommonParams & {
  configName: string;
};

export type UpdateStrategyConfigRequest = StrategyCommonParams & {
  configId: string;
  configName: string;
};

export interface CreateStrategyInstanceByConfigRequest {
  configId: string;
  instanceName: string;
}

export enum StrategyOperateAction {
  START = "START",
  PAUSE = "PAUSE",
  STOP = "STOP",
  UNBIND = "UNBIND",
}

export interface StrategyOperateRequest {
  strategyId: string;
  operate: StrategyOperateAction;
}

export interface OrderSnap {
  clientOrderId: string;
  operateType: OrderOperateType;
}

export interface StrategyLogQuery {
  strategyId: string;
  /** 从 1 开始 */
  page: number;
  pageSize: number;
}