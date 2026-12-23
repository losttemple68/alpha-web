/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { OrderSnapItem } from "@/types/order";

const LABELS: Record<string, string> = {
  m1: "1 分钟",
  h1: "1 小时",
  h4: "4 小时",
};

export function IndicatorsSection({ snap }: { snap: OrderSnapItem }) {
  return (
    <section>
      <h3 className="text-sm font-medium text-gray-600 mb-2">指标信息</h3>
      <div className="grid grid-cols-1 gap-3">
        {(["m1", "h1", "h4"] as const).map((key) => {
          const interval = snap.currentIndicators[key];
          if (!interval) return null;
          return (
            <Card
              key={key}
              className="bg-gray-50 border-0 shadow-sm rounded-xl"
            >
              <CardHeader className="py-2 px-4">
                <CardTitle className="text-sm font-semibold text-center text-gray-700">
                  {LABELS[key]}
                </CardTitle>
              </CardHeader>
              <CardContent className="py-1 px-4">
                <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                  <div className="text-xs text-gray-500">
                    ATR:{" "}
                    <span className="text-gray-800 font-mono">
                      {interval.ATR}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    ATR_AVG:{" "}
                    <span className="text-gray-800 font-mono">
                      {interval.ATR_AVG}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    RSI_24:{" "}
                    <span className="text-gray-800 font-mono">
                      {interval.RSI_24}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    价格变化:{" "}
                    <span className="text-gray-800 font-mono">
                      {interval.PRICE_CHANGE}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 col-span-2">
                    ADX:{" "}
                    <span className="text-gray-800 font-mono">
                      {interval.adxResult.adx}
                    </span>{" "}
                    | +DI:{" "}
                    <span className="text-gray-800 font-mono">
                      {interval.adxResult.plusDi}
                    </span>{" "}
                    | -DI:{" "}
                    <span className="text-gray-800 font-mono">
                      {interval.adxResult.minusDi}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}