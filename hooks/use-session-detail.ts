// Хук для работы с деталями сессии

import { useState, useCallback, useEffect } from 'react';
import { fetchSessionDetail } from '@/api/session-connector';
import {
  normalizeEvents,
  findPendingRequests,
  findOrphanResponses,
} from '@/shared/lib/helpers';
import type { SessionDetail, SessionEvent } from '@/types/session';

interface UseSessionDetailState {
  session: SessionDetail | null;
  events: SessionEvent[];
  pendingRequests: SessionEvent[];
  orphanResponses: SessionEvent[];
  loading: boolean;
  error: Error | null;
}

export function useSessionDetail(sessionId: string | null) {
  const [state, setState] = useState<UseSessionDetailState>({
    session: null,
    events: [],
    pendingRequests: [],
    orphanResponses: [],
    loading: false,
    error: null,
  });

  const loadSessionDetail = useCallback(async (id: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const detail = await fetchSessionDetail(id);
      const normalizedEvents = normalizeEvents(detail.events);
      const pending = findPendingRequests(normalizedEvents);
      const orphan = findOrphanResponses(normalizedEvents);

      setState({
        session: detail,
        events: normalizedEvents,
        pendingRequests: pending,
        orphanResponses: orphan,
        loading: false,
        error: null,
      });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error : new Error(String(error)),
      }));
    }
  }, []);

  useEffect(() => {
    if (sessionId) {
      loadSessionDetail(sessionId);
    }
  }, [sessionId, loadSessionDetail]);

  return {
    ...state,
    reload: () => sessionId && loadSessionDetail(sessionId),
  };
}
