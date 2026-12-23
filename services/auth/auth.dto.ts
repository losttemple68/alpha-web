/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// 请求体
export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  captcha: string;
  inviteCode: string;
}

export type LoginResponse = {
  accessToken: string;
};

export type RegisterResponse = LoginResponse;