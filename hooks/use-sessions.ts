// Хук для работы со списком сессий

import { useState, useCallback } from 'react';
import { fetchSessionList } from '@/api/session-connector';
import type { SessionListItem } from '@/types/session';

interface UseSessionsState {
  sessions: SessionListItem[];
  loading: boolean;
  error: Error | null;
  hasMore: boolean;
  page: number;
  total: number;
}

export function useSessions() {
  const [state, setState] = useState<UseSessionsState>({
    sessions: [],
    loading: false,
    error: null,
    hasMore: true,
    page: 1,
    total: 0,
  });

  const loadSessions = useCallback(async (page: number = 1, limit: number = 50) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const response = await fetchSessionList(page, limit);

      setState((prev) => {
        const newItems = Array.isArray(response.items) ? response.items : [];
        const prevSessions = Array.isArray(prev.sessions) ? prev.sessions : [];
        return {
          sessions: page === 1 ? newItems : [...prevSessions, ...newItems],
          loading: false,
          error: null,
          hasMore: newItems.length === limit && prevSessions.length + newItems.length < response.total,
          page,
          total: response.total,
        };
      });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error : new Error(String(error)),
      }));
    }
  }, []);

  const loadMore = useCallback(() => {
    if (!state.loading && state.hasMore) {
      loadSessions(state.page + 1);
    }
  }, [state.loading, state.hasMore, state.page, loadSessions]);

  const refresh = useCallback(() => {
    loadSessions(1);
  }, [loadSessions]);

  return {
    ...state,
    loadSessions,
    loadMore,
    refresh,
  };
}
