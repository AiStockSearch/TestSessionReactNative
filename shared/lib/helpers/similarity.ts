// Утилиты для поиска похожих сессий

import type { SessionEvent, SessionDetail } from '@/types/session';

/**
 * Извлекает последовательность типов событий из сессии
 */
export function extractEventSequence(events: SessionEvent[]): string[] {
  if (!Array.isArray(events)) return [];
  return events.map((event) => event.type);
}

/**
 * Алгоритм Longest Common Subsequence (LCS)
 * Возвращает длину LCS между двумя последовательностями
 */
function lcs(seq1: string[], seq2: string[]): number {
  const m = seq1.length;
  const n = seq2.length;
  const dp: number[][] = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (seq1[i - 1] === seq2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  return dp[m][n];
}

/**
 * Вычисляет схожесть между двумя последовательностями на основе LCS
 * Возвращает значение от 0 до 1 (1 = полностью идентичны)
 */
export function calculateSimilarity(
  seq1: string[],
  seq2: string[],
): number {
  if (seq1.length === 0 && seq2.length === 0) {
    return 1;
  }
  if (seq1.length === 0 || seq2.length === 0) {
    return 0;
  }

  const lcsLength = lcs(seq1, seq2);
  const maxLength = Math.max(seq1.length, seq2.length);

  return lcsLength / maxLength;
}

/**
 * Генерирует side-by-side diff для отображения
 */
export interface DiffItem {
  type: 'match' | 'insert' | 'delete';
  value: string;
  indexA?: number;
  indexB?: number;
}

export function generateDiff(seq1: string[], seq2: string[]): DiffItem[] {
  if (!Array.isArray(seq1) || !Array.isArray(seq2)) {
    return [];
  }
  const m = seq1.length;
  const n = seq2.length;
  const dp: number[][] = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(0));

  // Вычисляем LCS таблицу
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (seq1[i - 1] === seq2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Восстанавливаем diff
  const diff: DiffItem[] = [];
  let i = m;
  let j = n;
  let indexA = m - 1;
  let indexB = n - 1;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && seq1[i - 1] === seq2[j - 1]) {
      diff.unshift({
        type: 'match',
        value: seq1[i - 1],
        indexA,
        indexB,
      });
      i--;
      j--;
      indexA--;
      indexB--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      diff.unshift({
        type: 'insert',
        value: seq2[j - 1],
        indexB,
      });
      j--;
      indexB--;
    } else if (i > 0) {
      diff.unshift({
        type: 'delete',
        value: seq1[i - 1],
        indexA,
      });
      i--;
      indexA--;
    }
  }

  return diff;
}

/**
 * Находит похожие сессии среди загруженных
 */
export interface SimilarSession {
  session: SessionDetail;
  similarity: number;
  diff: DiffItem[];
  sequenceA: string[];
  sequenceB: string[];
}

export function findSimilarSessions(
  targetSession: SessionDetail,
  allSessions: SessionDetail[],
  threshold: number = 0.3,
): SimilarSession[] {
  if (!targetSession || !Array.isArray(targetSession.events) || !Array.isArray(allSessions)) {
    return [];
  }
  const targetSequence = extractEventSequence(targetSession.events);
  const similar: SimilarSession[] = [];

  allSessions.forEach((session) => {
    // Пропускаем саму целевую сессию
    if (session.id === targetSession.id) {
      return;
    }

    if (!session || !Array.isArray(session.events)) {
      return;
    }
    const sequence = extractEventSequence(session.events);
    const similarity = calculateSimilarity(targetSequence, sequence);

    if (similarity >= threshold) {
      const diff = generateDiff(targetSequence, sequence);
      similar.push({
        session,
        similarity,
        diff,
        sequenceA: targetSequence,
        sequenceB: sequence,
      });
    }
  });

  // Сортируем по убыванию схожести
  return similar.sort((a, b) => b.similarity - a.similarity);
}
