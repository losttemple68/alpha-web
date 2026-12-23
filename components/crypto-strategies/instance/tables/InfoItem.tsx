/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import React from "react";

interface Props {
  label: string;
  value: React.ReactNode;
  highlight?: boolean;
}

export function InfoItem({ label, value, highlight }: Props) {
  return (
    <div className="flex justify-between items-center text-xs gap-1 overflow-hidden">
      <span className="text-gray-400 whitespace-nowrap text-[11px]">{label}</span>
      <span 
        className={`truncate ${highlight ? "font-medium text-gray-800" : "text-gray-600"}`} 
        title={typeof value === "string" ? value : undefined}
      >
        {value}
      </span>
    </div>
  );
}