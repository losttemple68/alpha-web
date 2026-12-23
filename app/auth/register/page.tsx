/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useState } from 'react';
import Link from 'next/link';
import { LoginHeader } from '@/components/form/auth/LoginHeader';
import { authService } from '@/services/auth/auth.service';
import { RegisterForm } from '@/components/form/auth/RegisterForm';
import { useRouter } from 'next/navigation';
import { PAGE_ROUTES } from '@/config/routes';
import { RegisterData } from '@/services/auth/auth.dto';
import { showErrorAlert, showSuccessAlert } from '@/lib/toast';
import { BusinessError, HttpError } from '@/services/base.service';

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      await authService.register(data);
      showSuccessAlert('注册成功');
      router.push(PAGE_ROUTES.LOGIN);
    } catch (err) {
      console.error('注册请求异常', err);
      if (err instanceof BusinessError) {
        showErrorAlert(err.msg);
      } else if (err instanceof HttpError) {
        showErrorAlert(`请求错误，状态码：${err.status}`);
      } else {
        showErrorAlert('注册失败，请稍后重试');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full">
        <LoginHeader
          title="创建您的账号"
          subtitle={
            <>
              已有账号？
              <Link
                href="/auth/login"
                className="ml-1 text-blue-600 hover:text-blue-500 hover:underline"
              >
                立即登录
              </Link>
            </>
          }
        />
        <div className="mt-8">
          <RegisterForm onSubmitAction={handleRegister} loading={isLoading} />
        </div>
      </div>
    </div>
  );
}
