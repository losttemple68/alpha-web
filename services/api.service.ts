/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// services/api.service.ts
export interface ApiConfig {
  apiKey: string;
  apiSecret: string;
  exchange: string;
  connectedAt: string;
}

class ApiService {
  private readonly STORAGE_KEY = 'api_config';

  isConnected(): boolean {
    try {
      const config = this.getConfig();
      return !!config && !!config.apiKey && !!config.apiSecret;
    } catch (error) {
      return false;
    }
  }

  getConfig(): ApiConfig | null {
    try {
      const configStr = localStorage.getItem(this.STORAGE_KEY);
      if (!configStr) return null;
      return JSON.parse(configStr);
    } catch (error) {
      return null;
    }
  }

  saveConfig(config: Omit<ApiConfig, 'connectedAt'>): boolean {
    try {
      const fullConfig: ApiConfig = {
        ...config,
        connectedAt: new Date().toISOString()
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(fullConfig));
      return true;
    } catch (error) {
      return false;
    }
  }

  disconnect(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}

export const apiService = new ApiService();