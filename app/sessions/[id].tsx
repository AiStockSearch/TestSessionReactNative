// Экран деталей сессии

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  StyleSheet,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { Loading } from '@/components/ui/loading';
import { Error as ErrorComponent } from '@/components/ui/error';
import {
  TimelineHeader,
  renderTimelineEventRow,
} from '@/components/session-details/timeline';
import { EventPanel } from '@/components/session-details/event-panel';
import { PendingRequests } from '@/components/session-details/pending-requests';
import { useSessionDetail } from '@/hooks/use-session-detail';
import { formatTimestamp, formatDuration, categorizeEvent } from '@/shared/lib/helpers';
import type { SessionEvent, EventCategory } from '@/types/session';

const ALL_CATEGORIES: Set<EventCategory> = new Set([
  'Navigation',
  'UI',
  'Network',
  'Errors',
  'Performance',
  'Unknown',
]);

const EVENT_ROW_HEIGHT = 64;

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {
    session,
    events,
    pendingRequests,
    orphanResponses,
    loading,
    error,
    reload,
  } = useSessionDetail(id || null);

  useEffect(() => {
    navigation.setOptions({
      title: session?.id ?? id ?? 'Детали сессии',
    });
  }, [session?.id, id, navigation]);

  const [selectedEventIndex, setSelectedEventIndex] = useState<number | null>(
    null,
  );
  const [eventModalVisible, setEventModalVisible] = useState(false);
  const [enabledCategories, setEnabledCategories] =
    useState<Set<EventCategory>>(ALL_CATEGORIES);

  const handleEventSelect = useCallback((event: SessionEvent, index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedEventIndex(index);
    setEventModalVisible(true);
  }, []);

  const closeEventModal = useCallback(() => {
    setEventModalVisible(false);
  }, []);

  const handleToggleCategory = useCallback((category: EventCategory) => {
    setEnabledCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  }, []);

  const handleFindSimilar = useCallback(() => {
    if (id) router.push(`/sessions/${id}/similar`);
  }, [id, router]);

  const filteredData = useMemo(() => {
    if (!Array.isArray(events)) return [];
    return events
      .map((event, index) => ({ event, originalIndex: index }))
      .filter(({ event }) =>
        enabledCategories.has(categorizeEvent(event)),
      );
  }, [events, enabledCategories]);

  const selectedEvent =
    selectedEventIndex !== null &&
    Array.isArray(events) &&
    selectedEventIndex >= 0 &&
    selectedEventIndex < events.length
      ? events[selectedEventIndex]
      : null;

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: EVENT_ROW_HEIGHT,
      offset: index * EVENT_ROW_HEIGHT,
      index,
    }),
    [],
  );

  const listHeaderComponent = useMemo(() => {
    if (!session) return null;
    return (
      <>
        <ThemedView style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            {session.id}
          </ThemedText>
          <ThemedText style={styles.info}>
            Начало: {formatTimestamp(session.startedAt)}
          </ThemedText>
          {session.endedAt && (
            <ThemedText style={styles.info}>
              Окончание: {formatTimestamp(session.endedAt)}
            </ThemedText>
          )}
          <ThemedText style={styles.info}>
            Длительность:{' '}
            {session.endedAt
              ? formatDuration(session.endedAt - session.startedAt)
              : 'В процессе'}
          </ThemedText>
          <ThemedText style={styles.info}>
            Событий: {Array.isArray(events) ? events.length : 0}
          </ThemedText>
          <ThemedText style={styles.info}>
            Пользователь: {session.user.id} ({session.user.locale})
          </ThemedText>
          <ThemedText style={styles.info}>
            Устройство: {session.device.os} - {session.device.viewport}
          </ThemedText>
        </ThemedView>

        <PendingRequests
          pendingRequests={pendingRequests}
          orphanResponses={orphanResponses}
        />

        <TimelineHeader
          events={events}
          filteredData={filteredData}
          selectedIndex={selectedEventIndex}
          onEventSelect={handleEventSelect}
          enabledCategories={enabledCategories}
          onToggleCategory={handleToggleCategory}
        />

        <TouchableOpacity style={styles.button} onPress={handleFindSimilar}>
          <ThemedText type="link" style={styles.buttonText}>
            Найти похожие сессии
          </ThemedText>
        </TouchableOpacity>
      </>
    );
  }, [
    session,
    events,
    filteredData,
    pendingRequests,
    orphanResponses,
    selectedEventIndex,
    enabledCategories,
    handleEventSelect,
    handleToggleCategory,
    handleFindSimilar,
  ]);

  const listFooterComponent = useMemo(
    () => (
      <View style={styles.footerHint}>
        <ThemedText style={styles.footerHintText}>
          Тап по событию — откроются детали
        </ThemedText>
      </View>
    ),
    [],
  );

  const renderItem = useCallback(
    ({ item }: { item: { event: SessionEvent; originalIndex: number } }) => {
      return renderTimelineEventRow(
        item.event,
        item.originalIndex,
        selectedEventIndex,
        handleEventSelect,
      );
    },
    [selectedEventIndex, handleEventSelect],
  );

  const keyExtractor = useCallback(
    (item: { event: SessionEvent; originalIndex: number }) =>
      `${item.event.eventId}-${item.originalIndex}`,
    [],
  );

  if (loading) {
    return <Loading message="Загрузка деталей сессии..." />;
  }

  if (error) {
    return <ErrorComponent error={error} onRetry={reload} />;
  }

  if (!session) {
    return <ErrorComponent error="Сессия не найдена" />;
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        style={styles.list}
        contentContainerStyle={{ paddingBottom: insets.bottom }}
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemLayout={getItemLayout}
        ListHeaderComponent={listHeaderComponent}
        ListFooterComponent={listFooterComponent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <ThemedText>Нет событий для отображения</ThemedText>
          </View>
        }
      />
      <Modal
        visible={eventModalVisible && selectedEvent !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeEventModal}>
        <ThemedView style={[styles.modalContainer, { paddingTop: insets.top }]}>
          <View style={styles.modalHeader}>
            <ThemedText type="subtitle" style={styles.modalTitle} numberOfLines={1}>
              {selectedEvent?.type ?? 'Event Details'}
            </ThemedText>
            <Pressable
              onPress={closeEventModal}
              style={styles.modalCloseButton}
              accessibilityLabel="Закрыть"
              accessibilityRole="button">
              <ThemedText type="link">Закрыть</ThemedText>
            </Pressable>
          </View>
          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={{
              paddingBottom: insets.bottom + 12,
            }}
            showsVerticalScrollIndicator>
            <EventPanel event={selectedEvent} />
          </ScrollView>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  header: {
    padding: 12,
    marginBottom: 10,
  },
  title: {
    marginBottom: 8,
  },
  info: {
    fontSize: 14,
    marginBottom: 2,
  },
  button: {
    padding: 12,
    alignItems: 'center',
    marginVertical: 10,
  },
  buttonText: {
    fontSize: 16,
  },
  empty: {
    padding: 32,
    alignItems: 'center',
  },
  footerHint: {
    padding: 16,
    alignItems: 'center',
  },
  footerHintText: {
    fontSize: 13,
    opacity: 0.8,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: {
    marginBottom: 0,
  },
  modalCloseButton: {
    padding: 4,
  },
  modalScroll: {
    flex: 1,
  },
});
