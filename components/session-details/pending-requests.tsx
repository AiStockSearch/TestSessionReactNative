// Компонент для отображения pending requests

import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { formatTimestamp } from '@/shared/lib/helpers';
import type { SessionEvent } from '@/types/session';

interface PendingRequestsProps {
  pendingRequests: SessionEvent[];
  orphanResponses?: SessionEvent[];
}

export function PendingRequests({
  pendingRequests,
  orphanResponses = [],
}: PendingRequestsProps) {
  const safePendingRequests = Array.isArray(pendingRequests) ? pendingRequests : [];
  const safeOrphanResponses = Array.isArray(orphanResponses) ? orphanResponses : [];
  const hasPending = safePendingRequests.length > 0;
  const hasOrphans = safeOrphanResponses.length > 0;

  if (!hasPending && !hasOrphans) {
    return null;
  }

  return (
    <>
      {hasPending && (
        <ThemedView style={styles.container}>
          <ThemedText style={styles.title}>
            Pending Requests ({safePendingRequests.length})
          </ThemedText>
          {safePendingRequests.map((request, index) => (
            <ThemedView key={`${request.eventId}-${index}`} style={styles.request}>
              <ThemedText style={styles.requestType}>{request.type}</ThemedText>
              <ThemedText style={styles.requestTime}>
                {formatTimestamp(request.ts)}
              </ThemedText>
              {request.requestId ? (
                <ThemedText style={styles.requestId}>
                  Request ID: {request.requestId}
                </ThemedText>
              ) : (
                <ThemedView style={styles.anomalyBadge}>
                  <ThemedText style={styles.anomalyText}>
                    Аномалия: нет requestId
                  </ThemedText>
                </ThemedView>
              )}
            </ThemedView>
          ))}
        </ThemedView>
      )}

      {hasOrphans && (
        <ThemedView style={[styles.container, styles.orphanContainer]}>
          <ThemedText style={styles.orphanTitle}>
            Response без request — аномалии ({safeOrphanResponses.length})
          </ThemedText>
          {safeOrphanResponses.map((event, index) => (
            <ThemedView key={`orphan-${event.eventId}-${index}`} style={styles.request}>
              <ThemedText style={styles.requestType}>{event.type}</ThemedText>
              <ThemedText style={styles.requestTime}>
                {formatTimestamp(event.ts)}
              </ThemedText>
              <ThemedView style={styles.anomalyBadge}>
                <ThemedText style={styles.anomalyText}>
                  Аномалия: response без request
                </ThemedText>
              </ThemedView>
              {event.requestId && (
                <ThemedText style={styles.requestId}>
                  Request ID: {event.requestId}
                </ThemedText>
              )}
            </ThemedView>
          ))}
        </ThemedView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#FFA500',
    borderRadius: 8,
    backgroundColor: '#FFF8E1',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    color: '#FF6B00',
  },
  request: {
    padding: 8,
    marginBottom: 4,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FFA500',
  },
  requestType: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  requestTime: {
    fontSize: 12,
    marginBottom: 2,
  },
  requestId: {
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: 2,
  },
  anomalyBadge: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 2,
  },
  anomalyText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  orphanContainer: {
    borderColor: '#F44336',
    backgroundColor: '#FFEBEE',
  },
  orphanTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    color: '#C62828',
  },
});
