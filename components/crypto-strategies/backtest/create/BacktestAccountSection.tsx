/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { Wallet } from 'lucide-react';
import { Exchange } from '@/types/common_enum';

export function BacktestAccountSection({
  accountName,
  exchange,
}: {
  accountName?: string;
  exchange: Exchange;
}) {
  return (
    <section className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <Wallet className="w-5 h-5" />
        </div>

        <div className="min-w-0">
          <h2 className="text-base font-semibold text-gray-900">API 账户</h2>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <div className="text-gray-600">
              账户：
              <span className="font-medium text-gray-900">
                {accountName || '未选择'}
              </span>
            </div>
            <div className="text-gray-600">
              交易所：
              <span className="font-medium text-gray-900">{exchange}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}