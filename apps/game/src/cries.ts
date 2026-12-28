import { type Game, interactionsOf, type Level } from '@game/engine';
import { type Mood, moodOf } from './mood';
import { type Cry, ENDINGS, WORDS } from './voice';

type Move = Pick<Game['moves'][number], 'command' | 'result' | 'points'>;

function cry(word: number, mood: Mood, ending: number): Cry {
  const endings: readonly Cry[] = ENDINGS[mood];
  return [...(WORDS[word] ?? []), ...(endings[ending] ?? [])];
}

/** Heard when the player changes the volume. */
export const SAMPLE_CRY = cry(0, 'pleasant', 0);

/**
 * The cry of an interaction: a word for the command, then an ending for the result.
 * Two results of the same mood get different endings, which do not tell which one is better.
 */
export function cryOf(level: Level, { command, result, points }: Move): Cry {
  const mood = moodOf(points);
  const alike = interactionsOf(level).filter((move) => moodOf(move.points) === mood);
  const results = [...new Set(alike.map((move) => move.result))];
  return cry(level.commands.indexOf(command), mood, results.indexOf(result));
}

/** Every cry a level can need. */
export const criesOf = (level: Level): Cry[] =>
  interactionsOf(level).map((move) => cryOf(level, move));
