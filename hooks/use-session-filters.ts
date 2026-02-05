// Хук для фильтрации и сортировки сессий

import { useCallback, useMemo } from 'react';
import { calculateSeverity } from '@/shared/lib/helpers';
import { usePersistedState } from '@/hooks/use-persisted-state';
import type {
  SessionListItem,
  FilterOptions,
  SortOptions,
} from '@/types/session';

export function useSessionFilters() {
  const [filters, setFilters] = usePersistedState<FilterOptions>('filters', {});
  const [sort, setSort] = usePersistedState<SortOptions>('sort', {
    field: 'startedAt',
    direction: 'desc',
  });

  const applyFilters = useCallback(
    (sessions: SessionListItem[]): SessionListItem[] => {
      if (!Array.isArray(sessions)) return [];
      return sessions.filter((session) => {
        // Фильтр по jsErrors
        if (filters.jsErrors && session.stats.jsErrors === 0) {
          return false;
        }

        // Фильтр по failedRequests
        if (filters.failedRequests && session.stats.failedRequests === 0) {
          return false;
        }

        // Фильтр по pendingRequests
        if (filters.pendingRequests && session.stats.pendingRequests === 0) {
          return false;
        }

        // Фильтр по rageClicks
        if (filters.rageClicks && session.stats.rageClicks === 0) {
          return false;
        }

        // Фильтр по deadClicks
        if (filters.deadClicks && session.stats.deadClicks === 0) {
          return false;
        }

        // Фильтр по corrupted
        if (filters.corrupted && !session.flags.corrupted) {
          return false;
        }

        // Фильтр по route search
        if (filters.routeSearch) {
          const searchText = filters.routeSearch.toLowerCase();
          const entryMatch = session.entryUrl.toLowerCase().includes(searchText);
          const lastRouteMatch = session.lastRoute.toLowerCase().includes(searchText);

          if (filters.routeSearchRegex) {
            try {
              const regex = new RegExp(filters.routeSearch, 'i');
              const entryRegexMatch = regex.test(session.entryUrl);
              const lastRouteRegexMatch = regex.test(session.lastRoute);
              if (!entryRegexMatch && !lastRouteRegexMatch) {
                return false;
              }
            } catch {
              // Если regex невалидный, используем обычный поиск
              if (!entryMatch && !lastRouteMatch) {
                return false;
              }
            }
          } else {
            if (!entryMatch && !lastRouteMatch) {
              return false;
            }
          }
        }

        return true;
      });
    },
    [filters],
  );

  const applySort = useCallback(
    (sessions: SessionListItem[]): SessionListItem[] => {
      if (!Array.isArray(sessions)) return [];
      const sorted = [...sessions].sort((a, b) => {
        if (sort.field === 'startedAt') {
          return sort.direction === 'asc'
            ? a.startedAt - b.startedAt
            : b.startedAt - a.startedAt;
        }

        if (sort.field === 'severity') {
          const severityA = calculateSeverity(a);
          const severityB = calculateSeverity(b);
          return sort.direction === 'asc'
            ? severityA - severityB
            : severityB - severityA;
        }

        return 0;
      });

      return sorted;
    },
    [sort],
  );

  const filteredAndSorted = useMemo(
    () => (sessions: SessionListItem[]) => {
      const filtered = applyFilters(sessions);
      return applySort(filtered);
    },
    [applyFilters, applySort],
  );

  return {
    filters,
    sort,
    setFilters,
    setSort,
    applyFilters,
    applySort,
    filteredAndSorted,
  };
}
