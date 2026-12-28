import { placeCommands, shuffle } from '@game/engine';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

const seed = fc.nat({ max: Number.MAX_SAFE_INTEGER });

describe('random draw', () => {
  it('keeps every item and does not modify the list it receives', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), seed, (list, s) => {
        const before = [...list];
        const shuffled = shuffle(list, s);
        const sort = (l: number[]) => [...l].sort((a, b) => a - b);
        expect(sort(shuffled)).toEqual(sort(list));
        expect(list).toEqual(before);
      }),
    );
  });

  it('gives the same order for the same seed', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), seed, (list, s) => {
        expect(shuffle(list, s)).toEqual(shuffle(list, s));
      }),
    );
  });

  it('gives every order roughly the same chance', () => {
    const counts = new Map<string, number>();
    for (let s = 0; s < 6000; s++) {
      const order = shuffle(['a', 'b', 'c'], s).join('');
      counts.set(order, (counts.get(order) ?? 0) + 1);
    }
    expect(counts.size).toBe(6);
    for (const count of counts.values()) {
      expect(count).toBeGreaterThan(850);
      expect(count).toBeLessThan(1150);
    }
  });

  it.each([-1, 0.5, Number.NaN, Number.POSITIVE_INFINITY])('rejects the seed %s', (s) => {
    expect(() => shuffle(['a', 'b'], s)).toThrow(RangeError);
  });

  it('only moves the commands when the level is shuffled', () => {
    const commands = ['a', 'b', 'c'];
    const orders = (shuffled: boolean) =>
      new Set(
        Array.from({ length: 50 }, (_, s) => placeCommands({ commands, shuffled }, s).join('')),
      );
    expect(orders(false)).toEqual(new Set(['abc']));
    expect(orders(true).size).toBe(6);
  });
});
