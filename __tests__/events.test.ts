import {
  categorizeEvent,
  findPendingRequests,
  findOrphanResponses,
} from '@/shared/lib/helpers';
import type { SessionEvent } from '@/types/session';

function event(
  type: string,
  opts: { requestId?: string; eventId?: string } = {},
): SessionEvent {
  return {
    eventId: opts.eventId ?? 'e_1',
    ts: 0,
    type,
    data: {},
    ...opts,
  };
}

describe('categorizeEvent', () => {
  it('returns Navigation for nav.*', () => {
    expect(categorizeEvent(event('nav.click'))).toBe('Navigation');
    expect(categorizeEvent(event('NAV.redirect'))).toBe('Navigation');
  });

  it('returns UI for ui.*', () => {
    expect(categorizeEvent(event('ui.toast_show'))).toBe('UI');
  });

  it('returns Network for net.*', () => {
    expect(categorizeEvent(event('net.request'))).toBe('Network');
  });

  it('returns Errors for error.* and console.*', () => {
    expect(categorizeEvent(event('error.runtime'))).toBe('Errors');
    expect(categorizeEvent(event('console.error'))).toBe('Errors');
  });

  it('returns Performance for perf.*', () => {
    expect(categorizeEvent(event('perf.web_vitals'))).toBe('Performance');
  });

  it('returns Unknown for unsupported types', () => {
    expect(categorizeEvent(event('session_end'))).toBe('Unknown');
    expect(categorizeEvent(event('custom.type'))).toBe('Unknown');
  });
});

describe('findPendingRequests', () => {
  it('returns request without response as pending', () => {
    const events: SessionEvent[] = [
      event('net.request', { requestId: 'r1', eventId: 'e1' }),
    ];
    const pending = findPendingRequests(events);
    expect(pending).toHaveLength(1);
    expect(pending[0].requestId).toBe('r1');
  });

  it('does not return request that has response', () => {
    const events: SessionEvent[] = [
      event('net.request', { requestId: 'r1', eventId: 'e1' }),
      event('net.response', { requestId: 'r1', eventId: 'e2' }),
    ];
    const pending = findPendingRequests(events);
    expect(pending).toHaveLength(0);
  });

  it('includes request without requestId as anomaly', () => {
    const events: SessionEvent[] = [
      event('net.request', { eventId: 'e1' }),
    ];
    const pending = findPendingRequests(events);
    expect(pending).toHaveLength(1);
    expect(pending[0].eventId).toBe('e1');
  });
});

describe('findOrphanResponses', () => {
  it('returns response without matching request', () => {
    const events: SessionEvent[] = [
      event('net.response', { requestId: 'r_orphan', eventId: 'e1' }),
    ];
    const orphans = findOrphanResponses(events);
    expect(orphans).toHaveLength(1);
    expect(orphans[0].type).toBe('net.response');
  });

  it('does not return response that has matching request', () => {
    const events: SessionEvent[] = [
      event('net.request', { requestId: 'r1', eventId: 'e1' }),
      event('net.response', { requestId: 'r1', eventId: 'e2' }),
    ];
    const orphans = findOrphanResponses(events);
    expect(orphans).toHaveLength(0);
  });
});
