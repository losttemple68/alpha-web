/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { StrategyConfigResponse } from '@/types/strategy.response.dto';


interface StrategyConfigDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data?: StrategyConfigResponse | null;
}

export function StrategyConfigDetailDialog({
  open,
  onOpenChange,
  data,
}: StrategyConfigDetailDialogProps) {
  if (!data) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{data.configName} - 策略参数详情</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-gray-500">configId</div>
              <div className="font-mono text-xs mt-0.5 break-all">{data.configId}</div>
            </div>
            <div>
              <div className="text-gray-500">策略编码</div>
              <div className="mt-0.5">{data.code}</div>
            </div>
            <div>
              <div className="text-gray-500">交易所</div>
              <div className="mt-0.5">{data.exchange}</div>
            </div>
            <div>
              <div className="text-gray-500">交易对</div>
              <div className="mt-0.5">{data.symbol}</div>
            </div>
            <div>
              <div className="text-gray-500">产品类型</div>
              <div className="mt-0.5">{data.productType}</div>
            </div>
            <div>
              <div className="text-gray-500">持仓方向</div>
              <div className="mt-0.5">{data.positionSide}</div>
            </div>
            <div>
              <div className="text-gray-500">杠杆倍数</div>
              <div className="mt-0.5">{data.leverage}x</div>
            </div>
            <div>
              <div className="text-gray-500">初始资金</div>
              <div className="mt-0.5">{data.initialCapital}</div>
            </div>
            <div>
              <div className="text-gray-500">最大持有挂单</div>
              <div className="mt-0.5">{data.maxHoldOrders}</div>
            </div>
          </div>

          <div>
            <div className="text-gray-500 mb-2">模板自定义 Params</div>
            <pre className="bg-gray-50 p-3 rounded text-xs overflow-auto max-h-48">
              {JSON.stringify(data.params ?? {}, null, 2)}
            </pre>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
