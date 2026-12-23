/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { OrderSnapItem } from "@/types/order";
import { renderRiskLevel } from "./formatters";
import { FieldRow } from "../../tables/field-row";

export function GridSnapSection({ snap }: { snap: OrderSnapItem }) {
  const c = snap.snapContent;
  const risk = renderRiskLevel(c.riskLevel);
  return (
    <section>
      <h3 className="text-sm font-medium text-gray-600 mb-2">
        网格快照内容
      </h3>
      <div className="space-y-0.5">
        <FieldRow label="当前价格" value={snap.currentPrice} mono />
        <FieldRow label="网格中心价格" value={c.gridCenterPrice} mono />
        <FieldRow label="网格步进" value={c.step} mono />
        <FieldRow label="当前网格模式" value={c.currentGridMode} />
        <FieldRow
          label="上次重建时间"
          value={
            c.lastRebuildTs
              ? new Date(c.lastRebuildTs).toLocaleString()
              : "-"
          }
        />
        <FieldRow label="重建锁" value={c.isRebuilding ? "是" : "否"} />
        <FieldRow
          label="风控等级"
          value={<span className={risk.color}>{risk.label}</span>}
        />
        <FieldRow
          label="待重建止盈单"
          value={c.pendingAdjustCount}
          mono
        />
        <FieldRow
          label="待平仓补挂"
          value={c.pendingRefillCount}
          mono
        />
      </div>
    </section>
  );
}