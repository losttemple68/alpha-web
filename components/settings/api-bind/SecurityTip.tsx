/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { Shield } from 'lucide-react';

export default function SecurityTip() {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start">
      <Shield className="h-5 w-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" />
      <div>
        <p className="text-sm font-medium text-amber-800">安全提示</p>
        <p className="text-sm text-amber-700">
          API密钥仅用于交易操作，请确保使用<b>只读</b>或<b>交易</b>权限，
          不要开启提现权限
        </p>
      </div>
    </div>
  );
}
