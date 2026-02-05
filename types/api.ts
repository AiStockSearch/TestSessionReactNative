// Типы для API ответов

import type { SessionListItem, SessionDetail } from './session';

export interface SessionListResponse {
  page: number;
  limit: number;
  total: number;
  items: SessionListItem[];
}

export type SessionDetailResponse = SessionDetail;

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

export interface RetryConfig {
  maxRetries: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}
