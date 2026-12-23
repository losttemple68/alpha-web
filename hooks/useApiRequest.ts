/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useCallback, useRef, useEffect } from 'react';
import { HttpError } from '@/services/base.service';
import { showErrorAlert } from '@/lib/toast';
import { API_ROUTES } from '@/config/routes';
import { extractErrorMessage } from '@/lib/error';

export function useApiRequest() {
  const router = useRouter();
  const pathname = usePathname();

  const ref = useRef({
    router,
    pathname,
  });

  // ✅ 使用useEffect同步，不在render阶段修改ref.current
  useEffect(() => {
    ref.current.router = router;
    ref.current.pathname = pathname;
  }, [router, pathname]);

  /**
   * @param apiFn 接口调用函数
   * @param skip401 true=遇到401不自动跳转登录；false=401自动跳转登录（默认false）
   */
  const run = useCallback(async <T>(apiFn: () => Promise<T>, skip401 = false): Promise<T> => {
    const { router, pathname } = ref.current;
    try {
      return await apiFn();
    } catch (err) {
      if (err instanceof HttpError) {
        // 401 统一处理：清除 token 并跳转登录
        if (err.status === 401 && !skip401) {
          localStorage.removeItem('token');
          showErrorAlert('登录已失效，请重新登录');
          router.replace(
            `${API_ROUTES.AUTH.LOGIN}?redirect=${encodeURIComponent(pathname)}`
          );
          throw err;
        }
        // 其他 HTTP 错误：解析后端返回的错误信息
        const msg = extractErrorMessage(err.body, err.status);
        showErrorAlert(msg);
        throw err;
      }
      // 网络异常、非 HttpError
      showErrorAlert('网络异常，请稍后重试');
      throw err;
    }
  }, []);

  return { run };
}
