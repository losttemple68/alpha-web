/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

export function BacktestFormActions({
  submitting,
  onCancelAction,
  onSubmitAction,
  submitText = '创建回测',
  submittingText = '创建中...',
}: {
  submitting: boolean;
  onCancelAction: () => void;
  onSubmitAction: () => void;
  submitText?: string;
  submittingText?: string;
}) {
  return (
    <div className="flex items-center justify-end gap-3">
      <button
        type="button"
        onClick={onCancelAction}
        className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-sm text-gray-700 hover:bg-gray-50 transition-colors"
      >
        取消
      </button>

      <button
        type="button"
        onClick={onSubmitAction}
        disabled={submitting}
        className="px-5 py-2.5 rounded-xl bg-green-600 text-white text-sm font-medium shadow-sm hover:bg-green-700 disabled:opacity-60 transition-colors"
      >
        {submitting ? submittingText : submitText}
      </button>
    </div>
  );
}