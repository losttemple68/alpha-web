/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { InputHTMLAttributes, forwardRef } from 'react';

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className = '', ...props }, ref) => {
    return (
      <div>
        <label className="flex items-center cursor-pointer">
          <input
            ref={ref}
            type="checkbox"
            className={`
              h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded
              ${className}
            `}
            {...props}
          />
          {label && <span className="ml-2 text-sm text-gray-700">{label}</span>}
        </label>
      </div>
    );
  }
);
Checkbox.displayName = 'CheckboxDebug';
