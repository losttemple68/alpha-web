/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { InstanceActionType, StrategyInstanceStatus } from '@/types/strategy';
import { StrategyRunningMetaBase } from '@/types/strategy.response.dto';
import { Play, Pause, Square, CircleDot, Unlink, ExternalLink } from 'lucide-react';

interface RunningStrategyListProps {
  items: StrategyRunningMetaBase[];
  loading: boolean;
  onInstanceAction: (action: InstanceActionType, strategyId: string, meta?: StrategyRunningMetaBase) => void;
}
function getStatusMeta(status: string) {
  switch (status) {
    case StrategyInstanceStatus.Waiting:
      return { icon: <Play className="w-6 h-6 text-blue-500" />, label: '待启动', badgeClass: 'bg-blue-50 text-blue-600' };
    case StrategyInstanceStatus.Running:
      return { icon: <CircleDot className="w-6 h-6 text-emerald-500" />, label: '运行中', badgeClass: 'bg-emerald-50 text-emerald-600' };
    case StrategyInstanceStatus.Paused:
      return { icon: <Pause className="w-6 h-6 text-amber-500" />, label: '暂停', badgeClass: 'bg-amber-50 text-amber-600' };
    case StrategyInstanceStatus.Stopping:
      return { icon: <Square className="w-6 h-6 text-orange-500" />, label: '正在停止', badgeClass: 'bg-orange-50 text-orange-600' };
    case StrategyInstanceStatus.Stopped:
      return { icon: <Square className="w-6 h-6 text-gray-500" />, label: '已停止', badgeClass: 'bg-gray-100 text-gray-600' };
    case StrategyInstanceStatus.Unbinding:
      return { icon: <Unlink className="w-6 h-6 text-orange-500" />, label: '正在解绑', badgeClass: 'bg-orange-50 text-orange-600' };
    case StrategyInstanceStatus.Unbound:
      return { icon: <Unlink className="w-6 h-6 text-gray-500" />, label: '已解绑', badgeClass: 'bg-gray-100 text-gray-600' };
    default:
      return { icon: <Square className="w-6 h-6 text-gray-500" />, label: status, badgeClass: 'bg-gray-100 text-gray-600' };
  }
}
export function RunningStrategyList({
  items,
  loading,
  onInstanceAction,
}: RunningStrategyListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 min-h-35">
      <div className={`contents ${loading ? 'opacity-0 pointer-events-none' : ''}`}>
        {items.length === 0 ? (
          <div className="col-span-full py-16 text-center text-gray-500">暂无运行中的策略实例</div>
        ) : (
          items.map((item) => {
            const statusMeta = getStatusMeta(item.status);
            const st = item.status;
            const canStart =
              st === StrategyInstanceStatus.Waiting ||
              st === StrategyInstanceStatus.Paused;
            const canPause = st === StrategyInstanceStatus.Running;
            const canStop =
              st === StrategyInstanceStatus.Waiting ||
              st === StrategyInstanceStatus.Running ||
              st === StrategyInstanceStatus.Paused;
            const canUnbind =
              st === StrategyInstanceStatus.Waiting ||
              st === StrategyInstanceStatus.Running ||
              st === StrategyInstanceStatus.Paused;

            return (
              <div
                key={item.strategyId}
                className="relative border border-gray-200 bg-white p-5 rounded-xl shadow-sm min-h-45 hover:shadow-md transition-shadow"
              >
                {/* 右上角详情：加大尺寸、图标、内边距，描边蓝色按钮，更醒目 */}
                <button
                  onClick={() => onInstanceAction(InstanceActionType.DETAIL, item.strategyId, item)}
                  className="absolute top-4 right-4 inline-flex items-center gap-2 border border-sky-500 text-sky-600 hover:bg-sky-50 px-3 py-2 rounded-lg text-base font-medium transition-colors"
                >
                  <ExternalLink className="w-5 h-5" />
                  详情
                </button>

                {/* 标题+ID区域，预留右边距防止和详情按钮重叠 */}
                <div className="pr-24">
                  <h3 className="text-2xl font-bold text-gray-900">{item.instanceName}</h3>
                  <p className="text-gray-500 mt-2">策略ID：{item.strategyId}</p>
                  <div className={`inline-flex items-center gap-2 mt-3 px-4 py-2 rounded-full text-base font-medium ${statusMeta.badgeClass}`}>
                    {statusMeta.icon}
                    {statusMeta.label}
                  </div>
                </div>

                {/* 底部操作按钮组 */}
                <div className="flex flex-wrap gap-3 mt-6">
                  <button
                    disabled={!canStart}
                    onClick={() => onInstanceAction(InstanceActionType.START, item.strategyId)}
                    className={`flex-1 py-3 rounded-lg text-base font-medium transition-colors ${
                      canStart ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    启动
                  </button>
                  <button
                    disabled={!canPause}
                    onClick={() => onInstanceAction(InstanceActionType.PAUSE, item.strategyId)}
                    className={`flex-1 py-3 rounded-lg text-base font-medium transition-colors ${
                      canPause ? 'bg-amber-500 text-white hover:bg-amber-600' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    暂停
                  </button>
                  <button
                    disabled={!canStop}
                    onClick={() => onInstanceAction(InstanceActionType.STOP, item.strategyId)}
                    className={`flex-1 py-3 rounded-lg text-base font-medium transition-colors ${
                      canStop ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    停止
                  </button>
                  <button
                    disabled={!canUnbind}
                    onClick={() => onInstanceAction(InstanceActionType.UNBIND, item.strategyId)}
                    className={`flex-1 py-3 rounded-lg text-base font-medium transition-colors ${
                      canUnbind ? 'bg-rose-600 text-white hover:bg-rose-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    解绑
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
