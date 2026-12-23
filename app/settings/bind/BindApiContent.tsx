/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/settings/api-bind/BindApiContent.tsx
'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PAGE_ROUTES } from '@/config/routes';
import ApiBindForm from '@/components/settings/api-bind/ApiBindForm';
import SecurityTip from '@/components/settings/api-bind/SecurityTip';
import BindCardHeader from '@/components/settings/api-bind/BindCardHeader';
import TutorialFooter from '@/components/settings/api-bind/TutorialFooter';
import { Exchange } from '@/types/common_enum';

export default function BindApiContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || PAGE_ROUTES.CRYPTO_STRATEGIES;

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 返回栏 */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          返回
        </button>

        {/* 主卡片 */}
        <div className="bg-white rounded-2xl shadow-lg border p-8">
          <BindCardHeader />
          <SecurityTip />
          <ApiBindForm
            defaultExchange={Exchange.BINANCE}
            onSuccess={() => router.push(redirectUrl)}
          />
          <TutorialFooter />
        </div>
      </div>
    </div>
  );
}
