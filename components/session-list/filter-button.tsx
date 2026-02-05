// Кнопка фильтров с иконкой и badge

import { StyleSheet, TouchableOpacity, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Haptics from 'expo-haptics';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface FilterButtonProps {
  onPress: () => void;
  activeFiltersCount: number;
}

export function FilterButton({ onPress, activeFiltersCount }: FilterButtonProps) {
  const colorScheme = useColorScheme();
  const iconColor = useThemeColor({}, 'icon');
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const hasActiveFilters = activeFiltersCount > 0;

  const badgeStyle = useAnimatedStyle(() => {
    return {
      opacity: withTiming(hasActiveFilters ? 1 : 0, { duration: 200 }),
      transform: [
        {
          scale: withSpring(hasActiveFilters ? 1 : 0, {
            damping: 15,
            stiffness: 150,
          }),
        },
      ],
    };
  });

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={styles.button}
      activeOpacity={0.7}
      accessibilityLabel="Фильтры"
      accessibilityHint={
        hasActiveFilters
          ? `Активно фильтров: ${activeFiltersCount}`
          : 'Открыть фильтры'
      }>
      <MaterialIcons
        name="filter-list"
        size={24}
        color={hasActiveFilters ? tintColor : iconColor}
      />
      {hasActiveFilters && (
        <Animated.View style={[styles.badge, badgeStyle]}>
          <ThemedText style={styles.badgeText}>
            {activeFiltersCount > 9 ? '9+' : activeFiltersCount}
          </ThemedText>
        </Animated.View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#F44336',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 12,
  },
});
