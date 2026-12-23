/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { PAGE_ROUTES } from '@/config/routes';
import { useRouter } from 'next/navigation';

export function useGoBack(fallbackPath: string = PAGE_ROUTES.CRYPTO_STRATEGIES) {
  const router = useRouter();

  const goBack = () => {
    // 有历史记录就回退，没有历史就跳兜底页面，防止空白无响应
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackPath);
    }
  };

  return goBack;
}
