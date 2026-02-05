// Компонент ошибки

import { StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface ErrorProps {
  error: Error | string;
  onRetry?: () => void;
}

export function Error({ error, onRetry }: ErrorProps) {
  const message = error instanceof Error ? (error.message || String(error)) : String(error || 'Неизвестная ошибка');

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        Ошибка
      </ThemedText>
      <ThemedText style={styles.message}>{message}</ThemedText>
      {onRetry && (
        <TouchableOpacity style={styles.button} onPress={onRetry}>
          <ThemedText type="link">Повторить</ThemedText>
        </TouchableOpacity>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    marginBottom: 8,
  },
  message: {
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    padding: 12,
  },
});
