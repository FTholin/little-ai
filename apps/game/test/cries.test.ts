import { interactionsOf } from '@game/engine';
import { LEVELS } from '@game/levels';
import { describe, expect, it } from 'vitest';
import { cryOf, SAMPLE_CRY } from '../src/cries';
import { ENDINGS, SAMPLE_RATE, speak, WORDS } from '../src/voice';

it.each(LEVELS)('gives each interaction of level $id its own cry', (level) => {
  const cries = interactionsOf(level).map((move) => {
    const cry = cryOf(level, move);
    // A word for the command and an ending for the result: neither is missing.
    const word = WORDS[level.commands.indexOf(move.command)] ?? [];
    expect(word).not.toEqual([]);
    expect(cry.length).toBeGreaterThan(word.length);
    return JSON.stringify(cry);
  });
  expect(new Set(cries).size).toBe(cries.length);
});

describe('voice', () => {
  const cries = WORDS.flatMap((word) =>
    Object.values(ENDINGS).flatMap((endings) => endings.map((ending) => [...word, ...ending])),
  );

  it('says every cry shortly, without clipping, and as loud as the others', () => {
    for (const cry of [...cries, SAMPLE_CRY]) {
      const sound = speak(cry);
      const power = Math.sqrt(sound.reduce((sum, sample) => sum + sample ** 2, 0) / sound.length);
      expect(sound.length / SAMPLE_RATE).toBeLessThan(0.7);
      expect(Math.max(...sound.map(Math.abs))).toBeLessThan(1);
      expect(power).toBeCloseTo(0.17, 1);
    }
  });

  it('always says a cry the same way', () => {
    expect(speak(SAMPLE_CRY)).toEqual(speak(SAMPLE_CRY));
  });
});
