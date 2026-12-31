import { gauge, movesToWin, score } from '@game/engine';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

const points = fc.array(fc.integer({ min: -10, max: 10 }), { maxLength: 60 });

describe('score', () => {
  it('starts at zero', () => {
    expect(score([])).toBe(0);
  });

  it('forgets everything before the last ten beads', () => {
    fc.assert(
      fc.property(
        points,
        fc.array(fc.integer(), { minLength: 10, maxLength: 10 }),
        (before, ten) => {
          expect(score([...before, ...ten])).toBe(score(ten));
        },
      ),
    );
  });
});

describe('gauge', () => {
  it('separates gains from losses', () => {
    expect(gauge([])).toEqual({ gained: 0, lost: 0 });
    expect(gauge([3, -10, 0, 3, -1])).toEqual({ gained: 6, lost: 11 });
  });

  it('forgets everything before the last ten beads', () => {
    expect(gauge([5, -5, ...Array(9).fill(0), 1])).toEqual({ gained: 1, lost: 0 });
  });

  it('always adds up to the score', () => {
    fc.assert(
      fc.property(points, (game) => {
        const { gained, lost } = gauge(game);
        expect(gained - lost).toBe(score(game));
      }),
    );
  });
});

describe('win', () => {
  it('takes ten one-point successes', () => {
    expect(movesToWin(Array(9).fill(1))).toBeNull();
    expect(movesToWin(Array(10).fill(1))).toBe(10);
  });

  it('can come from a single ten-point move', () => {
    expect(movesToWin([0, 0, 10])).toBe(3);
  });

  it('only counts the points of the last ten beads', () => {
    // Ten points in all, but never among ten beads in a row.
    expect(movesToWin([1, 0, ...Array(9).fill(1)])).toBeNull();
    // The old loss is forgotten at the eleventh bead.
    expect(movesToWin([-1, ...Array(10).fill(1)])).toBe(11);
  });

  it('is kept whatever happens next', () => {
    fc.assert(
      fc.property(points, points, (game, rest) => {
        const moves = movesToWin(game);
        fc.pre(moves !== null);
        expect(movesToWin([...game, ...rest])).toBe(moves);
      }),
    );
  });
});
