/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useCallback } from 'react';
import { useApiRequest } from "./useApiRequest";
import { strategyTemplateService } from "@/services/crypto/strategy-template.service";
import { streategyConfigService } from '@/services/crypto/strategy-config.service';
import { CreateStrategyConfigRequest, CreateStrategyInstanceByConfigRequest, UpdateStrategyConfigRequest } from '@/types/strategy.request.dto';

export function useStrategy() {
  const { run } = useApiRequest();

  const getStrategyModel = useCallback(
    async () => {
      return run(() => strategyTemplateService.getStrategyModel());
    },
    [run]
  );

  const createStrategyConfig = useCallback(
    async (data: CreateStrategyConfigRequest) => {
      return run(() => streategyConfigService.createStrategyConfig(data));
    },
    [run]
  );

  const getStrategyConfigList = useCallback(
    async (apiId: number) => {
      return run(() => streategyConfigService.getStrategyConfigList(apiId));
    },
    [run]
  );

  const getStrategyConfig = useCallback(
    async (configId: string) => {
      return run(() => streategyConfigService.getStrategyConfig(configId));
    },
    [run]
  );

  const updateStrategyConfig = useCallback(
    async (data: UpdateStrategyConfigRequest) => {
      // console.log('updateStrategyConfig------------------data:', data);
      return run(() => streategyConfigService.updateStrategyConfig(data));
    },
    [run]
  );

  const deleteStrategyConfig = useCallback(
    async (configId: string) => {
      return run(() => streategyConfigService.deleteStrategyConfig(configId));
    },
    [run]
  );

  const createStrategyInstance = useCallback(
    async (payload: CreateStrategyInstanceByConfigRequest) => {
      return run(() => streategyConfigService.createStrategyInstance(payload));
    },
    [run]
  );

  return {
    createStrategyConfig,
    getStrategyModel,
    getStrategyConfigList,
    getStrategyConfig,
    updateStrategyConfig,
    deleteStrategyConfig,
    createStrategyInstance
  };
}