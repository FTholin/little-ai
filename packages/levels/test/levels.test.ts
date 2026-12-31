import { type Level, movesToWin, playSequence, score } from '@game/engine';
import {
  LEVELS,
  level0,
  level1,
  level2,
  level3,
  level4,
  level5,
  level6,
  level7,
  level8,
  level9,
  level10,
  level11,
  level12,
  level13,
  level14,
} from '@game/levels';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

/** Plays the sequence and returns result and points pairs, which are easy to compare. */
function play<S, C extends string, R extends string>(level: Level<S, C, R>, sequence: C[]) {
  return playSequence(level, sequence).map(({ result, points }) => [result, points]);
}

const repeat = <T>(pattern: T[], times: number): T[] => Array(times).fill(pattern).flat();

/**
 * Explores every possible sequence, move by move, until the first win.
 * It gives up on a sequence that could not win by `limit`, even with the best points from now on.
 */
function minimumMoves(level: Level, limit: number, most: number): number | null {
  const canWin = (points: number[], left: number) =>
    Array.from({ length: left + 1 }, (_, more) => [...points, ...Array(more).fill(most)]).some(
      (possible) => score(possible) >= 10,
    );
  let positions = [{ state: level.start, points: [] as number[] }];
  for (let moves = 1; moves <= limit; moves++) {
    const following = new Map<string, (typeof positions)[number]>();
    for (const { state, points } of positions) {
      for (const command of level.commands) {
        const effect = level.play(state, command);
        const position = { state: effect.state, points: [...points, effect.points].slice(-10) };
        expect(effect.points).toBeLessThanOrEqual(most);
        if (score(position.points) >= 10) return moves;
        if (!canWin(position.points, limit - moves)) continue;
        following.set(JSON.stringify(position), position);
      }
    }
    positions = [...following.values()];
  }
  return null;
}

describe('level 0', () => {
  it('always rewards the same command', () => {
    expect(play(level0, ['forward', 'backward', 'forward', 'forward'])).toEqual([
      ['pleasant', 1],
      ['neutral', 0],
      ['pleasant', 1],
      ['pleasant', 1],
    ]);
  });
});

describe('level 1', () => {
  it('starts facing left', () => {
    expect(play(level1, ['goLeft', 'goRight'])).toEqual([
      ['pleasant', 1],
      ['unpleasant', -1],
    ]);
  });

  it('swaps the points when the robot turns around, then restores them', () => {
    expect(play(level1, ['turnAround', 'goLeft', 'goRight', 'turnAround', 'goLeft'])).toEqual([
      ['neutral', 0],
      ['unpleasant', -1],
      ['pleasant', 1],
      ['neutral', 0],
      ['pleasant', 1],
    ]);
  });
});

describe('level 2', () => {
  it.each(level2.commands)('rewards the first move, even with %s', (command) => {
    expect(play(level2, [command])).toEqual([['pleasant', 1]]);
  });

  it('rewards change and punishes repetition', () => {
    expect(play(level2, ['leftTile', 'leftTile', 'leftTile', 'rightTile', 'leftTile'])).toEqual([
      ['pleasant', 1],
      ['unpleasant', -1],
      ['unpleasant', -1],
      ['pleasant', 1],
      ['pleasant', 1],
    ]);
  });
});

describe('level 3', () => {
  it('keeps the rule of level 2 between the two tiles', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...level2.commands)), (sequence) => {
        expect(play(level3, sequence)).toEqual(play(level2, sequence));
      }),
    );
  });

  it('counts the jump as the previous command, always worth zero', () => {
    expect(play(level3, ['jump', 'jump', 'leftTile', 'jump', 'leftTile', 'leftTile'])).toEqual([
      ['neutral', 0],
      ['neutral', 0],
      ['pleasant', 1],
      ['neutral', 0],
      ['pleasant', 1],
      ['unpleasant', -1],
    ]);
  });
});

describe('level 4', () => {
  it('only rewards the first repetition', () => {
    expect(play(level4, [...repeat(['goLeft' as const], 5), 'goRight', 'goRight'])).toEqual([
      ['unpleasant', -1],
      ['pleasant', 3],
      ['unpleasant', -1],
      ['unpleasant', -1],
      ['unpleasant', -1],
      ['unpleasant', -1],
      ['pleasant', 3],
    ]);
  });

  it('punishes alternation', () => {
    const points = play(level4, repeat(['goLeft', 'goRight'], 5));
    expect(points).toEqual(Array(10).fill(['unpleasant', -1]));
  });
});

