/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { BaseResponse } from "@/types/api";
import { Exchange } from "./common_enum";



/**
 * API 密钥信息
 */
export interface ApiKeyInfo {
  id: number;
  exchange: Exchange;
  apiKey: string;           // 脱敏显示
  name?: string;            // 别名
  isActive: boolean;
  createdAt: string;
}

/**
 * API 密钥列表响应
 */
export interface ApiKeysResponse {
  apiKeys: ApiKeyInfo[];
}

/**
 * 绑定 API 密钥请求
 */
export interface BindApiKeysRequest {
  exchange: Exchange;
  apiKey: string;
  apiSecret: string;
  name?: string;
  passphrase?: string;
}

/**
 * 绑定 API 密钥响应
 */
export type BindApiKeyResponse = BaseResponse<{
  id: number;
}>;

/**
 * 解绑 API 密钥请求
 */
export interface UnbindApiKeysRequest {
  apiId: number;
}

/**
 * 修改 API 密钥别名请求
 */
export interface ApiKeyUpdateNameRequest {
  name: string;
}

/**
 * API 响应包装
 */
export interface APIResponse<T> {
  code: number;
  message: string;
  data?: T;
}