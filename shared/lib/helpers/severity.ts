// Вычисление severity метрики для сессий

import type { SessionListItem } from '@/types/session';

/**
 * Вычисляет severity метрику для сессии.
 *
 * Формула:
 * - baseSeverity = jsErrors * 10 + consoleErrors * 5 + failedRequests * 3 +
 *   pendingRequests * 2 + rageClicks * 4 + deadClicks * 1
 * - Если flags.corrupted = true, severity умножается на 2.5
 * - Применяется логарифмическое масштабирование для предотвращения
 *   доминирования выбросов
 *
 * Свойства:
 * - Монотонность: увеличение любого счётчика не может уменьшить severity
 * - Выбросы не доминируют полностью (1000 deadClicks не обязаны быть хуже 1 jsError)
 * - corrupted значительно повышает severity
 */
export function calculateSeverity(session: SessionListItem): number {
  if (!session || !session.stats || !session.flags) return 0;
  const { stats, flags } = session;

  // Базовое вычисление severity с весами
  const baseSeverity =
    (stats.jsErrors ?? 0) * 10 +
    (stats.consoleErrors ?? 0) * 5 +
    (stats.failedRequests ?? 0) * 3 +
    (stats.pendingRequests ?? 0) * 2 +
    (stats.rageClicks ?? 0) * 4 +
    (stats.deadClicks ?? 0) * 1;

  // Модификатор для corrupted данных
  const severity = flags.corrupted ? baseSeverity * 2.5 : baseSeverity;

  // Логарифмическое масштабирование для предотвращения доминирования выбросов
  // Используем log(1 + x) чтобы избежать проблем с нулевыми значениями
  return Math.log10(1 + severity);
}