describe('level 5', () => {
  it('shows the touched side without changing it', () => {
    expect(play(level5, ['touch', 'touch', 'flip', 'touch'])).toEqual([
      ['bad', 0],
      ['bad', 0],
      ['good', -1],
      ['good', 0],
    ]);
  });

  it('presents alternating tiles when the robot eats', () => {
    expect(play(level5, ['eat', 'eat', 'eat', 'eat'])).toEqual([
      ['bad', -10],
      ['good', 3],
      ['bad', -10],
      ['good', 3],
    ]);
  });

  it('flips the current tile, not the next one', () => {
    expect(play(level5, ['flip', 'eat', 'touch', 'flip', 'flip'])).toEqual([
      ['good', -1],
      ['good', 3],
      ['good', 0],
      ['bad', -1],
      ['good', -1],
    ]);
  });
});

describe('levels 6 to 8', () => {
  const sequences = fc.array(fc.constantFrom(...level5.commands), { maxLength: 60 });

  it('level 6 keeps every rule of level 5', () => {
    fc.assert(
      fc.property(sequences, (sequence) => {
        expect(play(level6, sequence)).toEqual(play(level5, sequence));
      }),
    );
  });

  it('level 7 only changes the points of level 5', () => {
    expect(play(level7, ['touch', 'flip', 'eat', 'eat', 'eat', 'flip', 'flip'])).toEqual([
      ['bad', 0],
      ['good', 0],
      ['good', 2],
      ['good', 2],
      ['bad', -10],
      ['bad', 0],
      ['good', 0],
    ]);
    fc.assert(
      fc.property(sequences, (sequence) => {
        const results = (level: typeof level5) => play(level, sequence).map(([result]) => result);
        expect(results(level7)).toEqual(results(level5));
      }),
    );
  });

  it('level 8 hides the flipped side, and changes nothing else', () => {
    expect(play(level8, ['flip', 'touch', 'flip', 'touch', 'eat'])).toEqual([
      ['unseen', 0],
      ['good', 0],
      ['unseen', 0],
      ['bad', 0],
      ['bad', -10],
    ]);
    fc.assert(
      fc.property(sequences, (sequence) => {
        const expected = play(level7, sequence).map(([result, points], index) =>
          sequence[index] === 'flip' ? ['unseen', points] : [result, points],
        );
        expect(play(level8, sequence)).toEqual(expected);
      }),
    );
  });
});

describe('levels 9 and 10', () => {
  it('level 9 shows the side when touching and leaving a tile, never when flipping it', () => {
    expect(play(level9, ['touch', 'flip', 'touch', 'move', 'touch', 'move', 'move'])).toEqual([
      ['bad', 0],
      ['unseen', 0],
      ['good', 0],
      ['good', 1],
      ['good', 0],
      ['good', 1],
      ['bad', 0],
    ]);
  });

  it('level 9 turns a good tile back to its bad side', () => {
    expect(play(level9, ['flip', 'touch', 'flip', 'touch'])).toEqual([
      ['unseen', 0],
      ['good', 0],
      ['unseen', 0],
      ['bad', 0],
    ]);
  });

  it('level 9 brings the ten tiles back as they were left', () => {
    const sides = (commands: ('touch' | 'move' | 'flip')[]) =>
      play(level9, [...commands, ...repeat(['move' as const], 10)])
        .slice(commands.length)
        .map(([side]) => side);
    const start = repeat(['bad', 'good'], 5);
    expect(sides([])).toEqual(start);
    expect(sides(repeat(['move'], 10))).toEqual(start);
    expect(sides(['flip', ...repeat(['move' as const], 10)])).toEqual(['good', ...start.slice(1)]);
  });

  it('level 10 keeps every rule of level 9', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...level9.commands), { maxLength: 60 }), (sequence) => {
        expect(play(level10, sequence)).toEqual(play(level9, sequence));
      }),
    );
  });
});

