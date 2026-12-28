import type { Game } from '@game/engine';
import { texts } from './texts';

/** What the player has already tried besides the commands. */
export interface Tried {
  /** Longest series of beads replayed in a row. */
  readonly replayed: number;
  readonly named: boolean;
  /** A hint has been opened. */
  readonly helped: boolean;
}

/** The gesture to present now, or `null`. It disappears as soon as it has been done. */
export function hintFor(
  { level, moves, wonIn }: Game,
  { replayed, named, helped }: Tried,
): string | null {
  const { hints } = texts;
  if (wonIn !== null) return null;
  switch (level.id) {
    case '0':
      if (moves.length === 0) return hints.discover;
      if (new Set(moves.map(({ command }) => command)).size < 2) return hints.other;
      return moves.length < 5 ? hints.prefer : hints.goal;
    case '1':
      return moves.length >= 3 && replayed < 1 ? hints.replay : null;
    case '2':
      return moves.length >= 3 && replayed < 2 ? hints.sequence : null;
    case '3':
      return moves.length >= 2 && !named ? hints.name : null;
    case '5':
      return moves.length >= 5 && !helped ? hints.ask : null;
    default:
      return null;
  }
}
