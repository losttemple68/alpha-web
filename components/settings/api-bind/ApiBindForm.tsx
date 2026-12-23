/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useState } from 'react';
import { Key } from 'lucide-react';
import { showSuccessAlert, showErrorAlert } from '@/lib/toast';
import { useAccountApi } from '@/hooks/useAccountApi';
import { Exchange } from '@/types/common_enum';

interface ApiBindFormProps {
  /** 默认选中的交易所 */
  defaultExchange?: Exchange;
  /** 绑定成功回调 */
  onSuccess?: () => void;
  /** 额外类名 */
  className?: string;
}

export default function ApiBindForm({
  defaultExchange = Exchange.BINANCE,
  onSuccess,
  className = '',
}: ApiBindFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    exchange: defaultExchange,
    apiKey: '',
    apiSecret: '',
    passphrase: '',
  });
  const { bindApiKeys } = useAccountApi();
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.apiKey || !formData.apiSecret) {
      showErrorAlert('请填写完整的API信息');
      return;
    }

    setIsLoading(true);
    try {
      const result = await bindApiKeys({
        exchange: formData.exchange,
        apiKey: formData.apiKey,
        apiSecret: formData.apiSecret,
        passphrase: formData.passphrase || undefined,
      });
      console.warn('绑定API结果:', result);
      showSuccessAlert('API绑定成功！');
      onSuccess?.();
    } catch (error) {
      console.error('绑定API失败:', error);
      showErrorAlert('绑定失败，请检查API信息是否正确');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-6 ${className}`}>
      {/* 交易所选择 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          选择交易所
        </label>
        <select
          value={formData.exchange}
          onChange={(e) => setFormData({ ...formData, exchange: e.target.value as Exchange })}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value={Exchange.BINANCE}>币安 Binance</option>
        </select>
      </div>

      {/* API Key */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          API Key
        </label>
        <input
          type="text"
          value={formData.apiKey}
          onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
          placeholder="请输入API Key"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        />
      </div>

      {/* API Secret */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          API Secret
        </label>
        <input
          type="password"
          value={formData.apiSecret}
          onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })}
          placeholder="请输入API Secret"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          Secret将加密存储，不会泄露
        </p>
      </div>

      {/* Passphrase（可选） */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Passphrase <span className="text-gray-400">(可选)</span>
        </label>
        <input
          type="password"
          value={formData.passphrase}
          onChange={(e) => setFormData({ ...formData, passphrase: e.target.value })}
          placeholder="某些交易所需要Passphrase"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* 提交按钮 */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 flex items-center justify-center"
      >
        {isLoading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
            绑定中...
          </>
        ) : (
          <>
            <Key className="h-5 w-5 mr-2" />
            绑定API
          </>
        )}
      </button>
    </form>
  );
}
