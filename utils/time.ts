/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

/**
 * 秒级/毫秒级时间戳 -> datetime-local 值（本地时间）
 * - 10 位按秒处理
 * - 13 位按毫秒处理
 * 输出格式：YYYY-MM-DDTHH:mm
 */
export function tsToDateTimeLocal(ts: number): string {
  if (!ts) return '';
  const ms = ts > 1e12 ? ts : ts * 1000;
  const d = new Date(ms);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

/**
 * datetime-local 值 -> 毫秒级时间戳
 * 输入格式：YYYY-MM-DDTHH:mm（也兼容带秒）
 * 按本地时间解析，避免跨浏览器被当作 UTC
 */
export function dateTimeLocalToTs(value: string): number {
  if (!value) return 0;
  const normalized = value.length === 16 ? `${value}:00` : value;
  const d = new Date(normalized);
  const t = d.getTime();
  return isNaN(t) ? 0 : t;
}

/**
 * 毫秒级时间戳 -> 本地日期时间字符串（YYYY-MM-DD HH:mm:ss）
 * 可选，用于展示
 */
export function tsToDateTimeString(ts: number): string {
  if (!ts) return '';
  const ms = ts > 1e12 ? ts : ts * 1000;
  const d = new Date(ms);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}