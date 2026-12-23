/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import type { LucideIcon } from 'lucide-react';
import { Grid, PlayCircle, Save, History, Cpu } from 'lucide-react';

export type ViewMode =
  | 'strategySquare'
  | 'savedStrategies'
  | 'runningStrategies'
  | 'historyStrategies'
  | 'backtestTasks';

export interface ViewConfigItem {
  id: ViewMode;
  label: string;
  description: string;
  emptyTitle: string;
  emptyDesc: string;
  emptyIcon: string;
  bgColor: string;
  iconColor: string;
  borderColor: string;
  textColor: string;
  Icon: LucideIcon;
  visible: boolean;
}

export const VIEW_CONFIG: ViewConfigItem[] = [
  {
    id: 'strategySquare',
    label: '策略广场',
    description: '探索所有可用的量化交易策略模板，创建新策略',
    emptyTitle: '暂无策略模板',
    emptyDesc: '当前策略广场为空，可以等待数据同步',
    emptyIcon: '🔍',
    bgColor: 'bg-blue-50',
    iconColor: 'text-blue-600',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-700',
    Icon: Grid,
    visible: true,
  },
  {
    id: 'savedStrategies',
    label: '已保存策略',
    description: '已填写参数保存、尚未启动的策略，可在此编辑或启动',
    emptyTitle: '暂无已保存策略',
    emptyDesc: '你创建保存但未启动的策略会展示在这里，去策略广场新建策略',
    emptyIcon: '📝',
    bgColor: 'bg-yellow-50',
    iconColor: 'text-yellow-600',
    borderColor: 'border-yellow-200',
    textColor: 'text-yellow-700',
    Icon: Save,
    visible: true,
  },
  {
    id: 'runningStrategies',
    label: '活跃策略',
    description: '实时监控活跃的交易策略，跟踪运行状态和收益情况',
    emptyTitle: '暂无活跃策略',
    emptyDesc: '当前没有正在运行的策略，您可以启动已保存策略',
    emptyIcon: '⚡',
    bgColor: 'bg-green-50',
    iconColor: 'text-green-600',
    borderColor: 'border-green-200',
    textColor: 'text-green-700',
    Icon: PlayCircle,
    visible: true,
  },
  {
    id: 'historyStrategies',
    label: '策略归档',
    description: '查看归档的历史策略记录，分析过往表现和经验',
    emptyTitle: '暂无归档记录',
    emptyDesc: '完成运行的策略会自动归档，您可以先启动一些策略',
    emptyIcon: '📁',
    bgColor: 'bg-purple-50',
    iconColor: 'text-purple-600',
    borderColor: 'border-purple-200',
    textColor: 'text-purple-700',
    Icon: History,
    visible: false,
  },
  {
    id: 'backtestTasks',
    label: '策略回测',
    description: '管理和执行回测任务，验证和优化策略模型',
    emptyTitle: '暂无回测任务',
    emptyDesc: '创建回测任务来验证策略表现，选择策略广场中的策略开始测试',
    emptyIcon: '🧪',
    bgColor: 'bg-orange-50',
    iconColor: 'text-orange-600',
    borderColor: 'border-orange-200',
    textColor: 'text-orange-700',
    Icon: Cpu,
    visible: true,
  },
];

export const VIEW_CONFIG_MAP = VIEW_CONFIG.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {} as Record<ViewMode, ViewConfigItem>);

// 导出过滤后的可见Tab列表，给ControlBar使用
export const VISIBLE_VIEW_CONFIG = VIEW_CONFIG.filter(item => item.visible);
