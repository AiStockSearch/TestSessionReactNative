// Summary bar с общей статистикой

import { useMemo, memo } from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { calculateSeverity } from '@/shared/lib/helpers';
import type { SessionListItem } from '@/types/session';

interface SummaryBarProps {
  sessions: SessionListItem[];
  onFilterPress?: (filterType: string) => void;
}

function SummaryBarComponent({ sessions, onFilterPress }: SummaryBarProps) {
  const stats = useMemo(() => {
    if (!Array.isArray(sessions)) {
      return {
        total: 0,
        pending: 0,
        rageClicks: 0,
        deadClicks: 0,
        avgSeverity: 0,
      };
    }
    const total = sessions.length;
    let pending = 0;
    let rageClicks = 0;
    let deadClicks = 0;
    let totalSeverity = 0;

    sessions.forEach((session) => {
      pending += session.stats.pendingRequests;
      rageClicks += session.stats.rageClicks;
      deadClicks += session.stats.deadClicks;
      totalSeverity += calculateSeverity(session);
    });

    const avgSeverity = total > 0 ? totalSeverity / total : 0;

    return {
      total,
      pending,
      rageClicks,
      deadClicks,
      avgSeverity,
    };
  }, [sessions]);

  const handlePress = (filterType: string) => {
    if (onFilterPress) {
      onFilterPress(filterType);
    }
  };

  const borderColor = useThemeColor({}, 'border');

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.row, { borderBottomColor: borderColor }]}>
        <View style={styles.statItem}>
          <ThemedText style={styles.statLabel}>Всего:</ThemedText>
          <ThemedText style={styles.statValue}>{stats.total}</ThemedText>
        </View>

        {stats.pending > 0 && (
          <TouchableOpacity
            style={styles.statItem}
            onPress={() => handlePress('pendingRequests')}
            accessibilityLabel={`Pending: ${stats.pending}`}>
            <ThemedText style={[styles.statLabel, styles.statLabelWarning]}>
              Pending:
            </ThemedText>
            <ThemedText style={[styles.statValue, styles.statValueWarning]}>
              {stats.pending}
            </ThemedText>
          </TouchableOpacity>
        )}

        {stats.rageClicks > 0 && (
          <TouchableOpacity
            style={styles.statItem}
            onPress={() => handlePress('rageClicks')}
            accessibilityLabel={`Rage Clicks: ${stats.rageClicks}`}>
            <ThemedText style={styles.statLabel}>Rage:</ThemedText>
            <ThemedText style={styles.statValue}>{stats.rageClicks}</ThemedText>
          </TouchableOpacity>
        )}

        {stats.deadClicks > 0 && (
          <TouchableOpacity
            style={styles.statItem}
            onPress={() => handlePress('deadClicks')}
            accessibilityLabel={`Dead Clicks: ${stats.deadClicks}`}>
            <ThemedText style={styles.statLabel}>Dead:</ThemedText>
            <ThemedText style={styles.statValue}>{stats.deadClicks}</ThemedText>
          </TouchableOpacity>
        )}

        <View style={styles.statItem}>
          <ThemedText style={styles.statLabel}>Severity:</ThemedText>
          <ThemedText style={styles.statValue}>
            {stats.avgSeverity.toFixed(2)}
          </ThemedText>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 12,
    borderBottomWidth: 1,
    paddingBottom: 8,
  },
  statItem: {
    alignItems: 'center',
    minWidth: 60,
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
    color: '#666',
  },
  statLabelWarning: {
    color: '#FFC107',
    fontWeight: '600',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  statValueWarning: {
    color: '#FFC107',
  },
});

export const SummaryBar = memo(SummaryBarComponent);
