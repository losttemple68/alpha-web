/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { OrderOperateType } from "@/types/order";
import { PositionSide } from "@/types/strategy";
import { RiskLevel } from "@/types/common_enum";

export const renderPositionSide = (side: PositionSide) => {
  const map: Record<PositionSide, string> = {
    [PositionSide.LONG]: "多头",
    [PositionSide.SHORT]: "空头",
    [PositionSide.BOTH]: "双向",
  };
  return map[side] || side;
};

export const renderOperateType = (type: OrderOperateType) => {
  const map: Record<OrderOperateType, string> = {
    [OrderOperateType.OPEN]: "开仓",
    [OrderOperateType.CLOSE]: "平仓",
    [OrderOperateType.CANCEL]: "撤单",
  };
  return map[type] || type;
};

export const renderRiskLevel = (level: RiskLevel) => {
  const map: Record<RiskLevel, { label: string; color: string }> = {
    [RiskLevel.SAFE]: { label: "安全", color: "text-green-600" },
    [RiskLevel.WARNING]: { label: "警告", color: "text-yellow-600" },
    [RiskLevel.DANGER]: { label: "危险", color: "text-red-600" },
  };
  return map[level] || { label: String(level), color: "text-gray-600" };
};