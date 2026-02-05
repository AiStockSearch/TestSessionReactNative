// Панель деталей события

import { useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { formatJson } from '@/shared/lib/helpers';
import type { SessionEvent } from '@/types/session';

const MAX_INLINE_JSON_LENGTH = 2000;

interface EventPanelProps {
  event: SessionEvent | null;
}

export function EventPanel({ event }: EventPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const textColor = useThemeColor({}, 'text');
  const backgroundColor = useThemeColor({}, 'background');

  if (!event) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>
          Выберите событие в списке выше — детали появятся здесь
        </ThemedText>
      </ThemedView>
    );
  }

  const jsonString = formatJson(event);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        Event Details
      </ThemedText>

      <View style={styles.fields}>
        <View style={styles.field}>
          <ThemedText style={styles.fieldLabel}>Event ID:</ThemedText>
          <ThemedText style={styles.fieldValue}>{event.eventId}</ThemedText>
        </View>

        <View style={styles.field}>
          <ThemedText style={styles.fieldLabel}>Type:</ThemedText>
          <ThemedText style={styles.fieldValue}>{event.type}</ThemedText>
        </View>

        <View style={styles.field}>
          <ThemedText style={styles.fieldLabel}>Timestamp:</ThemedText>
          <ThemedText style={styles.fieldValue}>
            {new Date(event.ts).toLocaleString('ru-RU')}
          </ThemedText>
        </View>

        {event.requestId && (
          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Request ID:</ThemedText>
            <ThemedText style={styles.fieldValue}>{event.requestId}</ThemedText>
          </View>
        )}

        {Object.keys(event.data).length > 0 && (() => {
          const dataStr = JSON.stringify(event.data, null, 2);
          const truncated =
            dataStr.length > MAX_INLINE_JSON_LENGTH
              ? dataStr.slice(0, MAX_INLINE_JSON_LENGTH) +
                `\n… (ещё ${dataStr.length - MAX_INLINE_JSON_LENGTH} символов, см. сырой JSON)`
              : dataStr;
          return (
            <View style={styles.field}>
              <ThemedText style={styles.fieldLabel}>Data:</ThemedText>
              <ThemedView style={styles.dataContainer}>
                <ThemedText style={styles.dataText}>{truncated}</ThemedText>
              </ThemedView>
            </View>
          );
        })()}
      </View>

      <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => setExpanded(!expanded)}>
        <ThemedText type="link">
          {expanded ? 'Скрыть' : 'Показать'} сырой JSON
        </ThemedText>
      </TouchableOpacity>

      {expanded && (
        <ScrollView style={styles.jsonContainer}>
          <TextInput
            style={[styles.jsonInput, { color: textColor, backgroundColor }]}
            value={jsonString}
            multiline
            editable={false}
            scrollEnabled
          />
        </ScrollView>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  title: {
    marginBottom: 8,
  },
  fields: {
    marginBottom: 8,
  },
  field: {
    marginBottom: 6,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: 14,
  },
  dataContainer: {
    padding: 6,
    borderRadius: 4,
    backgroundColor: '#F5F5F5',
    marginTop: 2,
  },
  dataText: {
    fontSize: 12,
    fontFamily: 'monospace',
  },
  toggleButton: {
    paddingVertical: 4,
  },
  jsonContainer: {
    maxHeight: 300,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 4,
  },
  jsonInput: {
    padding: 8,
    fontSize: 12,
    fontFamily: 'monospace',
    minHeight: 200,
  },
});
