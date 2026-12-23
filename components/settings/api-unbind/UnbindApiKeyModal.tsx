/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/Button';
import { UnbindApiKeysRequest } from '@/types/account.dto';

interface UnbindApiKeyModalProps {
  open: boolean;
  loading: boolean;
  apiId: number | null;
  onClose: () => void;
  onConfirm: (data: UnbindApiKeysRequest) => Promise<void>;
}

export function UnbindApiKeyModal({ open, loading, apiId, onClose, onConfirm }: UnbindApiKeyModalProps) {
  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!apiId || loading) return;
    await onConfirm({ apiId });
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>解绑API密钥</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <p className="py-4">确定要解绑该API密钥吗？解绑后将无法继续使用。</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={onClose} disabled={loading}>
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? '提交中...' : '确认解绑'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}