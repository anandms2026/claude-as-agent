import type { ApiResponse, ErrorResponse } from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function getAuthHeader(): Promise<Record<string, string>> {
  // Token is managed by Supabase auth; read from localStorage in browser contexts.
  if (typeof window === 'undefined') return {};
  const raw = localStorage.getItem('sb-access-token');
  if (!raw) return {};
  return { Authorization: `Bearer ${raw}` };
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<ApiResponse<T>> {
  const authHeader = await getAuthHeader();

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...authHeader,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const json = await response.json().catch(() => null);

  if (!response.ok) {
    const errBody = json as ErrorResponse | null;
    throw new ApiError(
      response.status,
      errBody?.message ?? `Request failed with status ${response.status}`,
      errBody,
    );
  }

  return {
    data: json as T,
    status: response.status,
    ok: true,
  };
}

export const apiService = {
  get<T>(path: string): Promise<ApiResponse<T>> {
    return request<T>('GET', path);
  },

  post<T>(path: string, body: unknown): Promise<ApiResponse<T>> {
    return request<T>('POST', path, body);
  },

  put<T>(path: string, body: unknown): Promise<ApiResponse<T>> {
    return request<T>('PUT', path, body);
  },

  delete<T>(path: string): Promise<ApiResponse<T>> {
    return request<T>('DELETE', path);
  },
};

export { ApiError };
