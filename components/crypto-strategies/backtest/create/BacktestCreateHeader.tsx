/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { ArrowLeft } from 'lucide-react';

export function BacktestCreateHeader({
  title,
  subtitle,
  onBackAction,
}: {
  title: string;
  subtitle?: string;
  onBackAction: () => void;
}) {
  return (
    <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-gray-200/80">
      <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center gap-3">
        <button
          onClick={onBackAction}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </button>

        <div className="min-w-0">
          <h1 className="text-lg font-semibold text-gray-900 leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-gray-500 truncate">{subtitle}</p>
          )}
        </div>
      </div>
    </header>
  );
}