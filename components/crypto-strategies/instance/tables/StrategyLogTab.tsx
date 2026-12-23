/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// components/crypto-strategies/instance/tables/StrategyLogTab.tsx
'use client';

import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { StrategyLogDTO, StrategyLogListResp } from '@/types/strategy-instance-response.dto';
import { useStrategyInstance } from '@/hooks/useStrategyInstance';
import { showErrorAlert } from '@/lib/toast';

const PAGE_SIZE = 20;

interface Props {
  strategyId: string;
}

export default function StrategyLogTab({ strategyId }: Props) {
  const { getStrategyLogList } = useStrategyInstance();

  const [items, setItems] = useState<StrategyLogDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const fetchingRef = useRef(false);
  const hasMore = items.length < total;

  const fetchPage = useCallback(
    async (nextPage: number, replace: boolean) => {
      if (fetchingRef.current) return;
      fetchingRef.current = true;
      try {
        if (nextPage === 1) setInitialLoading(true);
        else setLoadingMore(true);

        const resp: StrategyLogListResp = await getStrategyLogList({
          strategyId,
          page: nextPage,
          pageSize: PAGE_SIZE,
        });

        setTotal(resp.total);
        setPage(nextPage);
        setItems((prev) => (replace ? resp.items : [...prev, ...resp.items]));
      } catch (err) {
        showErrorAlert(err instanceof Error ? err.message : '日志加载失败');
        console.error(err);
      } finally {
        setInitialLoading(false);
        setLoadingMore(false);
        fetchingRef.current = false;
      }
    },
    [getStrategyLogList, strategyId]
  );

  useEffect(() => {
    setItems([]);
    setTotal(0);
    setPage(0);
    fetchPage(1, true);
  }, [fetchPage]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || initialLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !loadingMore) {
          fetchPage(page + 1, false);
        }
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchPage, page, hasMore, loadingMore, initialLoading]);

  const toggleExpand = (key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const rowKey = (log: StrategyLogDTO, idx: number) => `${log.strategyId}-${idx}`;

  // 格式化时间，假设后端返回 ISO 时间字符串
  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '-';
    const date = new Date(timeStr);
    if (isNaN(date.getTime())) return timeStr;
    return new Intl.DateTimeFormat('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  };

  return (
    <div className="w-full">
      {/* 汇总条 */}
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="text-xs font-medium text-[#80868b]">
          共 {total} 条日志{items.length > 0 ? `，已加载 ${items.length} 条` : ''}
        </span>
      </div>

      {/* 骨架屏 */}
      {initialLoading && (
        <div className="space-y-3 px-1">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className="h-6 w-24 animate-pulse rounded bg-[#f1f3f4]" />
              <div className="h-6 w-20 animate-pulse rounded bg-[#f1f3f4]" />
              <div className="h-6 flex-1 animate-pulse rounded bg-[#f1f3f4]" />
              <div className="h-6 w-32 animate-pulse rounded bg-[#f1f3f4]" />
            </div>
          ))}
        </div>
      )}

      {/* 空态 */}
      {!initialLoading && items.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-[#5f6368]">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f8f9fa]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </div>
          <span className="text-sm">暂无策略日志记录</span>
        </div>
      )}

      {/* 表格 */}
      {!initialLoading && items.length > 0 && (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-190 border-collapse text-left">
            <thead>
              <tr className="border-b border-[#dadce0] bg-[#f8f9fa] text-xs font-medium text-[#5f6368]">
                <th className="px-4 py-3 font-medium whitespace-nowrap first:rounded-tl-xl">时间</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">交易对</th>
                <th className="px-4 py-3 font-medium">标题</th>
                <th className="px-4 py-3 font-medium text-right whitespace-nowrap last:rounded-tr-xl">操作</th>
              </tr>
            </thead>
            <tbody>
              {items.map((log, idx) => {
                const key = rowKey(log, idx);
                const isOpen = expanded.has(key);
                return (
                  <Fragment key={key}>
                    <tr
                      className="group cursor-pointer border-b border-[#f1f3f4] transition-colors duration-150 hover:bg-[#f8f9fa]"
                      onClick={() => toggleExpand(key)}
                    >
                      <td className="px-4 py-3.5 text-xs text-[#5f6368] whitespace-nowrap tabular-nums">
                        {formatTime(log.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#1f1f1f] whitespace-nowrap">
                        {log.symbol}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-[#1f1f1f] max-w-100 truncate" title={log.title}>
                        {log.title}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpand(key);
                          }}
                          className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b57d0]/40 ${
                            isOpen
                              ? 'bg-[#e8f0fe] text-[#0b57d0]'
                              : 'text-[#5f6368] hover:bg-[#f1f3f4] hover:text-[#1f1f1f]'
                          }`}
                        >
                          {isOpen ? '收起' : '详情'}
                        </button>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="border-b border-[#f1f3f4]">
                        <td colSpan={4} className="p-0">
                          <div className="m-3 rounded-2xl bg-[#f8f9fa] p-5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.02)]">
                            <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-[#444746]">
                              {log.message}
                            </p>
                            {log.extra && (
                              <div className="mt-4">
                                <div className="mb-2 text-xs font-medium text-[#80868b]">附加数据 (Extra)</div>
                                <pre className="max-h-64 overflow-auto rounded-xl border border-[#e8eaed] bg-white p-4 text-xs leading-5 text-[#5f6368]">
                                  {JSON.stringify(log.extra, null, 2)}
                                </pre>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 底部加载 / 到底提示 */}
      {!initialLoading && items.length > 0 && (
        <div ref={sentinelRef} className="flex items-center justify-center py-6">
          {loadingMore ? (
            <span className="flex items-center gap-2 text-xs font-medium text-[#5f6368]">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#e8eaed] border-t-[#0b57d0]" />
              正在加载更多…
            </span>
          ) : hasMore ? (
            <span className="text-xs text-[#9aa0a6]">下滑加载更多</span>
          ) : (
            <span className="text-xs text-[#9aa0a6]">已经到底了</span>
          )}
        </div>
      )}
    </div>
  );
}