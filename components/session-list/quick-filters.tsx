// Быстрые фильтры (chips)

import { StyleSheet, TouchableOpacity, View, ScrollView } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { FilterOptions } from '@/types/session';

interface QuickFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
}

const FILTER_CHIPS = [
  { key: 'jsErrors' as const, label: 'JS Errors', icon: 'bug-report' },
  {
    key: 'failedRequests' as const,
    label: 'Failed Requests',
    icon: 'error-outline',
  },
  {
    key: 'pendingRequests' as const,
    label: 'Pending',
    icon: 'hourglass-empty',
  },
  { key: 'rageClicks' as const, label: 'Rage Clicks', icon: 'touch-app' },
  { key: 'deadClicks' as const, label: 'Dead Clicks', icon: 'mouse' },
  { key: 'corrupted' as const, label: 'Corrupted', icon: 'warning' },
] as const;

export function QuickFilters({ filters, onFiltersChange }: QuickFiltersProps) {
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const iconColor = useThemeColor({}, 'icon');

  const activeFilters = FILTER_CHIPS.filter((chip) => filters[chip.key]);

  if (activeFilters.length === 0) {
    return null;
  }

  const removeFilter = (key: keyof FilterOptions) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    onFiltersChange(newFilters);
  };

  const clearAll = () => {
    onFiltersChange({});
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Активные фильтры:</ThemedText>
        <TouchableOpacity
          onPress={clearAll}
          style={styles.clearButton}
          accessibilityLabel="Очистить все фильтры">
          <ThemedText style={styles.clearButtonText}>Очистить все</ThemedText>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsContainer}>
        {activeFilters.map((chip) => (
          <TouchableOpacity
            key={chip.key}
            style={styles.chip}
            onPress={() => removeFilter(chip.key)}
            accessibilityLabel={`Удалить фильтр: ${chip.label}`}>
            <MaterialIcons name={chip.icon as any} size={16} color={tintColor} />
            <ThemedText style={styles.chipText}>{chip.label}</ThemedText>
            <MaterialIcons name="close" size={16} color={tintColor} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  clearButton: {
    paddingVertical: 4,
  },
  clearButtonText: {
    fontSize: 12,
    color: '#0a7ea4',
  },
  chipsContainer: {
    flexDirection: 'row',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#E6F4FE',
    marginRight: 8,
    gap: 6,
    minHeight: 32,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0a7ea4',
  },
});
