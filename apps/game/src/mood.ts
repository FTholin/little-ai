import { type Game, interactionsOf, type Level } from '@game/engine';
import type { Texts } from './texts';

export type Mood = 'pleasant' | 'neutral' | 'unpleasant';

type Move = Pick<Game['moves'][number], 'result' | 'points'>;

export const moodOf = (points: number): Mood =>
  points > 0 ? 'pleasant' : points < 0 ? 'unpleasant' : 'neutral';

/**
 * What the robot says, as a visible equivalent of its cry.
 * Two results worth the same mood get different words. Without them, a level to be named would
 * give no clue at all when the robot touches a good or a bad side, both worth zero.
 */
export function reactionOf(texts: Texts, level: Level, { result, points }: Move): string {
  const mood = moodOf(points);
  const alike = interactionsOf(level).filter((move) => moodOf(move.points) === mood);
  const results = [...new Set(alike.map((move) => move.result))];
  return texts.reaction[mood][results.indexOf(result)] as string;
}
