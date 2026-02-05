// Компонент для сворачиваемых секций

import { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, {
  useAnimatedStyle,
  withTiming,
  useSharedValue,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';

interface ExpandableSectionProps {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}

export function ExpandableSection({
  title,
  children,
  defaultExpanded = false,
}: ExpandableSectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const iconColor = useThemeColor({}, 'icon');
  const height = useSharedValue(defaultExpanded ? 1 : 0);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      height: height.value === 1 ? 'auto' : 0,
      opacity: withTiming(height.value, { duration: 200 }),
    };
  });

  const toggle = () => {
    const newExpanded = !expanded;
    setExpanded(newExpanded);
    height.value = withTiming(newExpanded ? 1 : 0, { duration: 200 });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.header}
        onPress={toggle}
        accessibilityLabel={title}
        accessibilityHint={expanded ? 'Свернуть секцию' : 'Развернуть секцию'}
        accessibilityRole="button">
        <ThemedText style={styles.title}>{title}</ThemedText>
        <MaterialIcons
          name={expanded ? 'expand-less' : 'expand-more'}
          size={24}
          color={iconColor}
        />
      </TouchableOpacity>
      {expanded && <View style={styles.content}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    paddingTop: 8,
  },
});
