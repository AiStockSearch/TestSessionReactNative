// Универсальный компонент Button

import { StyleSheet, TouchableOpacity, ActivityIndicator, View, ViewStyle } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Haptics from 'expo-haptics';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { buttonStyle, useThemedStyles, spacing } from '@/shared/lib/styles';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'text';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: keyof typeof MaterialIcons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  const themedStyles = useThemedStyles();
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  const baseStyle = buttonStyle(variant);
  const buttonColors = themedStyles.button[variant];
  const isDisabled = disabled || loading;

  const handlePress = () => {
    if (!isDisabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const getTextColor = () => {
    if (isDisabled) return themedStyles.text.disabled;
    if (variant === 'primary') return '#FFFFFF';
    if (variant === 'text') return tintColor;
    return themedStyles.text.primary;
  };

  const getBackgroundColor = () => {
    if (isDisabled) return themedStyles.button.secondary.backgroundColor;
    return buttonColors.backgroundColor;
  };

  const getBorderColor = () => {
    if (isDisabled) return borderColor;
    return buttonColors.borderColor || borderColor;
  };

  return (
    <TouchableOpacity
      style={[
        baseStyle,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          opacity: isDisabled ? 0.5 : 1,
        },
        style,
      ]}
      onPress={handlePress}
      disabled={isDisabled}
      activeOpacity={0.7}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? '#FFFFFF' : tintColor}
        />
      ) : (
        <View style={styles.content}>
          {icon && (
            <MaterialIcons
              name={icon}
              size={18}
              color={getTextColor()}
              style={styles.icon}
            />
          )}
          <ThemedText
            style={[
              styles.text,
              variant === 'primary' && styles.textPrimary,
              variant === 'text' && styles.textLink,
              { color: getTextColor() },
            ]}>
            {title}
          </ThemedText>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  icon: {
    marginRight: 0,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
  textPrimary: {
    color: '#FFFFFF',
  },
  textLink: {
    fontWeight: '500',
  },
});
