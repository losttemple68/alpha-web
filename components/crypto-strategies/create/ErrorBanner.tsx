/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { useState } from 'react';

export function ErrorBanner({ message }: { message: string }) {
  const [visible, setVisible] = useState(true);

  if (!message || !visible) return null;
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm flex items-start justify-between">
      <span>{message}</span>
      <button
        onClick={() => setVisible(false)}
        className="ml-3 text-red‑500 hover:text‑red‑800 text‑lg leading‑none"
        aria-label="关闭错误提示"
      >
        ×
      </button>
    </div>
  );
}
