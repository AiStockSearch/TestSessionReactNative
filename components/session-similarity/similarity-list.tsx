// Список похожих сессий

import { StyleSheet, TouchableOpacity, ScrollView, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { formatSeverity, type SimilarSession, type DiffItem } from '@/shared/lib/helpers';

interface SimilarityListProps {
  similarSessions: SimilarSession[];
  onSessionSelect: (sessionId: string) => void;
}

export function SimilarityList({
  similarSessions,
  onSessionSelect,
}: SimilarityListProps) {
  if (!Array.isArray(similarSessions) || similarSessions.length === 0) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Похожие сессии не найдены</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        Похожие сессии ({similarSessions.length})
      </ThemedText>
      {similarSessions.map((similar, index) => (
        <SimilarityItem
          key={similar.session.id}
          similar={similar}
          onPress={() => onSessionSelect(similar.session.id)}
        />
      ))}
    </ThemedView>
  );
}

interface SimilarityItemProps {
  similar: SimilarSession;
  onPress: () => void;
}

function SimilarityItem({ similar, onPress }: SimilarityItemProps) {
  const { session, similarity, diff } = similar;

  return (
    <TouchableOpacity onPress={onPress} style={styles.item}>
      <View style={styles.itemHeader}>
        <ThemedText type="defaultSemiBold" style={styles.itemId}>
          {session.id}
        </ThemedText>
        <ThemedView style={styles.similarityBadge}>
          <ThemedText style={styles.similarityText}>
            {formatSeverity(similarity * 100)}%
          </ThemedText>
        </ThemedView>
      </View>

      <ThemedText style={styles.itemInfo}>
        Событий: {Array.isArray(session.events) ? session.events.length : 0}
      </ThemedText>

      <View style={styles.diffContainer}>
        <ThemedText style={styles.sequenceLine}>
          A: {Array.isArray(similar.sequenceA) ? similar.sequenceA.join('-') : ''}
        </ThemedText>
        <ThemedText style={styles.sequenceLine}>
          B: {Array.isArray(similar.sequenceB) ? similar.sequenceB.join('-') : ''}
        </ThemedText>
        <ThemedText style={styles.diffTitle}>Diff:</ThemedText>
        <ScrollView horizontal style={styles.diffScroll}>
          <View style={styles.diffContent}>
            {Array.isArray(diff) ? diff.map((item, index) => (
              <DiffItemComponent key={index} item={item} />
            )) : null}
          </View>
        </ScrollView>
      </View>
    </TouchableOpacity>
  );
}

interface DiffItemComponentProps {
  item: DiffItem;
}

function DiffItemComponent({ item }: DiffItemComponentProps) {
  const getStyle = () => {
    switch (item.type) {
      case 'match':
        return styles.diffMatch;
      case 'insert':
        return styles.diffInsert;
      case 'delete':
        return styles.diffDelete;
      default:
        return styles.diffDefault;
    }
  };

  const getSymbol = () => {
    switch (item.type) {
      case 'match':
        return '=';
      case 'insert':
        return '+';
      case 'delete':
        return '-';
      default:
        return '?';
    }
  };

  return (
    <View style={[styles.diffItem, getStyle()]}>
      <ThemedText style={styles.diffSymbol}>{getSymbol()}</ThemedText>
      <ThemedText style={styles.diffValue} numberOfLines={1}>
        {item.value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    marginBottom: 16,
  },
  item: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemId: {
    flex: 1,
  },
  similarityBadge: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
  },
  similarityText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  itemInfo: {
    fontSize: 14,
    marginBottom: 12,
  },
  diffContainer: {
    marginTop: 8,
  },
  sequenceLine: {
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  diffTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  diffScroll: {
    maxHeight: 100,
  },
  diffContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  diffItem: {
    flexDirection: 'row',
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 4,
    marginBottom: 4,
    borderRadius: 2,
    alignItems: 'center',
  },
  diffMatch: {
    backgroundColor: '#E8F5E9',
  },
  diffInsert: {
    backgroundColor: '#C8E6C9',
  },
  diffDelete: {
    backgroundColor: '#FFCDD2',
  },
  diffDefault: {
    backgroundColor: '#F5F5F5',
  },
  diffSymbol: {
    fontSize: 12,
    fontWeight: '600',
    marginRight: 4,
  },
  diffValue: {
    fontSize: 11,
    fontFamily: 'monospace',
    maxWidth: 150,
  },
});
