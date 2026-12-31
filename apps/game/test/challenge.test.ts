import { hasChallenge, interactionsOf, questionsOf } from '@game/engine';
import { LEVELS } from '@game/levels';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../src/language';
import { COLORS, colorOf, distinctLook, interactionOf, startingLook } from '../src/look';
import { HINT_COUNT } from '../src/save';
import { TEXTS } from '../src/texts';

const nameOf = (command: string) => `[${command}]`;

it('gives every result of a command its own color, whatever the player chose', () => {
  fc.assert(
    fc.property(
      fc.constantFrom(...LEVELS),
      fc.array(fc.constantFrom(...COLORS), { minLength: 6, maxLength: 6 }),
      (level, colors) => {
        const interactions = interactionsOf(level);
        const chosen = {
          ...startingLook(level),
          colors: Object.fromEntries(
            interactions.map((move, i) => [interactionOf(move), colors[i] ?? 'white']),
          ),
        };
        const look = distinctLook(level, chosen);
        for (const command of level.commands) {
          const moves = interactions.filter((move) => move.command === command);
          const before = moves.map((move) => colorOf(level, chosen, move));
          const after = moves.map((move) => colorOf(level, look, move));
          expect(new Set(after).size).toBe(moves.length);
          if (new Set(before).size === moves.length) expect(after).toEqual(before);
        }
      },
    ),
  );
});

it('keeps the look of the player when nothing can be confused', () => {
  const level = LEVELS[1] as (typeof LEVELS)[number];
  const look = startingLook(level);
  expect(distinctLook(level, look)).toBe(look);
});

describe.each(LANGUAGES)('in "%s"', (language) => {
  const texts = TEXTS[language];
  it.each(LEVELS)('has every text of level $id', (level) => {
    const real = texts.theory.real[level.id] ?? {};
    expect(Object.keys(real).sort()).toEqual([...level.commands].sort());
    const hints = texts.help.levels[level.id]?.(nameOf);
    // Level 0 stays very short: only the theory.
    expect(hints?.length).toBe(level.id === '0' ? undefined : HINT_COUNT);
    expect(level.id in texts.challenge.whyPredict).toBe(hasChallenge(level));
    for (const question of questionsOf(level)) {
      if (question.kind === 'plan' && hasChallenge(level)) {
        expect(texts.challenge.whyPlan[level.id]?.(nameOf, question.answer)).toBeTruthy();
      }
    }
  });
});
