import { APIRequestContext, expect } from '@playwright/test';
import type { ZodType } from 'zod';
import { logger } from '../utils/logger';

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

export interface RequestOptions<T> {
  params?: Record<string, string | number | boolean>;
  data?: unknown;
  headers?: Record<string, string>;
  /** Validates and types the body when set. */
  schema?: ZodType<T>;
  /** Asserts the status equals this when set. */
  expectStatus?: number;
}

export interface ApiResult<T> {
  status: number;
  ok: boolean;
  data: T;
  headers: Record<string, string>;
}

interface AuthContext {
  apiKey?: string;
  token?: string;
}

/** Wrapper around Playwright's APIRequestContext. Immutable auth — `withToken` returns a new client. */
export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly auth: AuthContext = {},
  ) {}

  withToken(token: string): ApiClient {
    return new ApiClient(this.request, { ...this.auth, token });
  }

  private buildHeaders(extra?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json', ...extra };
    if (this.auth.apiKey) headers['x-api-key'] = this.auth.apiKey;
    if (this.auth.token) headers['Authorization'] = `Bearer ${this.auth.token}`;
    return headers;
  }

  get<T = unknown>(url: string, options: RequestOptions<T> = {}): Promise<ApiResult<T>> {
    return this.send('get', url, options);
  }

  post<T = unknown>(url: string, options: RequestOptions<T> = {}): Promise<ApiResult<T>> {
    return this.send('post', url, options);
  }

  put<T = unknown>(url: string, options: RequestOptions<T> = {}): Promise<ApiResult<T>> {
    return this.send('put', url, options);
  }

  patch<T = unknown>(url: string, options: RequestOptions<T> = {}): Promise<ApiResult<T>> {
    return this.send('patch', url, options);
  }

  delete<T = unknown>(url: string, options: RequestOptions<T> = {}): Promise<ApiResult<T>> {
    return this.send('delete', url, options);
  }

  private async send<T>(
    method: HttpMethod,
    url: string,
    options: RequestOptions<T>,
  ): Promise<ApiResult<T>> {
    const headers = this.buildHeaders(options.headers);
    const requestOptions = { headers, params: options.params, data: options.data };
    logger.debug(`API ${method.toUpperCase()} ${url}`, { params: options.params });

    const response = await this.dispatch(method, url, requestOptions);
    const status = response.status();
    const text = await response.text();

    let body: unknown;
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        body = text;
      }
    }
    logger.debug(`API ${method.toUpperCase()} ${url} -> ${status}`, { body });

    if (options.expectStatus !== undefined) {
      expect(
        status,
        `${method.toUpperCase()} ${url} expected ${options.expectStatus} but got ${status}. Body: ${text}`,
      ).toBe(options.expectStatus);
    }

    const data = (options.schema ? options.schema.parse(body) : (body as T)) as T;
    return { status, ok: response.ok(), data, headers: response.headers() };
  }

  private dispatch(
    method: HttpMethod,
    url: string,
    options: {
      headers: Record<string, string>;
      params?: Record<string, string | number | boolean>;
      data?: unknown;
    },
  ) {
    switch (method) {
      case 'get':
        return this.request.get(url, options);
      case 'post':
        return this.request.post(url, options);
      case 'put':
        return this.request.put(url, options);
      case 'patch':
        return this.request.patch(url, options);
      case 'delete':
        return this.request.delete(url, options);
    }
  }
}
