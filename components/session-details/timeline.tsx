// Таймлайн событий: заголовок и отрисовка строки для использования с FlatList

import { useMemo } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  categorizeEvent,
  groupEventsByCategory,
  findNextErrorInFiltered,
  findNextFailedRequestInFiltered,
  findNextPendingRequestInFiltered,
  formatTimestamp,
  type FilteredEventItem,
} from '@/shared/lib/helpers';
import type { SessionEvent, EventCategory } from '@/types/session';

export const CATEGORY_COLORS: Record<EventCategory, string> = {
  Navigation: '#4A90E2',
  UI: '#50C878',
  Network: '#FFA500',
  Errors: '#FF6B6B',
  Performance: '#9B59B6',
  Unknown: '#95A5A6',
};

export interface TimelineHeaderProps {
  events: SessionEvent[];
  filteredData: FilteredEventItem[];
  selectedIndex: number | null;
  onEventSelect: (event: SessionEvent, index: number) => void;
  enabledCategories: Set<EventCategory>;
  onToggleCategory: (category: EventCategory) => void;
}

export function TimelineHeader({
  events,
  filteredData,
  selectedIndex,
  onEventSelect,
  enabledCategories,
  onToggleCategory,
}: TimelineHeaderProps) {
  const grouped = useMemo(() => groupEventsByCategory(events), [events]);

  const nextStatus = useMemo(() => {
    if (selectedIndex === null || filteredData.length === 0) {
      return { error: null, failed: null, pending: null };
    }
    return {
      error: findNextErrorInFiltered(filteredData, selectedIndex),
      failed: findNextFailedRequestInFiltered(filteredData, selectedIndex),
      pending: findNextPendingRequestInFiltered(
        filteredData,
        selectedIndex,
        events,
      ),
    };
  }, [events, filteredData, selectedIndex]);

  const handleNextError = () => {
    if (selectedIndex === null) return;
    const nextIndex = findNextErrorInFiltered(filteredData, selectedIndex);
    if (
      nextIndex !== null &&
      Array.isArray(events) &&
      nextIndex >= 0 &&
      nextIndex < events.length
    ) {
      onEventSelect(events[nextIndex], nextIndex);
    }
  };

  const handleNextFailedRequest = () => {
    if (selectedIndex === null) return;
    const nextIndex = findNextFailedRequestInFiltered(
      filteredData,
      selectedIndex,
    );
    if (
      nextIndex !== null &&
      Array.isArray(events) &&
      nextIndex >= 0 &&
      nextIndex < events.length
    ) {
      onEventSelect(events[nextIndex], nextIndex);
    }
  };

  const handleNextPendingRequest = () => {
    if (selectedIndex === null) return;
    const nextIndex = findNextPendingRequestInFiltered(
      filteredData,
      selectedIndex,
      events,
    );
    if (
      nextIndex !== null &&
      Array.isArray(events) &&
      nextIndex >= 0 &&
      nextIndex < events.length
    ) {
      onEventSelect(events[nextIndex], nextIndex);
    }
  };

  const hasNextError = nextStatus.error !== null;
  const hasNextFailed = nextStatus.failed !== null;
  const hasNextPending = nextStatus.pending !== null;

  return (
    <ThemedView style={styles.headerContainer}>
      <ThemedText style={styles.title}>
        Таймлайн событий
      </ThemedText>
      <ThemedText style={styles.tapHint}>
        Тап по строке — детали внизу
      </ThemedText>

      <View style={styles.categoryFilters}>
        {(Object.keys(grouped) as EventCategory[]).map((category) => {
          const enabled = enabledCategories.has(category);
          return (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryFilter,
                {
                  backgroundColor: enabled
                    ? CATEGORY_COLORS[category]
                    : '#E0E0E0',
                },
              ]}
              onPress={() => onToggleCategory(category)}>
              <ThemedText
                style={[
                  styles.categoryFilterText,
                  !enabled && styles.categoryFilterTextDisabled,
                ]}>
                {category}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.navigation}>
        <TouchableOpacity
          style={[styles.navButton, !hasNextError && styles.navButtonDisabled]}
          onPress={handleNextError}
          disabled={!hasNextError}
          accessibilityLabel={
            hasNextError ? 'Следующая ошибка' : 'Следующая ошибка, нет'
          }
          accessibilityState={{ disabled: !hasNextError }}>
          <ThemedText
            style={[
              styles.navButtonText,
              !hasNextError && styles.navButtonTextDisabled,
            ]}>
            Следующая ошибка
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navButton, !hasNextFailed && styles.navButtonDisabled]}
          onPress={handleNextFailedRequest}
          disabled={!hasNextFailed}
          accessibilityLabel={
            hasNextFailed
              ? 'Следующий failed request'
              : 'Следующий failed request, нет'
          }
          accessibilityState={{ disabled: !hasNextFailed }}>
          <ThemedText
            style={[
              styles.navButtonText,
              !hasNextFailed && styles.navButtonTextDisabled,
            ]}>
            Следующий failed request
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.navButton,
            !hasNextPending && styles.navButtonDisabled,
          ]}
          onPress={handleNextPendingRequest}
          disabled={!hasNextPending}
          accessibilityLabel={
            hasNextPending
              ? 'Следующий pending request'
              : 'Следующий pending request, нет'
          }
          accessibilityState={{ disabled: !hasNextPending }}>
          <ThemedText
            style={[
              styles.navButtonText,
              !hasNextPending && styles.navButtonTextDisabled,
            ]}>
            Следующий pending request
          </ThemedText>
        </TouchableOpacity>
      </View>

      <ThemedText style={styles.nextHint}>
        {selectedIndex === null
          ? 'Выберите событие в таймлайне'
          : `След. ошибка: ${nextStatus.error !== null ? 'есть' : 'нет'}, failed: ${nextStatus.failed !== null ? 'есть' : 'нет'}, pending: ${nextStatus.pending !== null ? 'есть' : 'нет'}`}
      </ThemedText>
    </ThemedView>
  );
}

