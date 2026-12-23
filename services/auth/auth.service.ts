/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { API_ROUTES } from '@/config/routes';
import { BaseService } from '../base.service';
import { LoginData, LoginResponse, RegisterData, RegisterResponse } from './auth.dto';
import { tokenStorage } from '../token.storage';

class AuthService extends BaseService {
  async login(data: LoginData): Promise<LoginResponse> {
    return this.post<LoginResponse>(API_ROUTES.AUTH.LOGIN, data);
  }

  async register(data: RegisterData): Promise<RegisterResponse> {
    console.debug('Registering user', data);
    return this.post<RegisterResponse>(API_ROUTES.AUTH.REGISTER, data);
  }

  saveToken(token: string, rememberMe: boolean = false): void {
    tokenStorage.setToken(token, rememberMe);
  }

  clearToken(): void {
    tokenStorage.clearToken();
  }

  getToken(): string | null {
    return tokenStorage.getToken();
  }
}

export const authService = new AuthService();
