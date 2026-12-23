/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useState, SubmitEvent, useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { Checkbox } from '@/components/ui/Checkbox';
import { Button } from '@/components/ui/Button';

interface LoginFormProps {
  onSubmit: (data: { email: string; password: string; rememberMe: boolean }) => Promise<void>;
  loading?: boolean;
}

export function LoginForm({ onSubmit, loading = false }: LoginFormProps) {
  const [email, setEmail] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('email') || '';
    }
    return '';
  });
  const [password, setPassword] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('password') || '';
    }
    return '';
  });
  const [rememberMe, setRememberMe] = useState(() => {
    if (typeof window !== 'undefined') {
      return !!(localStorage.getItem('email') && localStorage.getItem('password'));
    }
    return false;
  });

  useEffect(() => {
    console.log('📊 rememberMe 当前状态:', rememberMe);
  }, [rememberMe]);

  const saveCredentials = () => {
    try {
      if (rememberMe) {
        localStorage.setItem('email', email);
        localStorage.setItem('password', password);
      } else {
        localStorage.removeItem('email');
        localStorage.removeItem('password');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    try {
      saveCredentials();
      await onSubmit({ email, password, rememberMe });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <form className="w-full max-w-md mx-auto space-y-6" onSubmit={handleSubmit}>
      <div className="text-center mb-2">
        <h2 className="text-2xl font-semibold">账户登录</h2>
      </div>

      <Input
        label="邮箱"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="请输入邮箱"
        required
        autoComplete="email"
        className="h-12 text-base"
      />

      <Input
        label="密码"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="请输入密码"
        required
        autoComplete="current-password"
        className="h-12 text-base"
      />

      <div className="flex items-center justify-between">
        <Checkbox
          label="记住我"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
        />
      </div>

      <Button type="submit" isLoading={loading} className="w-full h-12 text-base">
        登录
      </Button>
    </form>
  );
}
