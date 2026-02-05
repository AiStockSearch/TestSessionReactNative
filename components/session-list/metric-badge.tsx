// Badge для отображения метрики с иконкой

import { StyleSheet, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ThemedText } from '@/components/themed-text';
import { getMetricColor, type MetricType } from '@/constants/metrics-colors';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface MetricBadgeProps {
  type: MetricType;
  value: number;
  icon: string;
  label?: string;
}

export function MetricBadge({ type, value, icon, label }: MetricBadgeProps) {
  const colorScheme = useColorScheme();
  const color = getMetricColor(type, value, colorScheme);
  const isCritical = value > 0;

  const metricLabels: Record<string, string> = {
    jsErrors: 'JS ошибки',
    failedRequests: 'Неудачные запросы',
    pendingRequests: 'Ожидающие запросы',
    rageClicks: 'Rage клики',
    deadClicks: 'Dead клики',
  };

  return (
    <View
      style={styles.container}
      accessibilityLabel={`${metricLabels[type] || type}: ${value}`}
      accessibilityRole="text">
      <View style={[styles.badge, { backgroundColor: `${color}15` }]}>
        <MaterialIcons name={icon as any} size={16} color={color} />
        <ThemedText
          style={[
            styles.value,
            { color },
            isCritical && styles.valueCritical,
          ]}>
          {value}
        </ThemedText>
      </View>
      {label && (
        <ThemedText style={styles.label} numberOfLines={1}>
          {label}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginHorizontal: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
    minWidth: 36,
    justifyContent: 'center',
  },
  value: {
    fontSize: 12,
    fontWeight: '600',
  },
  valueCritical: {
    fontWeight: '700',
  },
  label: {
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
});
