// Переиспользуемый компонент Chip

import { StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Haptics from 'expo-haptics';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { chipStyle, useThemedStyles } from '@/shared/lib/styles';

export type ChipVariant = 'default' | 'active' | 'removable';

interface ChipProps {
  label: string;
  onPress?: () => void;
  onRemove?: () => void;
  variant?: ChipVariant;
  icon?: keyof typeof MaterialIcons.glyphMap;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function Chip({
  label,
  onPress,
  onRemove,
  variant = 'default',
  icon,
  style,
  accessibilityLabel,
}: ChipProps) {
  const themedStyles = useThemedStyles();
  const tintColor = useThemeColor({}, 'tint');
  const isActive = variant === 'active';
  const isRemovable = variant === 'removable' || !!onRemove;

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const handleRemove = () => {
    if (onRemove) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onRemove();
    }
  };

  const getBackgroundColor = () => {
    if (isActive) return themedStyles.chip.active.backgroundColor;
    return themedStyles.chip.default.backgroundColor;
  };

  const getTextColor = () => {
    if (isActive) return '#FFFFFF';
    return tintColor;
  };

  const Component = onPress || onRemove ? TouchableOpacity : View;
  const componentProps = onPress || onRemove
    ? {
        onPress: isRemovable && onRemove ? handleRemove : handlePress,
        activeOpacity: 0.7,
        accessibilityLabel: accessibilityLabel || label,
        accessibilityRole: 'button' as const,
      }
    : {};

  return (
    <Component
      style={[
        chipStyle(isActive),
        {
          backgroundColor: getBackgroundColor(),
        },
        style,
      ]}
      {...componentProps}>
      {icon && (
        <MaterialIcons
          name={icon}
          size={16}
          color={getTextColor()}
        />
      )}
      <ThemedText
        style={[
          styles.text,
          {
            color: getTextColor(),
          },
        ]}>
        {label}
      </ThemedText>
      {isRemovable && (
        <MaterialIcons
          name="close"
          size={16}
          color={getTextColor()}
        />
      )}
    </Component>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
