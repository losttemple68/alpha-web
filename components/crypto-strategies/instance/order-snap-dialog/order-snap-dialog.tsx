/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import * as React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { OrderSnap } from "@/types/strategy.request.dto";
import { useOrderSnap } from "./use-order-snap";
import { BaseInfoSection } from "./sections/base-info-section";
import { GridSnapSection } from "./sections/grid-snap-section";
import { IndicatorsSection } from "./sections/indicators-section";
import { PositionSummarySection } from "./sections/position-summary-section";

interface OrderSnapDialogProps {
  open: boolean;
  onClose: () => void;
  /** 查询快照的最小键，由调用方传入 */
  orderSnap?: OrderSnap;
}

export const OrderSnapDialog = ({
  open,
  onClose,
  orderSnap,
}: OrderSnapDialogProps) => {
  const { snap, loading, error, retry } = useOrderSnap({ open, orderSnap });

  if (!open) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-500/30"
      onClick={handleBackdropClick}
    >
      <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl shadow-lg overflow-hidden">
        <CardHeader className="flex-row items-center justify-between px-6 py-5 border-b-0">
          <CardTitle className="text-lg font-medium">订单快照详情</CardTitle>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
            aria-label="关闭"
          >
            <svg
              className="w-5 h-5 text-gray-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {loading && (
            <div className="flex items-center justify-center py-12 text-gray-500 text-sm">
              加载中…
            </div>
          )}

          {!loading && error && (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-sm">
              <span className="text-red-600 break-all text-center">
                {error}
              </span>
              <button
                onClick={retry}
                className="px-4 py-1.5 text-sm rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
              >
                重试
              </button>
            </div>
          )}

          {!loading && !error && !snap && (
            <div className="flex items-center justify-center py-12 text-gray-500 text-sm">
              暂无订单快照数据
            </div>
          )}

          {!loading && !error && snap && (
            <>
              <BaseInfoSection snap={snap} />
              <GridSnapSection snap={snap} />
              <IndicatorsSection snap={snap} />
              <PositionSummarySection snap={snap} />
            </>
          )}
        </CardContent>

        <CardFooter className="justify-end px-6 py-4 gap-3 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#1a73e8] hover:bg-blue-50 rounded-lg transition-colors"
          >
            关闭
          </button>
        </CardFooter>
      </Card>
    </div>
  );
};