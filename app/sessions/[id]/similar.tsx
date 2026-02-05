// Экран поиска похожих сессий

import { useEffect, useState, useMemo } from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { Loading } from '@/components/ui/loading';
import { Error as ErrorComponent } from '@/components/ui/error';
import { SimilarityList } from '@/components/session-similarity/similarity-list';
import { useSessionDetail } from '@/hooks/use-session-detail';
import { useSessions } from '@/hooks/use-sessions';
import { fetchSessionDetail } from '@/api/session-connector';
import { normalizeEvents, findSimilarSessions } from '@/shared/lib/helpers';
import type { SessionDetail } from '@/types/session';

const MAX_SESSIONS_TO_LOAD = 20;
const BATCH_SIZE = 5;

export default function SimilarSessionsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { session: targetSession, loading: targetLoading, error: targetError } =
    useSessionDetail(id || null);
  const { sessions: allSessions, loading: sessionsLoading } = useSessions();
  const [threshold] = useState(0.3);
  const [otherSessionsDetails, setOtherSessionsDetails] = useState<
    SessionDetail[]
  >([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const otherIds = useMemo(() => {
    if (!id || !Array.isArray(allSessions) || allSessions.length === 0) return [];
    return allSessions
      .filter((s) => s.id !== id)
      .slice(0, MAX_SESSIONS_TO_LOAD)
      .map((s) => s.id);
  }, [id, allSessions]);

  useEffect(() => {
    if (!targetSession || otherIds.length === 0) {
      setOtherSessionsDetails([]);
      return;
    }

    let cancelled = false;
    setLoadingDetails(true);

    const loadBatch = async (ids: string[]): Promise<SessionDetail[]> => {
      const results = await Promise.allSettled(
        ids.map((sessionId) => fetchSessionDetail(sessionId)),
      );
      return results
        .filter((r): r is PromiseFulfilledResult<SessionDetail> => r.status === 'fulfilled')
        .map((r) => {
          const detail = r.value;
          return {
            ...detail,
            events: normalizeEvents(detail.events),
          };
        });
    };

    (async () => {
      const loaded: SessionDetail[] = [];
      for (let i = 0; i < otherIds.length; i += BATCH_SIZE) {
        if (cancelled) break;
        const batch = otherIds.slice(i, i + BATCH_SIZE);
        const batchResults = await loadBatch(batch);
        loaded.push(...batchResults);
      }
      if (!cancelled) {
        setOtherSessionsDetails(loaded);
      }
      setLoadingDetails(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [targetSession?.id, otherIds.join(',')]);

  const similarSessions = useMemo(() => {
    if (!targetSession || otherSessionsDetails.length === 0) {
      return [];
    }
    return findSimilarSessions(
      targetSession,
      otherSessionsDetails,
      threshold,
    );
  }, [targetSession, otherSessionsDetails, threshold]);

  const handleSessionSelect = (sessionId: string) => {
    router.push(`/sessions/${sessionId}`);
  };

  if (targetLoading || sessionsLoading) {
    return <Loading message="Загрузка данных..." />;
  }

  if (targetError) {
    return <ErrorComponent error={targetError} />;
  }

  if (!targetSession) {
    return <ErrorComponent error="Сессия не найдена" />;
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <ThemedView style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            Похожие сессии
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Поиск сессий, похожих на {targetSession.id}
          </ThemedText>
          <ThemedText style={styles.info}>
            Порог схожести: {(threshold * 100).toFixed(0)}%
          </ThemedText>
          <ThemedText style={styles.note}>
            Примечание: Поиск работает только среди загруженных сессий. Для
            полного поиска необходимо загрузить все сессии.
          </ThemedText>
        </ThemedView>

        {loadingDetails ? (
          <Loading message="Загрузка сессий для сравнения..." />
        ) : (
          <SimilarityList
            similarSessions={similarSessions}
            onSessionSelect={handleSessionSelect}
          />
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 16,
    marginBottom: 16,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 8,
  },
  info: {
    fontSize: 14,
    marginBottom: 8,
  },
  note: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 8,
    padding: 8,
    backgroundColor: '#FFF8E1',
    borderRadius: 4,
  },
});
