import { interactionsOf, playSequence } from '@game/engine';
import { LEVELS, level5, level8 } from '@game/levels';
import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../src/language';
import { moodOf, reactionOf } from '../src/mood';
import { TEXTS } from '../src/texts';

const { fr } = TEXTS;

describe.each(LANGUAGES)('in "%s"', (language) => {
  it.each(LEVELS)('says a different word for each result of a command in level $id', (level) => {
    const moves = interactionsOf(level);
    for (const command of level.commands) {
      const words = moves
        .filter((move) => move.command === command)
        .map((move) => reactionOf(TEXTS[language], level, move));
      expect(words.every(Boolean)).toBe(true);
      expect(new Set(words).size).toBe(words.length);
    }
  });
});

it('says the same word for the same result, whatever the command', () => {
  for (const level of LEVELS) {
    const words = new Map<string, string>();
    for (const move of interactionsOf(level)) {
      const key = `${move.result}/${moodOf(move.points)}`;
      expect(reactionOf(fr, level, move)).toBe(words.get(key) ?? reactionOf(fr, level, move));
      words.set(key, reactionOf(fr, level, move));
    }
  }
});

it('lets the player tell a good side from a bad one, but not a flip that shows nothing', () => {
  const words = (commands: ('touch' | 'flip')[]) =>
    playSequence(level8, commands).map((move) => reactionOf(fr, level8, move));
  const [bad, flipped, good, again] = words(['touch', 'flip', 'touch', 'flip']);
  expect(good).not.toBe(bad);
  expect(again).toBe(flipped);
  const [touch] = playSequence(level5, ['touch']);
  expect(touch && reactionOf(fr, level5, touch)).toBe('Bof…');
});