export function renderTimelineEventRow(
  event: SessionEvent,
  originalIndex: number,
  selectedIndex: number | null,
  onEventSelect: (event: SessionEvent, index: number) => void,
) {
  const category = categorizeEvent(event);
  const isSelected = selectedIndex === originalIndex;
  const color = CATEGORY_COLORS[category];

  const timeStr = formatTimestamp(event.ts);
  const accessibilityLabel = `${event.type}, ${timeStr}`;

  return (
    <TouchableOpacity
      style={[styles.eventItem, isSelected && styles.eventItemSelected]}
      onPress={() => onEventSelect(event, originalIndex)}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Показывает детали события внизу экрана"
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}>
      <View style={[styles.eventColorBar, { backgroundColor: color }]} />
      <View style={styles.eventContent}>
        <ThemedText style={styles.eventType}>{event.type}</ThemedText>
        <ThemedText style={styles.eventTime}>{timeStr}</ThemedText>
        {event.requestId && (
          <ThemedText style={styles.eventRequestId}>
            Request ID: {event.requestId}
          </ThemedText>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    padding: 10,
    paddingBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  tapHint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  categoryFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
    gap: 6,
  },
  categoryFilter: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  categoryFilterText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  categoryFilterTextDisabled: {
    color: '#666',
  },
  navigation: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
    gap: 6,
  },
  nextHint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  navButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: '#E0E0E0',
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  navButtonText: {
    fontSize: 11,
  },
  navButtonTextDisabled: {
    color: '#999',
  },
  eventItem: {
    flexDirection: 'row',
    padding: 8,
    marginBottom: 4,
    marginHorizontal: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  eventItemSelected: {
    borderColor: '#0a7ea4',
    borderWidth: 2,
    backgroundColor: '#E6F4FE',
  },
  eventColorBar: {
    width: 4,
    marginRight: 8,
    borderRadius: 2,
  },
  eventContent: {
    flex: 1,
  },
  eventType: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  eventTime: {
    fontSize: 12,
    marginBottom: 2,
  },
  eventRequestId: {
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: 2,
  },
});
