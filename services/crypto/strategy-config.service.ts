/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { CreateStrategyConfigRequest, CreateStrategyInstanceByConfigRequest, UpdateStrategyConfigRequest } from "@/types/strategy.request.dto";
import { BaseService } from "../base.service";
import { CreateStrategyConfigResponse, CreateStrategyInstanceByConfigResponse, StrategyConfigListResponse, StrategyConfigResponse } from "@/types/strategy.response.dto";
import { API_ROUTES } from "@/config/routes";


class StrategyConfigService extends BaseService {
    async createStrategyConfig(payload: CreateStrategyConfigRequest): Promise<CreateStrategyConfigResponse> {
        return this.post(API_ROUTES.STRATEGY_CONFIG.CREATE, payload);
    }

    async getStrategyConfigList(apiId: number): Promise<StrategyConfigListResponse> {
        console.debug('getStrategyConfigList--------1')
        return this.get(API_ROUTES.STRATEGY_CONFIG.LIST, { apiId });
    }

    async getStrategyConfig(configId: string): Promise<StrategyConfigResponse> {
        return this.get(API_ROUTES.STRATEGY_CONFIG.DETAIL, { configId });
    }

    async updateStrategyConfig(payload: UpdateStrategyConfigRequest): Promise<StrategyConfigResponse> {
        return this.put(API_ROUTES.STRATEGY_CONFIG.UPDATE, payload);
    }

    async deleteStrategyConfig(configId: string): Promise<StrategyConfigResponse> {
        const path = API_ROUTES.STRATEGY_CONFIG.DELETE.replace('{config_id}', configId);
        return this.patch(path);
    }

    async createStrategyInstance(payload: CreateStrategyInstanceByConfigRequest): Promise<CreateStrategyInstanceByConfigResponse> {
        console.debug('createStrategyInstance--------1')
        return this.post(API_ROUTES.STRATEGY_CONFIG.CREATE_INSTANCE, payload);
    }
}

export const streategyConfigService = new StrategyConfigService();