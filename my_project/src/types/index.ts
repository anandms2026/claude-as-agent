// ── Domain types ──────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  avatarUrl?: string;
  role?: 'admin' | 'member' | 'viewer';
}

export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  /** Unix epoch seconds */
  expiresAt: number;
}

// ── API response envelopes ────────────────────────────────────────────────────

export interface ApiResponse<TData> {
  data: TData;
  status: number;
  ok: boolean;
  message?: string;
}

export interface PaginatedResponse<TItem> {
  items: TItem[];
  total: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ErrorResponse {
  message: string;
  code?: string;
  statusCode?: number;
  details?: Record<string, string[]>;
}
