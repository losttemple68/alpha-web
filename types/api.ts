/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

/**
 * 通用接口响应底座
 * 所有业务接口响应统一继承此泛型，仅需定义 data 结构
 */
export interface BaseResponse<T = unknown> {
  code: number;
  message: string;
  lang: string;
  data?: T;
}