/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { ViewMode, VIEW_CONFIG_MAP } from '@/app/crypto-strategies/strategy.config';

export function EmptyState({ viewMode }: { viewMode: ViewMode }) {
  const cfg = VIEW_CONFIG_MAP[viewMode];
  return (
    <div className="text-center py-16 bg-white rounded-2xl shadow-sm border">
      <div className="text-6xl mb-6">{cfg.emptyIcon}</div>
      <h3 className="text-2xl font-semibold text-gray-900 mb-4">{cfg.emptyTitle}</h3>
      <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">{cfg.emptyDesc}</p>
    </div>
  );
}
