// Визуальный индикатор severity

import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { getSeverityColor } from '@/constants/metrics-colors';
import { formatSeverity } from '@/shared/lib/helpers';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface SeverityIndicatorProps {
  severity: number;
  showValue?: boolean;
}

export function SeverityIndicator({
  severity,
  showValue = true,
}: SeverityIndicatorProps) {
  const colorScheme = useColorScheme();
  const color = getSeverityColor(severity, colorScheme);
  const borderColor = useThemeColor({}, 'border');
  const percentage = Math.min((severity / 2) * 100, 100); // Нормализация до 2.0

  return (
    <View style={styles.container}>
      <View style={[styles.barContainer, { backgroundColor: borderColor }]}>
        <View style={[styles.bar, { width: `${percentage}%`, backgroundColor: color }]} />
      </View>
      {showValue && (
        <ThemedText style={[styles.value, { color }]}>
          {formatSeverity(severity)}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  barContainer: {
    flex: 1,
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 3,
  },
  value: {
    fontSize: 12,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'right',
  },
});
