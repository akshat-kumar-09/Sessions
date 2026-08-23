import { describe, it, expect } from 'vitest';
import {
  sessionTotals, bumpTrick, addTrick, isCardComplete, canSaveSession,
} from '../logic.js';

describe('sessionTotals', () => {
  it('sums attempts and lands across tricks', () => {
    const tricks = [
      { name: 'Kickflip', attempts: 23, lands: 4 },
      { name: 'Ollie', attempts: 15, lands: 12 },
    ];
    expect(sessionTotals(tricks)).toEqual({ attempts: 38, lands: 16 });
  });
  it('returns zeroes for an empty session', () => {
    expect(sessionTotals([])).toEqual({ attempts: 0, lands: 0 });
  });
  it('treats missing counts as zero', () => {
    expect(sessionTotals([{ name: 'x' }])).toEqual({ attempts: 0, lands: 0 });
  });
});

describe('bumpTrick', () => {
  const base = [{ name: 'Kickflip', attempts: 0, lands: 0 }];
  it('increments attempts for the chosen trick', () => {
    expect(bumpTrick(base, 0, 'attempts')[0].attempts).toBe(1);
  });
  it('increments lands independently of attempts', () => {
    const out = bumpTrick(base, 0, 'lands');
    expect(out[0].lands).toBe(1);
    expect(out[0].attempts).toBe(0); // a land does NOT auto-count an attempt
  });
  it('ignores an out-of-range index', () => {
    expect(bumpTrick(base, 5, 'attempts')).toEqual(base);
  });
  it('ignores an invalid field', () => {
    expect(bumpTrick(base, 0, 'nonsense')).toEqual(base);
  });
  it('does not mutate the original array', () => {
    bumpTrick(base, 0, 'attempts');
    expect(base[0].attempts).toBe(0);
  });
});

describe('addTrick', () => {
  it('adds a named trick with zeroed counts', () => {
    const out = addTrick([], 'Heelflip');
    expect(out).toEqual([{ name: 'Heelflip', attempts: 0, lands: 0 }]);
  });
  it('trims surrounding whitespace', () => {
    expect(addTrick([], '  Ollie  ')[0].name).toBe('Ollie');
  });
  it('rejects a blank name', () => {
    expect(addTrick([], '   ')).toEqual([]);
    expect(addTrick([], '')).toEqual([]);
  });
});

describe('isCardComplete — THE GATE', () => {
  const full = { photo: new Blob(['x']), who: 'Jord', reflection: 'Good session' };
  it('accepts a card with all three fields', () => {
    expect(isCardComplete(full)).toBe(true);
  });
  it('rejects a missing photo', () => {
    expect(isCardComplete({ ...full, photo: null })).toBe(false);
  });
  it('rejects an empty "who"', () => {
    expect(isCardComplete({ ...full, who: '   ' })).toBe(false);
  });
  it('rejects an empty reflection', () => {
    expect(isCardComplete({ ...full, reflection: '' })).toBe(false);
  });
  it('rejects a null card', () => {
    expect(isCardComplete(null)).toBe(false);
  });
});

describe('canSaveSession', () => {
  it('permits saving only with a complete card', () => {
    const ok = { tricks: [], card: { photo: new Blob(['x']), who: 'a', reflection: 'b' } };
    expect(canSaveSession(ok)).toBe(true);
  });
  it('blocks saving a session whose card is incomplete', () => {
    const bad = { tricks: [], card: { photo: null, who: 'a', reflection: 'b' } };
    expect(canSaveSession(bad)).toBe(false);
  });
  it('blocks saving a session with no card at all', () => {
    expect(canSaveSession({ tricks: [] })).toBe(false);
  });
});
