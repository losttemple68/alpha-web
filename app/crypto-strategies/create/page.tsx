/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/crypto-strategies/create/page.tsx
import { Suspense } from 'react';
import CreateStrategyContent from './CreateStrategyContent';

export default function CreateStrategyPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-gray-500">加载策略模板中...</div>}>
      <CreateStrategyContent />
    </Suspense>
  );
}
