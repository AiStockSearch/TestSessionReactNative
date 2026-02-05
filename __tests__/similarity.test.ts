import {
  extractEventSequence,
  calculateSimilarity,
  generateDiff,
} from '@/shared/lib/helpers';
import type { SessionEvent } from '@/types/session';

function event(type: string, eventId = 'e_1'): SessionEvent {
  return { eventId, ts: 0, type, data: {} };
}

describe('extractEventSequence', () => {
  it('returns empty array for empty events', () => {
    expect(extractEventSequence([])).toEqual([]);
  });

  it('returns types in order', () => {
    const events = [
      event('session_start'),
      event('nav.click'),
      event('error.runtime'),
    ];
    expect(extractEventSequence(events)).toEqual([
      'session_start',
      'nav.click',
      'error.runtime',
    ]);
  });
});

describe('calculateSimilarity', () => {
  it('returns 1 for two empty sequences', () => {
    expect(calculateSimilarity([], [])).toBe(1);
  });

  it('returns 0 when one sequence is empty', () => {
    expect(calculateSimilarity(['a'], [])).toBe(0);
    expect(calculateSimilarity([], ['b'])).toBe(0);
  });

  it('returns 1 for identical sequences', () => {
    const seq = ['a', 'b', 'c'];
    expect(calculateSimilarity(seq, [...seq])).toBe(1);
  });

  it('returns LCS ratio for different sequences', () => {
    // a-b-c vs a-b-d => LCS length 2 (a,b), max length 3 => 2/3
    expect(calculateSimilarity(['a', 'b', 'c'], ['a', 'b', 'd'])).toBeCloseTo(
      2 / 3,
    );
  });
});

describe('generateDiff', () => {
  it('returns match items for identical sequences', () => {
    const diff = generateDiff(['a', 'b'], ['a', 'b']);
    expect(diff).toHaveLength(2);
    expect(diff.every((d) => d.type === 'match')).toBe(true);
    expect(diff.map((d) => d.value)).toEqual(['a', 'b']);
  });

  it('includes delete for element only in first sequence', () => {
    const diff = generateDiff(['a', 'b', 'c'], ['a', 'b']);
    const deletes = diff.filter((d) => d.type === 'delete');
    expect(deletes).toHaveLength(1);
    expect(deletes[0].value).toBe('c');
  });

  it('includes insert for element only in second sequence', () => {
    const diff = generateDiff(['a', 'b'], ['a', 'x', 'b']);
    const inserts = diff.filter((d) => d.type === 'insert');
    expect(inserts).toHaveLength(1);
    expect(inserts[0].value).toBe('x');
  });
});
