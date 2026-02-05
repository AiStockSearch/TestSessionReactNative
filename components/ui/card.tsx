// Базовый компонент Card

import { StyleSheet, ViewStyle } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { cardStyle, spacing } from '@/shared/lib/styles';

export type CardVariant = 'default' | 'elevated' | 'outlined';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  padding?: number;
  margin?: number;
  style?: ViewStyle;
}

export function Card({
  children,
  variant = 'default',
  padding,
  margin,
  style,
}: CardProps) {
  const borderColor = useThemeColor({}, 'border');
  const backgroundColor = useThemeColor({}, 'surface');
  const baseCardStyle = cardStyle(variant);

  return (
    <ThemedView
      style={[
        baseCardStyle,
        {
          backgroundColor,
          borderColor,
          padding: padding ?? baseCardStyle.padding,
          marginVertical: margin ?? baseCardStyle.marginVertical,
          marginHorizontal: margin ?? baseCardStyle.marginHorizontal,
        },
        style,
      ]}>
      {children}
    </ThemedView>
  );
}
