// Система стилей: функции-хелперы для единообразных стилей

import { StyleSheet, Platform } from 'react-native';
import { Colors, getThemeColor } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/**
 * Единая система отступов (базовая единица: 4px)
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/**
 * Базовые стили карточки
 */
export function cardStyle(variant: 'default' | 'elevated' | 'outlined' = 'default') {
  const baseStyle = {
    borderRadius: 12,
    padding: spacing.lg,
    marginVertical: 6,
    marginHorizontal: spacing.lg,
  };

  switch (variant) {
    case 'elevated':
      return {
        ...baseStyle,
        ...Platform.select({
          ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
          },
          android: {
            elevation: 2,
          },
        }),
      };
    case 'outlined':
      return {
        ...baseStyle,
        borderWidth: 1,
      };
    default:
      return {
        ...baseStyle,
        borderWidth: 1,
        ...Platform.select({
          ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
          },
          android: {
            elevation: 1,
          },
        }),
      };
  }
}

/**
 * Стили кнопок
 */
export function buttonStyle(variant: 'primary' | 'secondary' | 'ghost' | 'text' = 'primary') {
  const baseStyle = {
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    minHeight: 44,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };

  switch (variant) {
    case 'primary':
      return baseStyle;
    case 'secondary':
      return {
        ...baseStyle,
        borderWidth: 1,
      };
    case 'ghost':
      return {
        ...baseStyle,
        borderWidth: 1,
      };
    case 'text':
      return {
        paddingVertical: 8,
        paddingHorizontal: spacing.md,
        minHeight: 36,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
      };
    default:
      return baseStyle;
  }
}

/**
 * Стили chips
 */
export function chipStyle(active: boolean = false) {
  return {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 16,
    minHeight: 32,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.sm,
  };
}

/**
 * Стили бейджей
 */
export function badgeStyle(variant: 'default' | 'error' | 'warning' | 'success' = 'default') {
  const baseStyle = {
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    paddingHorizontal: spacing.xs,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };

  return baseStyle;
}

/**
 * Хук для получения стилей с учетом темы
 */
export function useThemedStyles() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  return {
    card: {
      backgroundColor: theme.surface,
      borderColor: theme.border,
    },
    button: {
      primary: {
        backgroundColor: theme.tint,
        borderColor: theme.tint,
      },
      secondary: {
        backgroundColor: theme.elevation,
        borderColor: theme.border,
      },
      ghost: {
        backgroundColor: 'transparent',
        borderColor: theme.border,
      },
      text: {
        backgroundColor: 'transparent',
      },
    },
    chip: {
      default: {
        backgroundColor: theme.chipBackground,
      },
      active: {
        backgroundColor: theme.chipBackgroundActive,
      },
    },
    badge: {
      default: {
        backgroundColor: theme.neutral,
      },
      error: {
        backgroundColor: theme.error,
      },
      warning: {
        backgroundColor: theme.warning,
      },
      success: {
        backgroundColor: theme.success,
      },
    },
    text: {
      primary: theme.text,
      secondary: theme.textSecondary,
      disabled: theme.textDisabled,
      link: theme.tint,
    },
  };
}
