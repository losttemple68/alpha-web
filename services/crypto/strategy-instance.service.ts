/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { StrategyInstanceListResp } from "@/types/strategy.response.dto";
import { BaseService } from "../base.service";
import { API_ROUTES } from "@/config/routes";
import { OrderSnap, StrategyOperateRequest } from "@/types/strategy.request.dto";
import { StrategyLogListResp, StrategyPositionListResp, StrategyRiskResp } from "@/types/strategy-instance-response.dto";
import { OrderSnapItem } from "@/types/order";
import { StrategyProfitDailyListResp, StrategyProfitSummaryResp } from "@/types/profit.dto";



class StrategyInstanceService extends BaseService { 
    async getRunningStrategyList(apiId: number): Promise<StrategyInstanceListResp> {
        return this.get(API_ROUTES.STRATEGY_INSTANCE.LIST, { apiId });
    }

    async instanceOperate(requst: StrategyOperateRequest) : Promise<void> {
        return this.post(API_ROUTES.STRATEGY_INSTANCE.OPERATE, requst);
    }

    async getPositionList(strategyId: string) : Promise<StrategyPositionListResp> {
        return this.get(API_ROUTES.STRATEGY_INSTANCE.POSITION_LIST, { strategyId });
    }

    async getStrategyRisk(strategyId: string): Promise<StrategyRiskResp> {
        return this.get(API_ROUTES.STRATEGY_INSTANCE.RISK, { strategyId });
    }

    async getStrategyProfitSummary(strategyId: string): Promise<StrategyProfitSummaryResp> {
        return this.get(API_ROUTES.STRATEGY_INSTANCE.PROFIT, { strategyId });
    }

    async getStrategyProfitDailyList(strategyId: string): Promise<StrategyProfitDailyListResp> {
        return this.get(API_ROUTES.STRATEGY_INSTANCE.DAILY_PROFIT_LIST, { strategyId });
    }

    async getStrategyLogList(
    strategyId: string,
    page: number,
    pageSize: number
    ): Promise<StrategyLogListResp> {
        return this.get(API_ROUTES.STRATEGY_INSTANCE.LOG_LIST, {
            strategyId,
            page,
            pageSize,
        });
    }

    async getOrderSnap(order_snap: OrderSnap): Promise<OrderSnapItem> {
    const res = await this.get<OrderSnapItem>(
        API_ROUTES.STRATEGY_INSTANCE.ORDER_SNAP,
        {
        clientOrderId: order_snap.clientOrderId,
        operateType: order_snap.operateType
        }
    );
    return res;
    }
}

export const strategyInstanceService = new StrategyInstanceService();