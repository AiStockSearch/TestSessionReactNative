// Константы API

export const API_BASE_URL = 'http://81.163.27.191:8000';

/** Таймаут одного запроса (мс). По истечении запрос отменяется. */
export const REQUEST_TIMEOUT_MS = 15000;

export const API_ENDPOINTS = {
  SESSION_LIST: '/session/list',
  SESSION_DETAIL: '/session',
} as const;

export const RETRY_CONFIG = {
  maxRetries: 3,
  initialDelay: 1000, // 1 секунда
  maxDelay: 10000, // 10 секунд
  backoffMultiplier: 2,
} as const;

export const DEFAULT_PAGE_SIZE = 50;
