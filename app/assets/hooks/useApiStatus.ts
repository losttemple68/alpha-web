/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/assets/hooks/useApiStatus.ts
import { useState, useEffect } from 'react';
import { apiService } from '@/services/api.service';

export function useApiStatus() {
  const [hasApi, setHasApi] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        const connected = apiService.isConnected();
        setHasApi(connected);
      } catch (error) {
        console.error('检查API状态失败:', error);
        setHasApi(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkStatus();
  }, []);

  const connect = (config: { apiKey: string; apiSecret: string; exchange: string }) => {
    const success = apiService.saveConfig(config);
    if (success) {
      setHasApi(true);
    }
    return success;
  };

  const disconnect = () => {
    apiService.disconnect();
    setHasApi(false);
  };

  return { hasApi, isLoading, connect, disconnect };
}