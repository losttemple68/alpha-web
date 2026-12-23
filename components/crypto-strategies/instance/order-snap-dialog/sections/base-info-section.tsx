/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { OrderSnapItem, OrderSnapRemarkDescMap } from "@/types/order";
import { renderOperateType, renderPositionSide } from "./formatters";
import { FieldRow } from "../../tables/field-row";

export function BaseInfoSection({ snap }: { snap: OrderSnapItem }) {
  return (
    <section>
      <h3 className="text-sm font-medium text-gray-600 mb-2">基础信息</h3>
      <div className="space-y-0.5">
        <FieldRow label="用户 ID" value={snap.userId} mono />
        <FieldRow label="策略实例 ID" value={snap.strategyId} mono />
        <FieldRow label="客户端订单 ID" value={snap.clientOrderId} mono />
        <FieldRow
          label="下单动作"
          value={renderOperateType(snap.operateType)}
        />
        <FieldRow label="交易所" value={snap.exchange} />
        <FieldRow label="交易对" value={snap.symbol} mono />
        <FieldRow label="产品类型" value={snap.productType} />
        <FieldRow
          label="持仓方向"
          value={renderPositionSide(snap.positionSide)}
        />
        <FieldRow
          label="策略动作标记"
          value={
            snap.snapRemark ? OrderSnapRemarkDescMap[snap.snapRemark] : "-"
          }
        />
        <FieldRow label="备注" value={snap.remark || "-"} />
      </div>
    </section>
  );
}