// API Connector для работы с сессиями

import {
  API_BASE_URL,
  API_ENDPOINTS,
  REQUEST_TIMEOUT_MS,
  RETRY_CONFIG,
} from '@/constants/api';
import type {
  SessionListResponse,
  SessionDetailResponse,
  ApiError,
  RetryConfig,
} from '@/types/api';
import type { SessionListItem, SessionDetail, SessionEvent } from '@/types/session';

// Fetch с таймаутом через AbortController
function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeoutMs?: number } = {},
): Promise<Response> {
  const { timeoutMs = REQUEST_TIMEOUT_MS, ...fetchOptions } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, {
    ...fetchOptions,
    signal: controller.signal,
  }).finally(() => clearTimeout(timeoutId));
}

// Универсальная retry логика с экспоненциальной задержкой (не повторяем при AbortError)
async function retryRequest<T>(
  fn: () => Promise<T>,
  config: RetryConfig = RETRY_CONFIG,
): Promise<T> {
  let lastError: Error | null = null;
  let delay = config.initialDelay;

  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      const isAbort = lastError.name === 'AbortError';

      if (isAbort || attempt === config.maxRetries) {
        throw lastError;
      }

      await new Promise((resolve) => setTimeout(resolve, delay));
      delay = Math.min(delay * config.backoffMultiplier, config.maxDelay);
    }
  }

  throw lastError || new Error('Unknown error');
}

// Валидация и нормализация данных сессии из списка
function normalizeSessionListItem(
  item: Partial<SessionListItem>,
): SessionListItem {
  return {
    id: item.id || '',
    startedAt: item.startedAt ?? 0,
    durationMs: item.durationMs ?? 0,
    entryUrl: item.entryUrl || '',
    lastRoute: item.lastRoute || '',
    eventCount: item.eventCount ?? 0,
    stats: {
      jsErrors: item.stats?.jsErrors ?? 0,
      consoleErrors: item.stats?.consoleErrors ?? 0,
      failedRequests: item.stats?.failedRequests ?? 0,
      pendingRequests: item.stats?.pendingRequests ?? 0,
      p95RequestMs: item.stats?.p95RequestMs ?? 0,
      rageClicks: item.stats?.rageClicks ?? 0,
      deadClicks: item.stats?.deadClicks ?? 0,
    },
    flags: {
      corrupted: item.flags?.corrupted ?? false,
    },
  };
}

/** Нормализует одно событие из API (camelCase/snake_case) в SessionEvent */
function normalizeSessionEvent(raw: Record<string, unknown>): SessionEvent {
  const eventId = raw.eventId ?? raw.event_id;
  const requestId = raw.requestId ?? raw.request_id;
  const data =
    raw.data && typeof raw.data === 'object' && raw.data !== null
      ? (raw.data as Record<string, unknown>)
      : {};
  return {
    eventId: typeof eventId === 'string' ? eventId : '',
    ts: typeof raw.ts === 'number' ? raw.ts : 0,
    type: typeof raw.type === 'string' ? raw.type : '',
    data,
    ...(typeof requestId === 'string' ? { requestId } : {}),
  };
}

// Валидация и нормализация деталей сессии
function normalizeSessionDetail(
  data: Partial<SessionDetailResponse>,
): SessionDetail {
  const rawEvents = Array.isArray(data.events) ? data.events : [];
  const events = rawEvents.map((e) =>
    normalizeSessionEvent(
      e && typeof e === 'object' ? (e as Record<string, unknown>) : {},
    ),
  );
  return {
    id: data.id || '',
    startedAt: data.startedAt ?? 0,
    endedAt: data.endedAt,
    user: {
      id: data.user?.id || 'anon',
      locale: data.user?.locale || 'en-US',
    },
    device: {
      ua: data.device?.ua || '',
      viewport: data.device?.viewport || '',
      os: data.device?.os || '',
    },
    events,
  };
}

// Получение списка сессий
export async function fetchSessionList(
  page: number = 1,
  limit: number = 50,
): Promise<SessionListResponse> {
  return retryRequest(async () => {
    const url = `${API_BASE_URL}${API_ENDPOINTS.SESSION_LIST}?page=${page}&limit=${limit}`;

    const response = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      const error: ApiError = {
        message: `HTTP ${response.status}: ${response.statusText}`,
        status: response.status,
      };
      throw new Error(error.message);
    }

    const data = await response.json();

    // Валидация и нормализация ответа
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid response format');
    }

    return {
      page: data.page ?? page,
      limit: data.limit ?? limit,
      total: data.total ?? 0,
      items: Array.isArray(data.items)
        ? data.items.map(normalizeSessionListItem)
        : [],
    };
  });
}

// Получение деталей сессии
export async function fetchSessionDetail(
  id: string,
): Promise<SessionDetail> {
  return retryRequest(async () => {
    const url = `${API_BASE_URL}${API_ENDPOINTS.SESSION_DETAIL}/${id}`;

    const response = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      const error: ApiError = {
        message: `HTTP ${response.status}: ${response.statusText}`,
        status: response.status,
      };
      throw new Error(error.message);
    }

    const data = await response.json();

    // Валидация и нормализация ответа
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid response format');
    }

    return normalizeSessionDetail(data);
  });
}
