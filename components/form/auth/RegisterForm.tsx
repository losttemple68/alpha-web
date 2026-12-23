/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useState, SubmitEvent } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { RegisterData } from '@/services/auth/auth.dto';
type RegisterFormProps = {
  loading: boolean;
  onSubmitAction: (data: RegisterData) => Promise<void>;
};
export function RegisterForm({ loading, onSubmitAction }: RegisterFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('ALPHAX');
  const [captcha, setCaptcha] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    try {
      const data: RegisterData = { email, password, inviteCode, captcha };
      await onSubmitAction(data);
    } catch (error) {
      console.error(error);
    }
  };
  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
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
      <div className="relative">
        <Input
          label="密码"
          type={showPwd ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="请输入密码"
          required
          autoComplete="new-password"
          className="h-12 text-base"
        />
        <button
          type="button"
          onClick={() => setShowPwd(!showPwd)}
          className="absolute right-3 top-9 text-sm text-gray-600"
        >
          {showPwd ? '隐藏' : '显示'}
        </button>
      </div>
      <Button type="submit" isLoading={loading} className="w-full h-12 text-base">
        注册
      </Button>
    </form>
  );
}
