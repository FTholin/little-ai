import { type Level, type Move, playSequence } from './level';
import { placeCommands } from './random';
import { movesToWin } from './score';

export type AnyMove = Move<unknown, string, string>;

/** A game in progress. The same level, seed and commands always give the same game. */
export interface Game {
  readonly level: Level;
  /** The commands in the order they are placed on screen. */
  readonly commands: readonly string[];
  readonly moves: readonly AnyMove[];
  /** Number of moves played up to the first win. It stays once the level is won. */
  readonly wonIn: number | null;
}

export function startGame(level: Level, seed: number): Game {
  return { level, commands: placeCommands(level, seed), moves: [], wonIn: null };
}

/** Plays one command. Pure function: does not modify the game it receives. */
export function playMove(game: Game, command: string): Game {
  const stateBefore = game.moves.at(-1)?.state ?? game.level.start;
  const move = { ...game.level.play(stateBefore, command), command, stateBefore };
  const moves = [...game.moves, move];
  return { ...game, moves, wonIn: game.wonIn ?? movesToWin(moves.map(({ points }) => points)) };
}

/** Rebuilds a game from what was saved: the same result as playing the commands one by one. */
export function resumeGame(level: Level, seed: number, commands: readonly string[]): Game {
  const moves = playSequence(level, commands);
  return { ...startGame(level, seed), moves, wonIn: movesToWin(moves.map((move) => move.points)) };
}
