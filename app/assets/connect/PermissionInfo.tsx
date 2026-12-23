/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/assets/ConnectPage/PermissionInfo.tsx
import { ArrowRight } from 'lucide-react';

export function PermissionInfo() {
  return (
    <div className="bg-gray-50 rounded-lg p-4 mb-6">
      <p className="text-sm font-medium text-gray-700 mb-2">所需权限：</p>
      <ul className="text-sm text-gray-600 space-y-1">
        <li className="flex items-center">
          <ArrowRight className="w-4 h-4 mr-2" />
          读取账户信息
        </li>
        <li className="flex items-center">
          <ArrowRight className="w-4 h-4 mr-2" />
          查看资产余额
        </li>
        <li className="flex items-center">
          <ArrowRight className="w-4 h-4 mr-2" />
          读取订单历史
        </li>
      </ul>
    </div>
  );
}