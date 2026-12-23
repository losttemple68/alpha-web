/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { BindApiKeyResponse, BindApiKeysRequest, UnbindApiKeysRequest } from '@/types/account.dto';
import { useApiRequest } from './useApiRequest';
import { accountService } from '@/services/account/account.services';


export function useAccountApi() {
  const { run } = useApiRequest();

  const bindApiKeys = async (data: BindApiKeysRequest): Promise<BindApiKeyResponse> => {
    return run(() => accountService.bindApiKeys(data));
  };
  const fetchApiKeyList = async () => {
    return run(() => accountService.getApiKeyList());
  };

  const unbindApiKey = async (data: UnbindApiKeysRequest) => {
    console.log('unbindApiKey', data);
    return run(() => accountService.unbindApiKeys(data));
  };

  return {
    bindApiKeys,
    fetchApiKeyList,
    unbindApiKey
  };
}
