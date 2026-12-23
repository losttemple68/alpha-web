/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

/**
 * 从 HttpError.body 中提取可读的错误信息。
 * 兼容三种后端返回格式：
 *   1. FastAPI: { detail: [{ loc, msg, type }, ...] } 或 { detail: "..." }
 *   2. 通用:    { message: "..." }
 *   3. 纯文本:  "some error text"
 */
export function extractErrorMessage(body: unknown, status: number): string {
  // body 可能是对象，也可能是 JSON 字符串
  let parsed: unknown = body;
  if (typeof body === 'string') {
    const text = body.trim();
    if (!text) return `请求错误 ${status}`;
    try {
      parsed = JSON.parse(text);
    } catch {
      // 不是 JSON，直接当文本用
      return text;
    }
  }

  if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;

    // 1. FastAPI: detail
    if ('detail' in obj) {
      const detail = obj.detail;

      // detail 是字符串
      if (typeof detail === 'string') return detail;

      // detail 是数组：[{ loc, msg, type }]
      if (Array.isArray(detail) && detail.length > 0) {
        const messages = detail
          .map((item) => {
            if (item && typeof item === 'object') {
              const it = item as Record<string, unknown>;
              const msg = typeof it.msg === 'string' ? it.msg : '';
              // loc 通常是 ['body', 'email']，去掉第一段 'body'
              const loc = Array.isArray(it.loc) ? it.loc.slice(1).join('.') : '';
              if (loc && msg) return `${loc}: ${msg}`;
              return msg;
            }
            return typeof item === 'string' ? item : '';
          })
          .filter(Boolean);

        if (messages.length > 0) return messages.join('; ');
      }
    }

    // 2. 通用: message
    if ('message' in obj && typeof obj.message === 'string') {
      return obj.message;
    }
  }

  return `请求错误 ${status}`;
}