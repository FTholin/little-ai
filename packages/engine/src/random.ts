import type { Level } from './level';

// Park-Miller generator: every computation stays an exact integer.
const MODULUS = 2_147_483_647;
const MULTIPLIER = 48_271;
const next = (value: number) => (value * MULTIPLIER) % MODULUS;

/** Shuffles a copy of the list. The same seed always gives the same order. */
export function shuffle<T>(list: readonly T[], seed: number): T[] {
  if (!Number.isSafeInteger(seed) || seed < 0) {
    throw new RangeError('The seed must be zero or a positive integer.');
  }
  // The first draw follows the seed too closely: start from the second one.
  let value = next((seed % (MODULUS - 1)) + 1);
  const remaining = [...list];
  const shuffled: T[] = [];
  while (remaining.length > 0) {
    value = next(value);
    shuffled.push(...remaining.splice(value % remaining.length, 1));
  }
  return shuffled;
}

/** The commands in the order they are placed on screen for this game. */
export function placeCommands<Command extends string>(
  level: Pick<Level<unknown, Command>, 'commands' | 'shuffled'>,
  seed: number,
): Command[] {
  return level.shuffled ? shuffle(level.commands, seed) : [...level.commands];
}
