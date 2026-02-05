import { calculateSeverity } from '@/shared/lib/helpers';
import type { SessionListItem } from '@/types/session';

function session(overrides: Partial<SessionListItem> = {}): SessionListItem {
  return {
    id: 's_1',
    startedAt: 0,
    durationMs: 0,
    entryUrl: '',
    lastRoute: '',
    eventCount: 0,
    stats: {
      jsErrors: 0,
      consoleErrors: 0,
      failedRequests: 0,
      pendingRequests: 0,
      p95RequestMs: 0,
      rageClicks: 0,
      deadClicks: 0,
    },
    flags: { corrupted: false },
    ...overrides,
  };
}

describe('calculateSeverity', () => {
  it('returns 0 for zero stats', () => {
    expect(calculateSeverity(session())).toBe(0);
  });

  it('is monotonic: increasing any counter does not decrease severity', () => {
    const base = session({
      stats: {
        jsErrors: 1,
        consoleErrors: 0,
        failedRequests: 0,
        pendingRequests: 0,
        p95RequestMs: 0,
        rageClicks: 0,
        deadClicks: 0,
      },
    });
    const s0 = calculateSeverity(base);
    const withMoreJsErrors = session({
      stats: { ...base.stats, jsErrors: 2 },
    });
    expect(calculateSeverity(withMoreJsErrors)).toBeGreaterThanOrEqual(s0);
    const withDeadClicks = session({
      stats: { ...base.stats, deadClicks: 10 },
    });
    expect(calculateSeverity(withDeadClicks)).toBeGreaterThanOrEqual(s0);
  });

  it('corrupted increases severity for same stats', () => {
    const normal = session({
      stats: {
        jsErrors: 1,
        consoleErrors: 0,
        failedRequests: 0,
        pendingRequests: 0,
        p95RequestMs: 0,
        rageClicks: 0,
        deadClicks: 0,
      },
    });
    const corrupted = session({
      ...normal,
      flags: { corrupted: true },
    });
    expect(calculateSeverity(corrupted)).toBeGreaterThan(
      calculateSeverity(normal),
    );
  });
});
