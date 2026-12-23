/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { BaseService } from '../base.service';
import { API_ROUTES } from '@/config/routes';
import {
  BacktestTaskCreateRequest,
} from '@/types/backtest.request.dto';
import { BacktestJobListResponse, BacktestResultResponse, BacktestTimeRangeResponse } from '@/types/backtest.response.dto';

class BacktestService extends BaseService {

  async getBacktestSupportTimeRange(): Promise<BacktestTimeRangeResponse> {
    return this.get(API_ROUTES.BACKTEST.SUPPORT_TIME_RANGE);
  }

  /** 创建回测任务 */
  async createBacktestTask(
    request: BacktestTaskCreateRequest
  ): Promise<string> {
    return this.post(API_ROUTES.BACKTEST.CREATE, request);
  }

  async getBacktestTaskList(
    apiId: number
  ): Promise<BacktestJobListResponse> {
    return this.get(API_ROUTES.BACKTEST.LIST, { apiId });
  }

  async deleteBacktestTask(backtestId: string): Promise<void> {
    const path = API_ROUTES.BACKTEST.DELETE.replace(
      '{task_id}',
      encodeURIComponent(backtestId)
    );
    return this.patch(path);
  }

  async getBacktestResult(taskId: string): Promise<BacktestResultResponse> {
    const path = API_ROUTES.BACKTEST.RESULT.replace(
      '{task_id}',
      encodeURIComponent(taskId)
    );
    return this.get(path);
  }
}

export const backtestService = new BacktestService();