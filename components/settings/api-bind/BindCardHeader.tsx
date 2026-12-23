/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { Key } from 'lucide-react';

export default function BindCardHeader() {
  return (
    <div className="text-center mb-8">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-50 rounded-full mb-4">
        <Key className="h-8 w-8 text-blue-600" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900">绑定交易所API</h1>
      <p className="text-gray-600 mt-2">
        绑定交易所API密钥后，您可以运行量化策略和进行回测
      </p>
    </div>
  );
}
