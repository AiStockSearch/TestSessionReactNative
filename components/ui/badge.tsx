// Универсальный компонент Badge

import { StyleSheet, View, ViewStyle } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { badgeStyle, useThemedStyles } from '@/shared/lib/styles';

export type BadgeVariant = 'default' | 'error' | 'warning' | 'success';

interface BadgeProps {
  value: string | number;
  variant?: BadgeVariant;
  style?: ViewStyle;
  maxValue?: number;
}

export function Badge({
  value,
  variant = 'default',
  style,
  maxValue = 99,
}: BadgeProps) {
  const themedStyles = useThemedStyles();
  const displayValue =
    typeof value === 'number' && value > maxValue ? `${maxValue}+` : String(value);

  const badgeColors = themedStyles.badge[variant];

  return (
    <View
      style={[
        badgeStyle(variant),
        {
          backgroundColor: badgeColors.backgroundColor,
        },
        style,
      ]}>
      <ThemedText style={[styles.text, { color: '#FFFFFF' }]}>
        {displayValue}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  text: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 12,
  },
});
