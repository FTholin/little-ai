import {
  drawChallenge,
  hasChallenge,
  interactionsOf,
  type Level,
  playSequence,
  type Question,
  questionsOf,
} from '@game/engine';
import { LEVELS, level0, level3, level4, level5, level6, level7, level8 } from '@game/levels';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

const PLAYABLE = LEVELS.filter(hasChallenge);
const total = (moves: readonly { points: number }[]) =>
  moves.reduce((sum, { points }) => sum + points, 0);

/** The most points two moves can earn, for each first command. */
const earnings = (level: Level, state: unknown) =>
  new Map(
    level.commands.map((command) => {
      const first = level.play(state, command);
      const seconds = level.commands.map((next) => level.play(first.state, next).points);
      return [command, first.points + Math.max(...seconds)];
    }),
  );

/** The answers that turn out to be right in this very world. */
function rightAnswers(level: Level, state: unknown, question: Question): string[] {
  if (question.kind === 'prediction') return [level.play(state, question.command).result];
  const earned = earnings(level, state);
  const most = Math.max(...earned.values());
  return [...earned].filter(([, points]) => points === most).map(([command]) => command);
}

const answerOf = (question: Question) =>
  question.kind === 'prediction' ? question.answer.result : question.answer;

describe('challenge', () => {
  it('exists for every level but 0, where nothing can be predicted', () => {
    expect(PLAYABLE).toEqual(LEVELS.filter((level) => level !== level0));
    expect(drawChallenge(level0, 1)).toEqual([]);
  });

  it.each(PLAYABLE)('has one right answer to each question in any game of level $id', (level) => {
    const questions = questionsOf(level);
    fc.assert(
      fc.property(fc.array(fc.nat(), { minLength: 1, maxLength: 60 }), (picks) => {
        const moves = playSequence(
          level,
          picks.map((pick) => level.commands[pick % level.commands.length] as string),
        );
        for (const question of questions) {
          const { shown } = question;
          for (let end = shown.length; end <= moves.length; end++) {
            const last = moves.slice(end - shown.length, end);
            const matches = shown.every(
              ({ command, result }, i) =>
                last[i]?.command === command && last[i]?.result === result,
            );
            if (!matches) continue;
            const right = rightAnswers(level, last.at(-1)?.state, question);
            expect(right).toEqual([answerOf(question)]);
          }
        }
      }),
    );
  });

  it.each(PLAYABLE)(
    'draws two different predictions, then a last question, in level $id',
    (level) => {
      // The beads never tell the best way to start on the carousel or in the ring.
      const lastKind = ['9', '10', '13', '14'].includes(level.id) ? 'prediction' : 'plan';
      for (let seed = 0; seed < 2000; seed++) {
        const questions = drawChallenge(level, seed);
        expect(questions.map(({ kind }) => kind)).toEqual(['prediction', 'prediction', lastKind]);
        expect(new Set(questions).size).toBe(3);
        const [first, second, last] = questions;
        if (first?.kind !== 'prediction' || second?.kind !== 'prediction') throw new Error();
        expect(first.answer.points).not.toBe(second.answer.points);
        for (const { choices, answer } of [first, second]) {
          const results = choices.map(({ result }) => result);
          expect(new Set(results).size).toBe(results.length);
          expect(results.length).toBeGreaterThan(1);
          expect(results.filter((result) => result === answer.result)).toHaveLength(1);
        }
        if (last?.kind !== 'plan') continue;
        expect(last.best[0]?.command).toBe(last.answer);
        expect(total(last.best)).toBe(
          Math.max(...earnings(level, last.shown.at(-1)?.state).values()),
        );
      }
    },
  );

  it('gives the same questions for the same seed', () => {
    expect(drawChallenge(level5, 7)).toEqual(drawChallenge(level5, 7));
  });

  it('does not ask what the beads cannot tell', () => {
    const asked = questionsOf(level4).map(({ kind, shown }) => [
      kind,
      ...shown.map(({ command, result }) => `${command}/${result}`),
    ]);
    // One unpleasant move can be a first visit or one push too many.
    expect(asked).not.toContainEqual(['plan', 'goLeft/unpleasant']);
    expect(asked).toContainEqual(['plan', 'goLeft/pleasant']);
  });

  it('never makes the plan depend on something levels 4 to 8 explain differently', () => {
    const plans = (level: Level) => questionsOf(level).filter(({ kind }) => kind === 'plan');
    // The written explanations rely on these: always leave in level 4, never touch in levels 5 to 8.
    for (const { shown, answer } of plans(level4)) {
      expect(answer).not.toBe(shown.at(-1)?.command);
    }
    for (const level of [level5, level6, level7, level8] as Level[]) {
      expect(new Set(plans(level).map(({ answer }) => answer)), level.id).toEqual(
        new Set(level.id === '8' ? ['flip'] : ['flip', 'eat']),
      );
    }
  });

  it('lists each command with each of its results', () => {
    expect(interactionsOf(level3).map(({ command, result }) => `${command}/${result}`)).toEqual([
      'leftTile/pleasant',
      'rightTile/pleasant',
      'jump/neutral',
      'leftTile/unpleasant',
      'rightTile/unpleasant',
    ]);
  });
});
