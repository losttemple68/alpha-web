/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/assets/ConnectPage/ApiForm.tsx
import { ArrowRight } from 'lucide-react';

interface ApiFormProps {
  onConnect: (config: { apiKey: string; apiSecret: string; exchange: string }) => void;
  onDemoMode?: () => void;
}

export function ApiForm({ onConnect, onDemoMode }: ApiFormProps) {
  // ✅ 修改这里：FormEvent → SubmitEvent
  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    onConnect({
      apiKey: formData.get('apiKey') as string,
      apiSecret: formData.get('apiSecret') as string,
      exchange: formData.get('exchange') as string,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mb-8">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          API Key
        </label>
        <input
          name="apiKey"
          type="text"
          placeholder="请输入您的API Key"
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          API Secret
        </label>
        <input
          name="apiSecret"
          type="password"
          placeholder="请输入您的API Secret"
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          交易所
        </label>
        <select 
          name="exchange"
          defaultValue="binance"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="binance">币安 (Binance)</option>
          <option value="okx">OKX</option>
          <option value="huobi">火币 (Huobi)</option>
          <option value="gate">Gate.io</option>
        </select>
      </div>
      
      <div className="space-y-3">
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium"
        >
          连接账户
        </button>
        
        {onDemoMode && (
          <button
            type="button"
            onClick={onDemoMode}
            className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 font-medium"
          >
            跳过，使用演示数据
          </button>
        )}
      </div>
    </form>
  );
}
