import type { AnyMove } from './game';
import type { Level } from './level';
import { shuffle } from './random';

/** The most beads shown before a question. */
const MAX_SHOWN = 2;
/** The same, for a level where fewer beads only ever announce one amount of points. */
const MOST_SHOWN = 3;

interface Situation {
  /** The last beads, which are all the player knows about the world. */
  readonly shown: readonly AnyMove[];
}

/** Which bead does this command give now? */
export interface Prediction extends Situation {
  readonly kind: 'prediction';
  readonly command: string;
  /** One move for each result this command can give. */
  readonly choices: readonly AnyMove[];
  readonly answer: AnyMove;
}

/** Which command earns the most points over two moves? */
export interface Plan extends Situation {
  readonly kind: 'plan';
  readonly choices: readonly string[];
  readonly answer: string;
  /** The two moves that earn the most, starting with the answer. */
  readonly best: readonly AnyMove[];
}

export type Question = Prediction | Plan;

type Moves = readonly AnyMove[];

/** All a player can tell from beads: their commands and their results. */
const seen = (moves: Moves) =>
  JSON.stringify(moves.map(({ command, result }) => [command, result]));

const total = (moves: Moves) => moves.reduce((sum, { points }) => sum + points, 0);

function movesFrom(level: Level, stateBefore: unknown): AnyMove[] {
  return level.commands.map((command) => ({
    ...level.play(stateBefore, command),
    command,
    stateBefore,
  }));
}

/** A level never changes, so what is computed from its rules is kept. */
function remembered<T>(compute: (level: Level) => T) {
  const known = new WeakMap<Level, T>();
  return (level: Level): T => {
    const value = known.get(level) ?? compute(level);
    known.set(level, value);
    return value;
  };
}

/** Every state the world can be in, whatever the player does. */
const reachableStates = remembered((level): readonly unknown[] => {
  const states = new Map([[JSON.stringify(level.start), level.start]]);
  // A Map also goes through what is added on the way.
  for (const state of states.values()) {
    for (const move of movesFrom(level, state)) states.set(JSON.stringify(move.state), move.state);
  }
  return [...states.values()];
});

/** One move for each result that each command can give. */
export const interactionsOf = remembered((level): readonly AnyMove[] => {
  const moves = reachableStates(level).flatMap((state) => movesFrom(level, state));
  return [...new Map(moves.map((move) => [seen([move]), move])).values()];
});

/** `false` if each command always does the same thing: there is nothing to predict. */
export const hasChallenge = (level: Level) => interactionsOf(level).length > level.commands.length;

/** Every way to play this number of moves from one of the states. */
function runsFrom(level: Level, states: readonly unknown[], length: number): Moves[] {
  if (length === 0) return [[]];
  return states.flatMap((state) =>
    movesFrom(level, state).flatMap((move) =>
      runsFrom(level, [move.state], length - 1).map((rest) => [move, ...rest]),
    ),
  );
}

/** The two moves that earn the most, or `null` if two first commands do equally well. */
function bestRun(level: Level, state: unknown): Moves | null {
  const runs = runsFrom(level, [state], 2);
  const [top] = runs.toSorted((a, b) => total(b) - total(a)) as [Moves];
  const best = runs.filter((run) => total(run) === total(top));
  return new Set(best.map(([first]) => first?.command)).size === 1 ? top : null;
}

/** The common value, or `null` if the values differ or if one of them is missing. */
function agreed<T>(values: readonly (T | null)[], keyOf: (value: T) => string): T | null {
  const [first] = values;
  if (!first) return null;
  return values.every((value) => value && keyOf(value) === keyOf(first)) ? first : null;
}

/**
 * Every question with exactly one right answer.
 * The beads shown can match several worlds: a question is only kept if its answer is the same in
 * all of them. It never shows more beads than needed.
 */
export const questionsOf = remembered((level): readonly Question[] => {
  const states = reachableStates(level);
  const interactions = interactionsOf(level);
  const questions = new Map<string, Question>();

  const isVaried = () => {
    const predictions = [...questions.values()].filter(({ kind }) => kind === 'prediction');
    return new Set(predictions.map((question) => (question as Prediction).answer.points)).size > 1;
  };

  for (let length = 1; length <= (isVaried() ? MAX_SHOWN : MOST_SHOWN); length++) {
    const situations = new Map<string, Moves[]>();
    for (const run of runsFrom(level, states, length)) {
      situations.set(seen(run), [...(situations.get(seen(run)) ?? []), run]);
    }
    for (const runs of situations.values()) {
      const shown = runs[0] as Moves;
      const possible = runs.map((run) => (run.at(-1) as AnyMove).state);
      const add = (subject: string, question: Question) => {
        const enough = shown.some((_, start) => questions.has(subject + seen(shown.slice(start))));
        if (!enough) questions.set(subject + seen(shown), question);
      };

      for (const [index, command] of level.commands.entries()) {
        const choices = interactions.filter((move) => move.command === command);
        const outcomes = possible.map((state) => movesFrom(level, state)[index] as AnyMove);
        const answer = agreed(outcomes, ({ result }) => result);
        if (answer && choices.length > 1) {
          add(command, { kind: 'prediction', shown, command, choices, answer });
        }
      }

      const best = agreed(
        possible.map((state) => bestRun(level, state)),
        seen,
      );
      if (best) {
        const { command: answer } = best[0] as AnyMove;
        add('plan', { kind: 'plan', shown, choices: level.commands, answer, best });
      }
    }
  }
  return [...questions.values()];
});

/**
 * Two predictions worth different points, then one plan, or a third prediction in a level where the
 * beads never tell the best way to start. The same seed gives the same questions.
 * Empty for a level where each command always does the same thing: there is nothing to predict.
 */
export function drawChallenge(level: Level, seed: number): Question[] {
  const questions = shuffle(questionsOf(level), seed);
  const predictions = questions.filter((question) => question.kind === 'prediction');
  const [first] = predictions;
  if (!first) return [];
  const second = predictions.find(({ answer }) => answer.points !== first.answer.points);
  const last =
    questions.find((question) => question.kind === 'plan') ??
    predictions.find((question) => question !== first && question !== second);
  return [first, second, last].filter((question) => question !== undefined);
}
