/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { API_ROUTES } from '@/config/routes';
import { BaseService } from '../base.service';
import type {
  ApiKeysResponse,
  BindApiKeysRequest,
  BindApiKeyResponse,
  ApiKeyUpdateNameRequest,
  UnbindApiKeysRequest,
} from '../../types/account.dto';

class AccountService extends BaseService {
  /** 获取 API 密钥列表 */
  async getApiKeyList(): Promise<ApiKeysResponse> {
    return this.get<ApiKeysResponse>(API_ROUTES.ACCOUNT.API_KEYS);
  }

  /** 绑定 API 密钥 */
  async bindApiKeys(data: BindApiKeysRequest): Promise<BindApiKeyResponse> {
    return this.post<BindApiKeyResponse>(API_ROUTES.ACCOUNT.BIND_API, data);
  }

  /** 解绑 API 密钥 */
  async unbindApiKeys(data: UnbindApiKeysRequest): Promise<void> {
    return this.patch<void>(API_ROUTES.ACCOUNT.UNBIND_API, data);
  }

  /** 修改 API 密钥别名 */
  async updateApiKeyName(apiId: number, data: ApiKeyUpdateNameRequest): Promise<void> {
    const url = API_ROUTES.ACCOUNT.UPDATE_API_NAME.replace('{apiId}', String(apiId));
    return this.put<void>(url, data);
  }

  /** 检查是否已绑定 API */
  async hasBoundApi(): Promise<boolean> {
    try {
      const result = await this.getApiKeyList();
      return result.apiKeys.length > 0;
    } catch {
      return false;
    }
  }
}

export const accountService = new AccountService();