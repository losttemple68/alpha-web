/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { FormSection } from './FormSection';
import { FormField } from './FormField';

export function AccountInfoSection({
  accountName,
  exchange,
}: {
  accountName?: string;
  exchange: string;
}) {
  return (
    <FormSection>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="API 账户">
          <div className="px-3 py-2 bg-gray-50 border rounded-lg text-gray-700">
            {accountName || '未选择账户'}
          </div>
        </FormField>
        <FormField label="交易所">
          <div className="px-3 py-2 bg-gray-50 border rounded-lg text-gray-700">
            {exchange}
          </div>
        </FormField>
      </div>
    </FormSection>
  );
}
