/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { Loader2 } from 'lucide-react';

export function FormActions({
  submitting,
  onCancelAction,
  onSubmitAction,
  submitText = '创建策略',
  submittingText = '创建中...',
}: {
  submitting: boolean;
  onCancelAction: () => void;
  onSubmitAction: () => void;
  submitText?: string;
  submittingText?: string;
}) {
  return (
    <div className="flex justify-end gap-3">
      <button
        onClick={onCancelAction}
        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
      >
        取消
      </button>
      <button
        onClick={onSubmitAction}
        disabled={submitting}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? submittingText : submitText}
      </button>
    </div>
  );
}