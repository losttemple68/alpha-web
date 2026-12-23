/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BacktestJobParams,
  BacktestStatus,
} from '@/types/backtest.response.dto';
import { FileText, Eye, Activity, Trash2, Clock } from 'lucide-react';
import { useBacktest } from '@/hooks/useBacktest';
import { showErrorAlert, showSuccessAlert } from '@/lib/toast';

export interface BacktestTaskListProps {
  apiId: number;
  loading?: boolean;
  onViewBacktestResult: (backtestId: string) => void;
  onDeleted?: () => void;
}

const POLL_INTERVAL = 10_000;

function getStatusStyle(status?: string) {
  switch (status) {
    case BacktestStatus.RUNNING:
      return 'bg-blue-50 text-blue-600 border-blue-200';
    case BacktestStatus.SUCCESS:
      return 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-1 ring-emerald-200';
    case BacktestStatus.FAILED:
      return 'bg-red-50 text-red-600 border-red-200';
    case BacktestStatus.PENDING:
      return 'bg-yellow-50 text-yellow-700 border-yellow-200';
    case BacktestStatus.CANCELED:
      return 'bg-gray-50 text-gray-500 border-gray-200';
    case BacktestStatus.DELETED:
      return 'bg-gray-50 text-gray-400 border-gray-200';
    default:
      return 'bg-gray-50 text-gray-600 border-gray-200';
  }
}

function getStatusLabel(status?: string) {
  switch (status) {
    case BacktestStatus.PENDING:
      return '等待中';
    case BacktestStatus.RUNNING:
      return '运行中';
    case BacktestStatus.SUCCESS:
      return '已完成';
    case BacktestStatus.FAILED:
      return '失败';
    case BacktestStatus.CANCELED:
      return '已取消';
    case BacktestStatus.DELETED:
      return '已删除';
    default:
      return status || '未知状态';
  }
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  return '请求失败';
}

