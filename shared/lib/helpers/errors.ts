// Утилиты для работы с ошибками

/**
 * Нормализует неизвестное значение в Error.
 * Если значение уже Error, возвращает его; иначе создаёт новый Error из строкового представления.
 */
export function toError(value: unknown): Error {
  return value instanceof Error ? value : new Error(String(value));
}
