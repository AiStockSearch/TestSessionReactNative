// Утилиты для обработки событий

import type { SessionEvent, EventCategory } from '@/types/session';

/**
 * Категоризирует событие по типу
 */
export function categorizeEvent(event: SessionEvent): EventCategory {
  const type = event.type.toLowerCase();

  if (type.startsWith('nav.')) {
    return 'Navigation';
  }
  if (type.startsWith('ui.')) {
    return 'UI';
  }
  if (type.startsWith('net.')) {
    return 'Network';
  }
  if (type.startsWith('error.') || type.startsWith('console.')) {
    return 'Errors';
  }
  if (type.startsWith('perf.')) {
    return 'Performance';
  }

  return 'Unknown';
}

/**
 * Нормализует и сортирует события по времени
 * Обеспечивает стабильный порядок для событий с одинаковыми ts
 */
export function normalizeEvents(events: SessionEvent[]): SessionEvent[] {
  if (!Array.isArray(events)) return [];
  return [...events]
    .map((event, index) => ({
      ...event,
      // Добавляем индекс для стабильной сортировки при одинаковых ts
      _sortIndex: index,
    }))
    .sort((a, b) => {
      // Сначала по времени
      if (a.ts !== b.ts) {
        return a.ts - b.ts;
      }
      // Затем по индексу для стабильности
      return (a as SessionEvent & { _sortIndex: number })._sortIndex -
        (b as SessionEvent & { _sortIndex: number })._sortIndex;
    })
    .map(({ _sortIndex, ...event }) => event);
}

/**
 * Группирует события по категориям
 */
export function groupEventsByCategory(
  events: SessionEvent[],
): Record<EventCategory, SessionEvent[]> {
  const grouped: Record<EventCategory, SessionEvent[]> = {
    Navigation: [],
    UI: [],
    Network: [],
    Errors: [],
    Performance: [],
    Unknown: [],
  };

  if (!Array.isArray(events)) return grouped;

  events.forEach((event) => {
    const category = categorizeEvent(event);
    grouped[category].push(event);
  });

  return grouped;
}

/**
 * Находит pending requests (request без завершения)
 */
export function findPendingRequests(events: SessionEvent[]): SessionEvent[] {
  if (!Array.isArray(events)) return [];
  const requests = new Map<string, SessionEvent>();
  const pending: SessionEvent[] = [];

  // Проходим по событиям и отслеживаем requests
  events.forEach((event) => {
    const type = event.type.toLowerCase();
    const requestId = event.requestId;

    if (type.startsWith('net.request') && requestId) {
      requests.set(requestId, event);
    } else if (
      (type.startsWith('net.response') ||
        type.startsWith('net.error') ||
        type.startsWith('net.abort')) &&
      requestId
    ) {
      // Запрос завершен
      requests.delete(requestId);
    }
  });

  // Все оставшиеся requests - pending
  requests.forEach((request) => {
    pending.push(request);
  });

  // Также находим requests без requestId как аномалии
  events.forEach((event) => {
    const type = event.type.toLowerCase();
    if (
      type.startsWith('net.request') &&
      !event.requestId &&
      !pending.includes(event)
    ) {
      pending.push(event);
    }
  });

  return pending;
}

/**
 * Находит response/error/abort без соответствующего request (аномалии)
 */
export function findOrphanResponses(events: SessionEvent[]): SessionEvent[] {
  if (!Array.isArray(events)) return [];
  const requestIds = new Set<string>();
  events.forEach((event) => {
    const type = event.type.toLowerCase();
    if (type.startsWith('net.request') && event.requestId) {
      requestIds.add(event.requestId);
    }
  });

  const orphan: SessionEvent[] = [];
  events.forEach((event) => {
    const type = event.type.toLowerCase();
    if (
      type.startsWith('net.response') ||
      type.startsWith('net.error') ||
      type.startsWith('net.abort')
    ) {
      if (!event.requestId || !requestIds.has(event.requestId)) {
        orphan.push(event);
      }
    }
  });
  return orphan;
}

/**
 * Находит следующую ошибку относительно текущего индекса
 */
export function findNextError(
  events: SessionEvent[],
  currentIndex: number,
): number | null {
  if (!Array.isArray(events) || currentIndex < 0 || currentIndex >= events.length) return null;
  for (let i = currentIndex + 1; i < events.length; i++) {
    const category = categorizeEvent(events[i]);
    if (category === 'Errors') {
      return i;
    }
  }
  return null;
}

/**
 * Находит следующий failed request относительно текущего индекса
 */
export function findNextFailedRequest(
  events: SessionEvent[],
  currentIndex: number,
): number | null {
  if (!Array.isArray(events) || currentIndex < 0 || currentIndex >= events.length) return null;
  for (let i = currentIndex + 1; i < events.length; i++) {
    const event = events[i];
    const type = event.type.toLowerCase();
    if (type.startsWith('net.error') || type.startsWith('net.failed')) {
      return i;
    }
  }
  return null;
}

/**
 * Находит следующий pending request относительно текущего индекса
 */
export function findNextPendingRequest(
  events: SessionEvent[],
  currentIndex: number,
): number | null {
  if (!Array.isArray(events) || currentIndex < 0 || currentIndex >= events.length) return null;
  const pending = findPendingRequests(events);
  const pendingIds = new Set(pending.map((e) => e.eventId));

  for (let i = currentIndex + 1; i < events.length; i++) {
    if (pendingIds.has(events[i].eventId)) {
      return i;
    }
  }
  return null;
}

export type FilteredEventItem = { event: SessionEvent; originalIndex: number };

/**
 * Следующая ошибка среди отображаемых (отфильтрованных) событий
 */
export function findNextErrorInFiltered(
  filteredData: FilteredEventItem[],
  selectedOriginalIndex: number,
): number | null {
  if (!Array.isArray(filteredData)) return null;
  const pos = filteredData.findIndex(
    (item) => item.originalIndex === selectedOriginalIndex,
  );
  if (pos === -1) return null;
  for (let i = pos + 1; i < filteredData.length; i++) {
    if (categorizeEvent(filteredData[i].event) === 'Errors') {
      return filteredData[i].originalIndex;
    }
  }
  return null;
}

/**
 * Следующий failed request среди отображаемых событий
 */
export function findNextFailedRequestInFiltered(
  filteredData: FilteredEventItem[],
  selectedOriginalIndex: number,
): number | null {
  if (!Array.isArray(filteredData)) return null;
  const pos = filteredData.findIndex(
    (item) => item.originalIndex === selectedOriginalIndex,
  );
  if (pos === -1) return null;
  for (let i = pos + 1; i < filteredData.length; i++) {
    const type = filteredData[i].event.type.toLowerCase();
    if (type.startsWith('net.error') || type.startsWith('net.failed')) {
      return filteredData[i].originalIndex;
    }
  }
  return null;
}

/**
 * Следующий pending request среди отображаемых событий
 */
export function findNextPendingRequestInFiltered(
  filteredData: FilteredEventItem[],
  selectedOriginalIndex: number,
  events: SessionEvent[],
): number | null {
  if (!Array.isArray(filteredData)) return null;
  const pending = findPendingRequests(events);
  const pendingIds = new Set(pending.map((e) => e.eventId));
  const pos = filteredData.findIndex(
    (item) => item.originalIndex === selectedOriginalIndex,
  );
  if (pos === -1) return null;
  for (let i = pos + 1; i < filteredData.length; i++) {
    if (pendingIds.has(filteredData[i].event.eventId)) {
      return filteredData[i].originalIndex;
    }
  }
  return null;
}