describe('levels 11 and 12', () => {
  it('level 11 is a square room of four cells', () => {
    const lap = ['forward', 'turnLeft'] as const;
    expect(play(level11, repeat([...lap], 4))).toEqual(
      repeat(
        [
          ['free', 3],
          ['turned', -1],
        ],
        4,
      ),
    );
    // The robot is back where it started.
    expect(playSequence(level11, repeat([...lap], 4)).at(-1)?.state).toEqual(level11.start);
    // To its right, there is a wall.
    expect(play(level11, ['turnRight', 'forward', 'forward'])).toEqual([
      ['turned', -1],
      ['wall', -3],
      ['wall', -3],
    ]);
  });

  it('level 12 is a corridor of two cells', () => {
    expect(play(level12, ['forward', 'forward', 'turnLeft', 'forward', 'turnLeft'])).toEqual([
      ['free', 4],
      ['wall', -4],
      ['turned', -1],
      ['wall', -4],
      ['turned', -1],
    ]);
    const back = playSequence(level12, ['forward', 'turnRight', 'turnRight', 'forward']);
    expect(back.at(-1)).toMatchObject({
      result: 'free',
      state: { ...level12.start, facing: 'up' },
    });
  });

  it('turns left and right by a quarter, in opposite ways', () => {
    const facing = (commands: ('turnLeft' | 'turnRight')[]) =>
      playSequence(level11, commands).map(({ state }) => state.facing);
    expect(facing(repeat(['turnLeft'], 4))).toEqual(['right', 'up', 'left', 'down']);
    expect(facing(repeat(['turnRight'], 4))).toEqual(['left', 'up', 'right', 'down']);
  });
});

describe('levels 13 and 14', () => {
  it('level 13 is a ring of eight cells around a wall', () => {
    // Half a side, then the four corners, then the other half.
    const lap = [
      'forward',
      ...repeat(['turnLeft', 'forward', 'forward'] as const, 3),
      'turnLeft',
      'forward',
    ] as const;
    const moves = playSequence(level13, [...lap]);
    expect(moves.map(({ result }) => result)).toEqual([
      'free',
      ...repeat(['turned', 'free', 'free'], 3),
      'turned',
      'free',
    ]);
    expect(new Set(moves.map(({ state }) => `${state.x},${state.y}`)).size).toBe(8);
    expect(moves.at(-1)?.state).toEqual(level13.start);
    // The wall in the middle is on the left of the start.
    expect(play(level13, ['turnLeft', 'touchFront', 'forward'])).toEqual([
      ['turned', -4],
      ['wall', 0],
      ['wall', -10],
    ]);
  });

  it('touching tells what moving forward would meet, without changing anything', () => {
    const sequences = fc.array(fc.constantFrom(...level13.commands), { maxLength: 60 });
    fc.assert(
      fc.property(sequences, (sequence) => {
        const state = playSequence(level13, sequence).at(-1)?.state ?? level13.start;
        const touched = level13.play(state, 'touchFront');
        expect(touched).toEqual({
          state,
          result: level13.play(state, 'forward').result,
          points: 0,
        });
        expect(play(level14, sequence)).toEqual(play(level13, sequence));
      }),
    );
  });
});

describe('minimum moves to win', () => {
  const win = <S, C extends string, R extends string>(level: Level<S, C, R>, sequence: C[]) =>
    movesToWin(playSequence(level, sequence).map(({ points }) => points));

  it('is reached by a known sequence', () => {
    expect(win(level0, repeat(['forward'], 10))).toBe(10);
    expect(win(level1, repeat(['goLeft'], 10))).toBe(10);
    expect(win(level2, repeat(['leftTile', 'rightTile'], 5))).toBe(10);
    expect(win(level3, repeat(['leftTile', 'rightTile'], 5))).toBe(10);
    const pairs = ['goLeft', 'goLeft', 'goRight', 'goRight'] as const;
    expect(win(level4, repeat([...pairs], 3))).toBe(10);
    const observe = ['flip', 'eat', 'eat'] as const;
    expect(win(level5, repeat([...observe], 2))).toBe(6);
    expect(win(level6, repeat([...observe], 2))).toBe(6);
    expect(win(level7, repeat([...observe], 3))).toBe(8);
    expect(win(level8, repeat([...observe], 3))).toBe(8);
    const tidy = [...repeat(['flip', 'move', 'move'] as const, 5), ...repeat(['move'] as const, 8)];
    expect(win(level9, [...tidy])).toBe(23);
    expect(win(level10, [...tidy])).toBe(23);
    expect(win(level11, repeat<'forward' | 'turnLeft'>(['forward', 'turnLeft'], 5))).toBe(9);
    const corridor = ['forward', 'turnLeft', 'turnLeft'] as const;
    expect(win(level12, repeat([...corridor], 4))).toBe(10);
    const ring = ['forward', ...repeat(['turnLeft', 'forward', 'forward'] as const, 2)] as const;
    expect(win(level13, [...ring])).toBe(7);
    expect(win(level14, [...ring])).toBe(7);
  });

  // "Minimum" column of docs/rules.md.
  it.each([
    [level0, 10, 1],
    [level1, 10, 1],
    [level2, 10, 1],
    [level3, 10, 1],
    [level4, 10, 3],
    [level5, 6, 3],
    [level6, 6, 3],
    [level7, 8, 2],
    [level8, 8, 2],
    [level9, 23, 1],
    [level10, 23, 1],
    [level11, 9, 3],
    [level12, 10, 4],
    [level13, 7, 4],
    [level14, 7, 4],
  ] as [Level, number, number][])('cannot be beaten, case %#', (level, minimum, most) => {
    expect(minimumMoves(level, minimum, most)).toBe(minimum);
  });
});

