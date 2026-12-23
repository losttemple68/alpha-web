/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { OrderSnapItem } from "@/types/order";
import { FieldRow } from "../../tables/field-row";

export function PositionSummarySection({ snap }: { snap: OrderSnapItem }) {
  const p = snap.positionList;
  return (
    <section>
      <h3 className="text-sm font-medium text-gray-600 mb-2">持仓摘要</h3>
      <div className="space-y-0.5">
        <FieldRow label="持仓明细总数" value={p.totalCount} mono />
        <FieldRow
          label="多头持仓成交单"
          value={p.longActiveOrderIds.length}
          mono
        />
        <FieldRow
          label="空头持仓成交单"
          value={p.shortActiveOrderIds.length}
          mono
        />
        <FieldRow
          label="多头开仓挂单"
          value={p.pendingLongOpenOrderIds.length}
          mono
        />
        <FieldRow
          label="空头开仓挂单"
          value={p.pendingShortOpenOrderIds.length}
          mono
        />
        <FieldRow
          label="多头平仓挂单"
          value={p.pendingLongCloseOrderIds.length}
          mono
        />
        <FieldRow
          label="空头平仓挂单"
          value={p.pendingShortCloseOrderIds.length}
          mono
        />
      </div>
    </section>
  );
}