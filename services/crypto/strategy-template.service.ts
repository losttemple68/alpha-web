/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { API_ROUTES } from "@/config/routes";
import { BaseService } from "../base.service";
import { StrategyModelListResponse } from "../../types/strategy.response.dto";


class StrategyTemplateService extends BaseService {
    async getStrategyModel(): Promise<StrategyModelListResponse> {
        return this.get<StrategyModelListResponse>(API_ROUTES.STRATEGY_MODEL.GET_MODEL);
    }

}

export const strategyTemplateService = new StrategyTemplateService();