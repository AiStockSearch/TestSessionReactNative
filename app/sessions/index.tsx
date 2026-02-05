// Экран списка сессий

import { useEffect, useState, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  FlatList,
  RefreshControl,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter, Stack } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { Loading } from '@/components/ui/loading';
import { Error as ErrorComponent } from '@/components/ui/error';
import { SessionCard } from '@/components/session-list/session-card';
import { FiltersModal } from '@/components/session-list/filters-modal';
import { FilterButton } from '@/components/session-list/filter-button';
import { SummaryBar } from '@/components/session-list/summary-bar';
import { QuickFilters } from '@/components/session-list/quick-filters';
import { SortSelector } from '@/components/session-list/sort-selector';
import { useSessions } from '@/hooks/use-sessions';
import { useSessionFilters } from '@/hooks/use-session-filters';
import { useScrollPosition } from '@/hooks/use-scroll-position';
import { DEFAULT_PAGE_SIZE } from '@/constants/api';
import type { SessionListItem, FilterOptions } from '@/types/session';

export default function SessionsListScreen() {
  const router = useRouter();
  const { sessions, loading, error, hasMore, loadSessions, loadMore, refresh } =
    useSessions();
  const { filters, sort, setFilters, setSort, filteredAndSorted } =
    useSessionFilters();
  const { listRef, savePosition, restorePosition } =
    useScrollPosition('sessions-list');

  useFocusEffect(
    useCallback(() => {
      restorePosition();
    }, [restorePosition]),
  );

  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [filtersModalVisible, setFiltersModalVisible] = useState(false);

  useEffect(() => {
    loadSessions(1, DEFAULT_PAGE_SIZE);
    setIsInitialLoad(false);
  }, [loadSessions]);

  const filteredSessions = Array.isArray(sessions) ? filteredAndSorted(sessions) : [];

  const handleSessionPress = (session: SessionListItem) => {
    router.push(`/sessions/${session.id}`);
  };

  const handleEndReached = () => {
    if (hasMore && !loading) {
      loadMore();
    }
  };

  const handleScroll = (event: { nativeEvent: { contentOffset: { y: number } } }) => {
    savePosition(event.nativeEvent.contentOffset.y);
  };

  const activeFiltersCount = useMemo(() => {
    return Object.values(filters).filter(
      (value) => value === true || (typeof value === 'string' && value.length > 0),
    ).length;
  }, [filters]);

  const handleQuickFilter = (filterType: string) => {
    const filterKey = filterType as keyof FilterOptions;
    setFilters({
      ...filters,
      [filterKey]: !filters[filterKey],
    });
  };

  if (isInitialLoad && loading) {
    return <Loading message="Загрузка сессий..." />;
  }

  if (error) {
    return <ErrorComponent error={error} onRetry={refresh} />;
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Сессии',
          headerRight: () => (
            <FilterButton
              onPress={() => setFiltersModalVisible(true)}
              activeFiltersCount={activeFiltersCount}
            />
          ),
        }}
      />
      <SummaryBar
        sessions={filteredSessions}
        onFilterPress={handleQuickFilter}
      />
      <QuickFilters filters={filters} onFiltersChange={setFilters} />
      <SortSelector sort={sort} onSortChange={setSort} />
      <FiltersModal
        visible={filtersModalVisible}
        filters={filters}
        onFiltersChange={setFilters}
        onClose={() => setFiltersModalVisible(false)}
      />
      <FlatList
        ref={listRef}
        data={filteredSessions || []}
        renderItem={({ item }) => (
          <SessionCard session={item} onPress={() => handleSessionPress(item)} />
        )}
        keyExtractor={(item) => item.id}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <ErrorComponent error="Сессии не найдены" />
          </View>
        }
        ListFooterComponent={
          loading && filteredSessions.length > 0 ? (
            <View style={styles.footer}>
              <Loading message="Загрузка..." />
            </View>
          ) : null
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  empty: {
    padding: 32,
  },
  footer: {
    padding: 16,
  },
});
