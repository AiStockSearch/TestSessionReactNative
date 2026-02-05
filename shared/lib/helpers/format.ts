// Утилиты форматирования данных

/**
 * Форматирует длительность в миллисекундах в читаемый формат
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${ms}мс`;
  }
  if (ms < 60000) {
    return `${(ms / 1000).toFixed(1)}с`;
  }
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}м ${seconds}с`;
}

/**
 * Форматирует временную метку в читаемый формат
 */
export function formatTimestamp(ts: number): string {
  const date = new Date(ts);
  return date.toLocaleString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Форматирует severity для отображения
 */
export function formatSeverity(severity: number): string {
  return severity.toFixed(2);
}

/**
 * Форматирует JSON для отображения
 */
export function formatJson(obj: unknown): string {
  try {
    return JSON.stringify(obj, null, 2);
  } catch {
    return String(obj);
  }
}
