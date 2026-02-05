// Карточка сессии

import { StyleSheet, TouchableOpacity, View, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useState, useMemo } from 'react';
import { memo } from 'react';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MetricBadge } from '@/components/session-list/metric-badge';
import { SeverityIndicator } from '@/components/session-list/severity-indicator';
import { useThemeColor } from '@/hooks/use-theme-color';
import { calculateSeverity, formatDuration, formatTimestamp } from '@/shared/lib/helpers';
import type { SessionListItem } from '@/types/session';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

interface SessionCardProps {
  session: SessionListItem;
  onPress: () => void;
}

function SessionCardComponent({ session, onPress }: SessionCardProps) {
  if (!session || !session.stats || !session.flags) {
    return null;
  }
  const severity = useMemo(() => calculateSeverity(session), [session]);
  const { stats, flags } = session;
  const isCritical = useMemo(
    () => severity > 1.0 || (flags?.corrupted ?? false),
    [severity, flags?.corrupted],
  );
  const [pressed, setPressed] = useState(false);
  const borderColor = useThemeColor({}, 'border');
  const errorColor = useThemeColor(
    { light: '#F44336', dark: '#EF5350' },
    'error',
  );
  const criticalBackgroundColor = useThemeColor(
    { light: '#FFF5F5', dark: '#2D1F1F' },
    'background',
  );

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: withSpring(pressed ? 0.98 : 1, {
            damping: 15,
            stiffness: 300,
          }),
        },
      ],
    };
  });

  const handlePressIn = () => {
    setPressed(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePressOut = () => {
    setPressed(false);
  };

  const handlePress = () => {
    onPress();
  };

  return (
    <AnimatedTouchable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      style={animatedStyle}
      accessibilityLabel={`Сессия ${session.id}`}
      accessibilityHint="Нажмите для просмотра деталей">
      <ThemedView
        style={[
          styles.card,
          { borderColor },
          isCritical && {
            borderColor: errorColor,
            borderWidth: 2,
            backgroundColor: criticalBackgroundColor,
          },
        ]}>
        <View style={styles.header}>
          <ThemedText type="defaultSemiBold" style={styles.id}>
            {session.id}
          </ThemedText>
          {flags.corrupted && (
            <ThemedView style={styles.corruptedBadge}>
              <ThemedText style={styles.corruptedText}>Повреждено</ThemedText>
            </ThemedView>
          )}
        </View>

        <View style={styles.infoRow}>
          <ThemedText style={styles.infoItem}>
            {formatTimestamp(session.startedAt)}
          </ThemedText>
          <ThemedText style={styles.infoItem}>
            {formatDuration(session.durationMs)}
          </ThemedText>
          <ThemedText style={styles.infoItem}>
            {session.eventCount} событий
          </ThemedText>
        </View>

        <ThemedText
          style={styles.routesLine}
          numberOfLines={1}
          ellipsizeMode="tail">
          Entry: {session.entryUrl} · Last: {session.lastRoute}
        </ThemedText>

        <View style={[styles.metricsContainer, { borderTopColor: borderColor }]}>
          <View style={styles.metricsRow}>
            <MetricBadge
              type="jsErrors"
              value={stats.jsErrors}
              icon="bug-report"
            />
            <MetricBadge
              type="failedRequests"
              value={stats.failedRequests}
              icon="error-outline"
            />
            <MetricBadge
              type="pendingRequests"
              value={stats.pendingRequests}
              icon="hourglass-empty"
            />
            <MetricBadge
              type="rageClicks"
              value={stats.rageClicks}
              icon="touch-app"
            />
            <MetricBadge
              type="deadClicks"
              value={stats.deadClicks}
              icon="mouse"
            />
          </View>
        </View>

        <View style={[styles.severity, { borderTopColor: borderColor }]}>
          <ThemedText style={styles.severityLabel}>Severity:</ThemedText>
          <SeverityIndicator severity={severity} />
        </View>
      </ThemedView>
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 12,
    marginVertical: 6,
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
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
  },
  cardCritical: {
    borderWidth: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  id: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  corruptedBadge: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  corruptedText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  infoItem: {
    fontSize: 12,
    color: '#666',
  },
  routesLine: {
    fontSize: 12,
    marginBottom: 4,
  },
  metricsContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  severity: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  severityLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export const SessionCard = memo(SessionCardComponent, (prevProps, nextProps) => {
  return (
    prevProps.session.id === nextProps.session.id &&
    prevProps.session.stats.jsErrors === nextProps.session.stats.jsErrors &&
    prevProps.session.stats.failedRequests ===
      nextProps.session.stats.failedRequests &&
    prevProps.session.stats.pendingRequests ===
      nextProps.session.stats.pendingRequests &&
    prevProps.session.stats.rageClicks === nextProps.session.stats.rageClicks &&
    prevProps.session.stats.deadClicks === nextProps.session.stats.deadClicks &&
    prevProps.session.flags.corrupted === nextProps.session.flags.corrupted
  );
});
