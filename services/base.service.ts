/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { toCamelCase, toSnakeCase } from "@/utils/case‑convert";
import { tokenStorage } from "./token.storage";

export class HttpError extends Error {
  public readonly status: number;
  public readonly body: unknown;
  constructor(status: number, body: unknown) {
    super(`HTTP error! status: ${status}`);
    this.name = 'HttpError';
    this.status = status;
    this.body = body;
  }
}

export class BusinessError extends Error {
  public readonly code: number;
  public readonly msg: string;
  public readonly body: unknown;
  constructor(code: number, msg: string, body: unknown) {
    super(`Business error! code: ${code}, msg:${msg}`);
    this.name = 'BusinessError';
    this.code = code;
    this.msg = msg;
    this.body = body;
  }
}

export class BaseService {
  protected readonly baseURL = process.env.NEXT_PUBLIC_BASE_URL!;
  protected readonly apiV1 = process.env.NEXT_PUBLIC_API_V1_STR!;
  protected readonly requestUrl = `${this.baseURL}${this.apiV1}`;

  private buildHeaders(needJsonBody: boolean): Record<string, string> {
    const headers: Record<string, string> = {};
    if (needJsonBody) headers["Content-Type"] = "application/json";
    const token = tokenStorage.getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
  }

  private async parseJson(res: Response): Promise<unknown> {
    if (!res.ok) {
      // 先克隆一次，拿到原始文本，避免流被消费
      const rawText = await res.clone().text();
      let errBody: unknown;
      try {
        errBody = JSON.parse(rawText);
      } catch {
        errBody = rawText;
      }
      throw new HttpError(res.status, errBody);
    }

    const raw = await res.json();
    const data = toCamelCase(raw);
    if (typeof data === 'object' && data !== null && 'code' in data) {
      const body = data as { code: number; message: string; data?: unknown };
      if (body.code !== 0) {
        throw new BusinessError(body.code, body.message, data);
      }
      return body.data;
    }
    return data;
  }

  protected async post<T>(path: string, payload?: unknown): Promise<T> {
    const res = await fetch(`${this.requestUrl}${path}`, {
      method: "POST",
      headers: this.buildHeaders(payload !== undefined),
      body: payload !== undefined ? JSON.stringify(toSnakeCase(payload)) : undefined,
    });
    return (await this.parseJson(res)) as T;
  }

  protected async get<T, Q extends object = Record<string, string | number | boolean>> (
      path: string,
      query?: Q
  ): Promise<T> {
      let url = `${this.requestUrl}${path}`;
      if (query && Object.keys(query).length > 0) {
          const params = new URLSearchParams();
          const snakeQuery = toSnakeCase(query) as Record<string, unknown>;
          Object.entries(snakeQuery).forEach(([k, v]) => {
              params.append(k, String(v));
          });
          url += `?${params.toString()}`;
      }
      const res = await fetch(url, {
          method: "GET",
          headers: this.buildHeaders(false),
      });
      return (await this.parseJson(res)) as T;
  }

  protected async put<T>(path: string, payload?: unknown): Promise<T> {
    // 转snake_case之后，打印实际发送的请求体
    const bodyPayload = payload !== undefined ? toSnakeCase(payload) : undefined;
    console.log('[PUT] path=', path, 'toSnakeCase payload=', bodyPayload);

    const res = await fetch(`${this.requestUrl}${path}`, {
      method: "PUT",
      headers: this.buildHeaders(payload !== undefined),
      body: bodyPayload !== undefined ? JSON.stringify(bodyPayload) : undefined,
    });
    return (await this.parseJson(res)) as T;
  }

  protected async delete<T>(path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${this.requestUrl}${path}`, {
      method: "DELETE",
      headers: this.buildHeaders(!!body),
      body: body ? JSON.stringify(toSnakeCase(body)) : undefined,
    });
    return (await this.parseJson(res)) as T;
  }

  protected async patch<T>(path: string, payload?: unknown): Promise<T> {
    const bodyPayload = payload !== undefined ? toSnakeCase(payload) : undefined;
    const url = `${this.requestUrl}${path}`;
    console.log('[API PATCH] url=', url, '原始payload=', payload, 'snake_payload=', bodyPayload);

    const res = await fetch(url, {
      method: "PATCH",
      headers: this.buildHeaders(payload !== undefined),
      body: bodyPayload !== undefined ? JSON.stringify(bodyPayload) : undefined,
    });
    console.log('[API PATCH] response status=', res.status);
    console.log('[API PATCH] response headers=', res);
    const jsonResult = await this.parseJson(res);
    console.log('[API PATCH] response body=', jsonResult);
    return jsonResult as T;
  }

}
