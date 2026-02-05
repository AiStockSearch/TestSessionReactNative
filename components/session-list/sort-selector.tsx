// Селектор сортировки

import { StyleSheet, TouchableOpacity, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SortOptions } from '@/types/session';

interface SortSelectorProps {
  sort: SortOptions;
  onSortChange: (sort: SortOptions) => void;
}

export function SortSelector({ sort, onSortChange }: SortSelectorProps) {
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const iconColor = useThemeColor({}, 'icon');

  const setField = (field: SortOptions['field']) => {
    if (sort.field === field) {
      // Переключаем направление
      onSortChange({
        ...sort,
        direction: sort.direction === 'asc' ? 'desc' : 'asc',
      });
    } else {
      // Устанавливаем новое поле
      onSortChange({
        field,
        direction: 'desc',
      });
    }
  };

  const isStartedAtActive = sort.field === 'startedAt';
  const isSeverityActive = sort.field === 'severity';

  return (
    <ThemedView style={styles.container}>
      <View style={styles.options}>
        <TouchableOpacity
          style={[
            styles.option,
            isStartedAtActive && styles.optionActive,
          ]}
          onPress={() => setField('startedAt')}
          accessibilityLabel="Сортировка по времени начала"
          accessibilityHint={
            isStartedAtActive
              ? `Текущая сортировка, направление: ${sort.direction === 'asc' ? 'по возрастанию' : 'по убыванию'}`
              : 'Нажмите для сортировки по времени начала'
          }>
          <MaterialIcons
            name="schedule"
            size={18}
            color={isStartedAtActive ? tintColor : iconColor}
          />
          <ThemedText
            style={[
              styles.optionText,
              isStartedAtActive && styles.optionTextActive,
            ]}>
            Время
          </ThemedText>
          {isStartedAtActive && (
            <MaterialIcons
              name={sort.direction === 'asc' ? 'arrow-upward' : 'arrow-downward'}
              size={16}
              color={tintColor}
            />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.option,
            isSeverityActive && styles.optionActive,
          ]}
          onPress={() => setField('severity')}
          accessibilityLabel="Сортировка по severity"
          accessibilityHint={
            isSeverityActive
              ? `Текущая сортировка, направление: ${sort.direction === 'asc' ? 'по возрастанию' : 'по убыванию'}`
              : 'Нажмите для сортировки по severity'
          }>
          <MaterialIcons
            name="trending-up"
            size={18}
            color={isSeverityActive ? tintColor : iconColor}
          />
          <ThemedText
            style={[
              styles.optionText,
              isSeverityActive && styles.optionTextActive,
            ]}>
            Severity
          </ThemedText>
          {isSeverityActive && (
            <MaterialIcons
              name={sort.direction === 'asc' ? 'arrow-upward' : 'arrow-downward'}
              size={16}
              color={tintColor}
            />
          )}
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 8,
  },
  options: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    gap: 6,
    minHeight: 44,
  },
  optionActive: {
    borderColor: '#0a7ea4',
    backgroundColor: '#E6F4FE',
  },
  optionText: {
    fontSize: 14,
  },
  optionTextActive: {
    fontWeight: '600',
    color: '#0a7ea4',
  },
});
