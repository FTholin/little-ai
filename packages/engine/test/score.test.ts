import { movesToWin, score } from '@game/engine';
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

describe('win', () => {
  it('takes ten one-point successes', () => {
    expect(movesToWin(Array(9).fill(1))).toBeNull();
    expect(movesToWin(Array(10).fill(1))).toBe(10);
  });

  it('can come from a single ten-point move', () => {
    expect(movesToWin([0, 0, 10])).toBe(3);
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
