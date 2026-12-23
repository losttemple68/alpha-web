/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

/**
 * 格式化未实现盈亏，消除 0E-8 这类极小值科学计数法
 * @param val 原始数值
 * @param precision 保留小数位数，默认4
 * @param eps 判定为0的阈值，默认1e-6
 */
export function formatUnrealizedPnl(val: number | string | undefined | null, precision = 4, eps = 1e-6) {
  const n = Number(val ?? 0);
  if (Number.isNaN(n)) return '0';
  if (Math.abs(n) < eps) {
    return '0';
  }
  // 避免科学计数法，toFixed 再去掉末尾多余的0和小数点
  return Number(n.toFixed(precision)).toString();
}
