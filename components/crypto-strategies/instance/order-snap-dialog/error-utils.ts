/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { LOG_PREFIX } from "./constants";
import { isRecord } from "./type-guards";

/** 运行时可能带有 status/body/response 等字段的错误形态 */
interface UnknownErrorShape {
  name?: string;
  message?: string;
  status?: number;
  statusCode?: number;
  body?: unknown;
  responseText?: unknown;
  response?: { status?: number; data?: unknown };
  data?: unknown;
}

const toErrorShape = (e: unknown): UnknownErrorShape => {
  if (!isRecord(e)) return { message: String(e) };
  return {
    name: typeof e.name === "string" ? e.name : undefined,
    message: typeof e.message === "string" ? e.message : undefined,
    status: typeof e.status === "number" ? e.status : undefined,
    statusCode: typeof e.statusCode === "number" ? e.statusCode : undefined,
    body: e.body,
    responseText: e.responseText,
    response: isRecord(e.response)
      ? {
          status:
            typeof e.response.status === "number"
              ? e.response.status
              : undefined,
          data: e.response.data,
        }
      : undefined,
    data: e.data,
  };
};

const extractMessage = (parsed: unknown): string | null => {
  if (!isRecord(parsed)) return null;
  if (typeof parsed.message === "string") return parsed.message;
  if (typeof parsed.msg === "string") return parsed.msg;
  if (typeof parsed.error === "string") return parsed.error;
  if (Array.isArray(parsed.errors)) {
    const joined = parsed.errors
      .map((it) => (typeof it === "string" ? it : JSON.stringify(it)))
      .join("; ");
    return joined || null;
  }
  return null;
};

/** 从 HttpError 的 body 里尽量解析出后端错误信息 */
export const resolveErrorMessage = (e: unknown): string => {
  const shape = toErrorShape(e);
  const fallback = shape.message ?? "查询订单快照失败";
  const rawBody =
    shape.body ?? shape.responseText ?? shape.response?.data ?? shape.data;
  if (rawBody === undefined || rawBody === null) return fallback;

  if (typeof rawBody === "string") {
    try {
      const parsed: unknown = JSON.parse(rawBody);
      const msg = extractMessage(parsed);
      return msg ?? (rawBody || fallback);
    } catch {
      return rawBody || fallback;
    }
  }
  return extractMessage(rawBody) ?? fallback;
};

/** 统一打印错误，避免 DevTools 显示 '[object Error]' */
export const logRequestError = (
  label: string,
  meta: Record<string, unknown>,
  e: unknown
) => {
  const shape = toErrorShape(e);
  console.error(`${LOG_PREFIX} ${label}`, {
    ...meta,
    name: shape.name,
    message: shape.message,
    status: shape.status ?? shape.statusCode ?? shape.response?.status,
    body: shape.body ?? shape.responseText ?? shape.response?.data,
  });
  console.error(`${LOG_PREFIX} ${label} raw`, e);
};