/** 格式化时间戳为 YYYY-MM-DD HH:mm:ss */
function formatTimestamp(ts: number): string {
  if (!ts) return '--';
  const date = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function BacktestTaskList({
  apiId,
  loading: externalLoading = false,
  onViewBacktestResult,
  onDeleted,
}: BacktestTaskListProps) {
  const { getBacktestTaskList, deleteBacktestTask } = useBacktest();

  const [items, setItems] = useState<BacktestJobParams[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState<boolean>(externalLoading);
  const [error, setError] = useState<string | undefined>();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmTaskId, setConfirmTaskId] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mountedRef = useRef(true);

  const fetchList = useCallback(
    async (showLoading = false) => {
      if (showLoading) setLoading(true);

      try {
        const res = await getBacktestTaskList(apiId);
        if (!mountedRef.current) return;

        let list: BacktestJobParams[] = res?.items ?? [];
        const count: number = res?.total ?? list.length;

        // 最新任务放到最上面：按开始时间降序（若开始时间相同，可按 taskId 降序作为兜底）
        list = [...list].sort((a, b) => {
          const diff = (b.startTs ?? 0) - (a.startTs ?? 0);
          if (diff !== 0) return diff;
          return String(b.taskId).localeCompare(String(a.taskId));
        });

        setItems(Array.isArray(list) ? list : []);
        setTotal(count);
        setError(undefined);
      } catch (e: unknown) {
        if (!mountedRef.current) return;
        setError(getErrorMessage(e) || '加载回测任务失败');
      } finally {
        if (mountedRef.current && showLoading) setLoading(false);
      }
    },
    [apiId, getBacktestTaskList]
  );

  useEffect(() => {
    mountedRef.current = true;

    fetchList(true);

    timerRef.current = setInterval(() => {
      fetchList(false);
    }, POLL_INTERVAL);

    return () => {
      mountedRef.current = false;
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [fetchList]);

  const handleDelete = useCallback(
    async (taskId: string) => {
      setConfirmTaskId(null);
      setDeletingId(taskId);
      try {
        await deleteBacktestTask(taskId);
        showSuccessAlert('删除成功');
        setItems(prev => prev.filter(it => it.taskId !== taskId));
        setTotal(prev => Math.max(0, prev - 1));
        onDeleted?.();
        fetchList(false);
      } catch (e: unknown) {
        showErrorAlert(getErrorMessage(e) || '删除失败');
      } finally {
        if (mountedRef.current) setDeletingId(null);
      }
    },
    [deleteBacktestTask, fetchList, onDeleted]
  );

  // 找出“最新一条已完成”的任务：在已完成任务中按开始时间最大（排序后第一条即为最新）
  const latestSuccessTaskId = (() => {
    const successList = items.filter(it => it.jobStatus === BacktestStatus.SUCCESS);
    if (successList.length === 0) return null;
    // items 已按 startTs 降序，所以第一条已完成就是最新的
    return successList[0].taskId;
  })();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-6 min-h-105 flex flex-col">
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-bold text-gray-900">回测任务列表</h3>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">
          共 {total} 个任务
        </span>
      </div>

      <div className="flex-1">
        {loading ? (
          <div className="h-full min-h-75 flex items-center justify-center">
            <div className="inline-flex items-center gap-3 text-gray-500">
              <div className="w-5 h-5 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
              <span>加载回测任务...</span>
            </div>
          </div>
        ) : error ? (
          <div className="h-full min-h-75 flex flex-col items-center justify-center text-center">
            <p className="text-sm text-red-500">加载失败：{error}</p>
          </div>
        ) : items.length === 0 ? (
          <div className="h-full min-h-75 flex flex-col items-center justify-center text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-50 mb-4">
              <FileText className="w-7 h-7 text-slate-400" />
            </div>
            <h4 className="text-base font-semibold text-gray-800 mb-1">
              暂无回测任务
            </h4>
            <p className="text-sm text-gray-500 max-w-sm">
              点击左侧「创建回测」，生成的任务会展示在这里
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 -mx-2">
            {items.map(item => {
              const rawProgress = Number(item.progress ?? 0);
              const progress =
                rawProgress > 1
                  ? Math.min(100, rawProgress) / 100
                  : Math.max(0, Math.min(1, rawProgress));
              const percent = Math.round(progress * 100);
              const isConfirming = confirmTaskId === item.taskId;
              // 只有最新一条已完成任务才特殊高亮
              const isLatestSuccess = item.taskId === latestSuccessTaskId;

              return (
                <div
                  key={item.taskId}
                  onClick={() => onViewBacktestResult(item.taskId)}
                  className={`relative px-2 py-4 flex items-center justify-between gap-4 rounded-xl cursor-pointer transition-colors ${
                    isLatestSuccess
                      ? 'bg-emerald-50/50 hover:bg-emerald-50/80 ring-1 ring-emerald-200/70'
                      : 'hover:bg-gray-50/80'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h4
                        className={`font-semibold truncate ${
                          isLatestSuccess ? 'text-emerald-800' : 'text-gray-900'
                        }`}
                      >
                        {`回测任务 ${item.taskId}`}
                      </h4>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusStyle(item.jobStatus)}`}
                      >
                        {getStatusLabel(item.jobStatus)}
                      </span>
                      {isLatestSuccess && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500 text-white shadow-sm">
                          最新完成
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-gray-500 mt-1.5 break-all">
                      策略编码：{item.code} · taskId：{item.taskId}
                    </div>

                    {/* 开始/结束时间 */}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        开始：{formatTimestamp(item.startTs)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        结束：{formatTimestamp(item.endTs)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isLatestSuccess ? 'bg-emerald-500' : 'bg-blue-500'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span
                        className={`text-xs w-10 text-right ${
                          isLatestSuccess ? 'text-emerald-600 font-medium' : 'text-gray-500'
                        }`}
                      >
                        {percent}%
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        onViewBacktestResult(item.taskId);
                      }}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap bg-white border border-gray-300 px-3.5 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      详情
                    </button>

                    <button
                      disabled={deletingId === item.taskId}
                      onClick={e => {
                        e.stopPropagation();
                        setConfirmTaskId(item.taskId);
                      }}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap bg-white border border-red-200 px-3.5 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 hover:border-red-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                      {deletingId === item.taskId ? '删除中...' : '删除'}
                    </button>
                  </div>

                  {/* 单条任务内居中确认层 */}
                  {isConfirming && (
                    <div
                      className="absolute inset-0 z-30 flex items-center justify-center bg-white/85 backdrop-blur-[1px] rounded-xl"
                      onClick={e => {
                        e.stopPropagation();
                        setConfirmTaskId(null);
                      }}
                    >
                      <div
                        className="w-full max-w-md bg-white rounded-xl shadow-lg border border-gray-200 px-6 py-4 flex items-center justify-between gap-4"
                        onClick={e => e.stopPropagation()}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900">
                            确认删除该回测任务？
                          </p>
                          <p className="text-xs text-gray-500 mt-1 truncate">
                            {item.taskId}
                          </p>
                        </div>
                        <div className="shrink-0 flex items-center gap-2">
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              setConfirmTaskId(null);
                            }}
                            className="px-3.5 py-1.5 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                          >
                            取消
                          </button>
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              handleDelete(item.taskId);
                            }}
                            className="px-3.5 py-1.5 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700"
                          >
                            确认删除
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}