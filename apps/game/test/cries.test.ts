import { interactionsOf } from '@game/engine';
import { LEVELS } from '@game/levels';
import { describe, expect, it } from 'vitest';
import { cryOf, SAMPLE_CRY } from '../src/cries';
import { type Cry, ENDINGS, SAMPLE_RATE, speak, WORDS } from '../src/voice';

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

  it('says every cry shortly, as loud as the others and without a click at the ends', () => {
    for (const cry of [...cries, SAMPLE_CRY]) {
      const sound = speak(cry);
      expect(sound.length / SAMPLE_RATE).toBeLessThan(1);
      expect(Math.max(...sound.map(Math.abs))).toBeCloseTo(0.6, 5);
      expect(Math.abs(sound.at(0) ?? 1)).toBeLessThan(0.01);
      expect(Math.abs(sound.at(-1) ?? 1)).toBeLessThan(0.01);
    }
  });

  it('ends high when pleased, short when indifferent, long and low when hurt', () => {
    const lengthOf = (cry: Cry) => cry.reduce((sum, { after }) => sum + after, 0);
    const lengths = (endings: readonly Cry[]) => endings.map(lengthOf);
    const { pleasant, neutral, unpleasant } = ENDINGS;
    expect(Math.min(...lengths(unpleasant))).toBeGreaterThan(2 * Math.max(...lengths(neutral)));
    expect(Math.min(...lengths(pleasant))).toBeGreaterThan(1.5 * Math.max(...lengths(neutral)));
    for (const ending of pleasant) expect(ending.at(-1)?.pitch).toBeGreaterThan(10);
    for (const ending of unpleasant) expect(ending.at(-1)?.pitch).toBeLessThan(-10);
  });

  it('always says a cry the same way', () => {
    expect(speak(SAMPLE_CRY)).toEqual(speak(SAMPLE_CRY));
  });
});
