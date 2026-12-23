/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/auth/login/LoginContent.tsx
'use client';
import { useState } from 'react';
import Link from 'next/link';
import { LoginForm } from '@/components/form/auth/LoginForm';
import { LoginHeader } from '@/components/form/auth/LoginHeader';
import { authService } from '@/services/auth/auth.service';
import { LoginData } from '@/services/auth/auth.dto';
import { showErrorAlert, showSuccessAlert } from '@/lib/toast';
import { useRouter, useSearchParams } from 'next/navigation'
import { PAGE_ROUTES } from '@/config/routes';
import { BusinessError, HttpError } from '@/services/base.service';

export default function LoginContent() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || PAGE_ROUTES.CRYPTO_STRATEGIES;

  const handleLogin = async (data: { email: string, password: string, rememberMe: boolean }) => {
    setIsLoading(true);
    const loginData: LoginData = {
      email: data.email,
      password: data.password,
    };
    try {
      console.warn('登录参数1:', loginData);
      const result = await authService.login(loginData);
      console.warn('登录结果:', result);
      if (result.accessToken) {
        showSuccessAlert('登录成功');
        authService.saveToken(result.accessToken, true);
        setTimeout(() => {
          router.push(redirectPath);
        }, 500);
      }
    } catch (err) {
      console.error('登录请求异常', err);
      if (err instanceof BusinessError) {
        showErrorAlert(err.msg);
      } else if (err instanceof HttpError) {
        showErrorAlert(`请求错误，状态码：${err.status}`);
      } else {
        showErrorAlert('登录失败，请稍后重试');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full">
        <LoginHeader
          title="登录您的账号"
          subtitle={
            <>
              还没有账号？
              <Link
                href="/auth/register"
                className="ml-1 text-blue-600 hover:text-blue-500 hover:underline"
              >
                立即注册
              </Link>
            </>
          }
        />

        <div className="mt-8">
          <LoginForm onSubmit={handleLogin} loading={isLoading} />
        </div>
      </div>
    </div>
  );
}
