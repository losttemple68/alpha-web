/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import * as React from "react"
import { cn } from "cn"

function FieldRow({
  label,
  value,
  mono = false,
  className,
}: {
  label: React.ReactNode
  value: React.ReactNode
  /** 值为等宽字体（ID / 价格 / 数值等） */
  mono?: boolean
  className?: string
}) {
  return (
    <div
      data-slot="field-row"
      className={cn(
        "flex items-start justify-between border-b border-border/60 py-1.5 last:border-0",
        className
      )}
    >
      <span
        data-slot="field-row-label"
        className="mr-4 shrink-0 text-sm text-muted-foreground"
      >
        {label}
      </span>
      <span
        data-slot="field-row-value"
        className={cn(
          "text-right text-sm break-all text-foreground",
          mono && "font-mono"
        )}
      >
        {value}
      </span>
    </div>
  )
}

export { FieldRow }