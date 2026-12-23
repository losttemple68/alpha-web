/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PAGE_ROUTES } from '@/config/routes';
import { tokenStorage } from '@/services/token.storage';

export default function Page() {
  const router = useRouter();

  useEffect(() => {
    const token = tokenStorage.getToken();
    if (token) {
      router.replace(PAGE_ROUTES.CRYPTO_STRATEGIES);
    } else {
      router.replace(PAGE_ROUTES.LOGIN);
    }
  }, [router]);

  return null;
}
