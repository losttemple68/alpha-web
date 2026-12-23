/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/settings/api-bind/page.tsx
import { Suspense } from 'react';
import BindApiContent from './BindApiContent';

export default function BindApiPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-gray-500">加载中...</div>}>
      <BindApiContent />
    </Suspense>
  );
}
