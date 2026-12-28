import { movesToWin, playMove, playSequence, resumeGame, startGame } from '@game/engine';
import { LEVELS } from '@game/levels';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

describe.each(LEVELS.map((level) => [level.id, level] as const))(
  'a game of level %s',
  (_, level) => {
    it('starts empty, with every command on screen', () => {
      const game = startGame(level, 7);
      expect(game.moves).toEqual([]);
      expect(game.wonIn).toBeNull();
      expect([...game.commands].sort()).toEqual([...level.commands].sort());
    });

    it('chains the moves like the rules do and remembers the first win', () => {
      const sequence = fc.array(fc.constantFrom(...level.commands), { maxLength: 60 });
      fc.assert(
        fc.property(sequence, fc.nat(), (commands, seed) => {
          const game = commands.reduce(playMove, startGame(level, seed));
          const expected = playSequence(level, commands);
          expect(game.moves).toEqual(expected);
          expect(game.wonIn).toBe(movesToWin(expected.map(({ points }) => points)));
          expect(resumeGame(level, seed, commands)).toEqual(game);
        }),
      );
    });
  },
);
