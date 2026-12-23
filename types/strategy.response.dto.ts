/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */


import { BacktestParams } from "./backtest.response.dto";
import { Exchange } from "./common_enum";
import { PositionSide, ProductType } from "./strategy";


export enum ViewDataType {
  Instance = 'instance',
  Saved = 'saved',
  Template = 'template',
  Backtest = 'backtest',
}

// 保留：参数定义（schema）
export interface ParamSchemaItem {
  name: string;
  label: string;
  options?: string[];
  type?: 'boolean' | 'number' | 'integer' | 'array' | 'string';
  default?: unknown;
  minimum?: number;
}

export interface StrategyModelResponse {
  code: string;
  label: string;
  description: string;
  paramsSchema?: Array<ParamSchemaItem>;   // 模板定义，保留
}

export interface StrategyModelListResponse {
  items: StrategyModelResponse[];
}

export interface CreateStrategyConfigResponse {
  configId: string;
}

export interface StrategyConfigItem {
  configId: string;
  code: string;
  configName: string;
}

export interface StrategyConfigListResponse {
  items: StrategyConfigItem[];
}

export interface StrategyConfigResponse extends StrategyConfigItem {

  params?: Record<string, unknown>;
  exchange: Exchange;
  symbol: string;
  productType: ProductType;
  positionSide: PositionSide;
  leverage: number;
  initialCapital: number;
  maxHoldOrders: number;
}

export interface CreateStrategyInstanceByConfigResponse {
  strategyId: string;
}

export type StrategyRunningMetaBase = {
  strategyId: string;
  symbol: string;
  productType: ProductType;
  positionSide: PositionSide
  leverage: number;
  initialCapital: string; // Decimal后端返回字符串
  maxHoldOrders: number;
  code: string;
  configId: string;
  instanceName: string;
  status: string;
  startTime: string; // ISO datetime string
};

export type StrategyInstanceListResp = {
  total: number;
  instanceList: StrategyRunningMetaBase[];
};

export type ViewDataResult =
  | {
      type: 'template';
      items: StrategyModelResponse[];
      loading: boolean;
      error?: string;
    }
  | {
      type: 'saved';
      items: StrategyConfigItem[];
      loading: boolean;
      error?: string;
    }
  | {
      type: 'instance';
      item: StrategyInstanceListResp | null;
      loading: boolean;
      error?: string;
    }
  | {
      type: 'backtest';
      items: BacktestParams[];
      loading: boolean;
      error?: string;
    }
  | {
      type: 'other';
      items: StrategyModelResponse[];
      loading: boolean;
      error?: string;
    };