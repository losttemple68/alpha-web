/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { ReactNode } from 'react';

interface LoginHeaderProps {
  title: string;
  subtitle?: ReactNode;
  description?: string;
  icon?: ReactNode;
  centered?: boolean;
  className?: string;
}

export function LoginHeader({
  title,
  subtitle,
  description,
  icon,
  centered = true,
  className = '',
}: LoginHeaderProps) {
  return (
    <div className={`${centered ? 'text-center' : ''} ${className}`}>
      {icon && (
        <div className="flex justify-center mb-4">
          {icon}
        </div>
      )}
      
      <h1 className="text-3xl font-bold text-gray-900">
        {title}
      </h1>
      
      {description && (
        <p className="mt-2 text-base text-gray-600">
          {description}
        </p>
      )}
      
      {subtitle && (
        <div className="mt-3 text-sm text-gray-600">
          {subtitle}
        </div>
      )}
    </div>
  );
}