describe('presentation', () => {
  // "Start" column and thread length of docs/rules.md.
  it('follows the table of rules', () => {
    expect(
      LEVELS.map((l) => [
        l.id,
        l.appearance !== null,
        l.shuffled,
        l.commands.length,
        l.threadLength,
      ]),
    ).toEqual([
      ['0', true, true, 2, 100],
      ['1', true, true, 3, 100],
      ['2', true, false, 2, 100],
      ['3', false, true, 3, 100],
      ['4', false, false, 2, 200],
      ['5', true, true, 3, 100],
      ['6', false, true, 3, 100],
      ['7', false, true, 3, 100],
      ['8', false, true, 3, 100],
      ['9', true, true, 3, 100],
      ['10', false, true, 3, 100],
      ['11', true, false, 3, 100],
      ['12', false, true, 3, 100],
      ['13', true, true, 4, 100],
      ['14', false, true, 4, 100],
    ]);
  });

  it('gives the shapes and colors of the rules', () => {
    expect(level0.appearance).toEqual({
      shapes: { forward: 'circle', backward: 'square' },
      colors: { pleasant: 'green', neutral: 'orange' },
    });
    expect(level1.appearance).toEqual({
      shapes: { goLeft: 'triangle-right', goRight: 'square', turnAround: 'circle' },
      colors: { pleasant: 'green', unpleasant: 'red', neutral: 'orange' },
    });
    expect(level2.appearance).toEqual({
      shapes: { leftTile: 'circle', rightTile: 'square' },
      colors: { pleasant: 'green', unpleasant: 'red' },
    });
    expect(level5.appearance).toEqual({
      shapes: { touch: 'square', eat: 'triangle-right', flip: 'circle' },
      colors: { good: 'green', bad: 'red' },
    });
    expect(level13.appearance).toEqual({
      shapes: {
        turnLeft: 'half-circle-left',
        forward: 'triangle-up',
        turnRight: 'half-circle-right',
        touchFront: 'square',
      },
      colors: { free: 'green', wall: 'red', turned: 'orange' },
    });
    expect(level11.appearance).toEqual({
      shapes: {
        turnLeft: 'half-circle-left',
        forward: 'triangle-up',
        turnRight: 'half-circle-right',
      },
      colors: { free: 'green', wall: 'red', turned: 'orange' },
    });
    expect(level9.appearance).toEqual({
      shapes: { touch: 'square', move: 'triangle-right', flip: 'circle' },
      colors: { good: 'green', bad: 'red', unseen: 'orange' },
    });
  });
});

describe.each(LEVELS.map((level) => [level.id, level] as const))('level %s', (_, level) => {
  const sequence = fc.array(fc.constantFrom(...level.commands), { maxLength: 60 });

  it('never modifies a state it receives and chains the moves', () => {
    fc.assert(
      fc.property(sequence, (commands) => {
        let state = level.start;
        for (const move of playSequence(level, commands)) {
          const before = structuredClone(state);
          expect(move.stateBefore).toEqual(state);
          expect(level.play(state, move.command)).toEqual({
            state: move.state,
            result: move.result,
            points: move.points,
          });
          expect(state).toEqual(before);
          state = move.state;
        }
      }),
    );
  });
});
