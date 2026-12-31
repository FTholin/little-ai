import type { Color, Game, Level, Shape } from '@game/engine';
import { LEVELS } from '@game/levels';
import { isLanguage, type Language } from './language';
import { COLORS, type Look, shapesOf } from './look';

const VERSION = 4;
export const THEORY_LENGTH = 90;
/** Moves to play before the next hint can be opened. */
export const HINT_WAIT = 3;
export const HINT_COUNT = 3;
export const QUESTION_COUNT = 3;
export const MAX_VOLUME = 10;

/** Everything the game remembers between two visits. */
export interface Save {
  /** Smallest number of moves used to win each level. A missing level has not been won. */
  readonly won: Readonly<Record<string, number>>;
  /** Shapes and colors chosen by the player, by level. */
  readonly looks: Readonly<Record<string, Look>>;
  /** The game in progress. The seed and the commands are enough to rebuild it. */
  readonly game: {
    readonly level: string;
    readonly seed: number;
    readonly commands: readonly string[];
  } | null;
  readonly sound: boolean;
  /** From 1 to `MAX_VOLUME`. Silence is the job of `sound`. */
  readonly volume: number;
  /** Fewer animations. `null` until the player chooses: the system setting then decides. */
  readonly calm: boolean | null;
  /** `null` until the player chooses: the browser then decides. */
  readonly language: Language | null;
  /** What the player thinks each command does, by level. Empty when they chose not to answer. */
  readonly theories: Readonly<Record<string, Theory>>;
  /** Hints opened, by level. */
  readonly hints: Readonly<Record<string, OpenedHints>>;
  /** Most right answers in the challenge of each level. */
  readonly challenges: Readonly<Record<string, number>>;
}

/** A sentence written by the player for each command. A missing one was left blank. */
export type Theory = Readonly<Record<string, string>>;

export interface OpenedHints {
  readonly opened: number;
  /** Moves still to play before the next one. */
  readonly wait: number;
}

export const EMPTY_SAVE: Save = {
  won: {},
  looks: {},
  game: null,
  sound: true,
  volume: 7,
  calm: null,
  language: null,
  theories: {},
  hints: {},
  challenges: {},
};

/** Forgets the progress. The settings are not part of it. */
export const withoutProgress = ({ sound, volume, calm, language }: Save): Save => ({
  ...EMPTY_SAVE,
  sound,
  volume,
  calm,
  language,
});

export const levelOf = (id: string) => LEVELS.find((level) => level.id === id);

/** The first level is always open. Winning a level opens the next one. */
export function isOpen(level: Level, { won }: Save): boolean {
  const before = LEVELS[LEVELS.indexOf(level) - 1];
  return !before || before.id in won;
}

/** Remembers the game in progress, and its number of moves when it is a new best. */
export function withGame(save: Save, seed: number, { level, moves, wonIn }: Game): Save {
  const best = Math.min(wonIn ?? Infinity, save.won[level.id] ?? Infinity);
  return {
    ...save,
    won: best === Infinity ? save.won : { ...save.won, [level.id]: best },
    game: { level: level.id, seed, commands: moves.map(({ command }) => command) },
  };
}

const NO_HINT: OpenedHints = { opened: 0, wait: 0 };
export const hintsOf = (save: Save, level: Level) => save.hints[level.id] ?? NO_HINT;

/** Opens the next hint, unless there are still moves to play before it. */
export function withNextHint(save: Save, level: Level): Save {
  const { opened, wait } = hintsOf(save, level);
  if (wait > 0 || opened >= HINT_COUNT) return save;
  return { ...save, hints: { ...save.hints, [level.id]: { opened: opened + 1, wait: HINT_WAIT } } };
}

/** Counts one more move towards the next hint. */
export function withMovePlayed(save: Save, level: Level): Save {
  const { opened, wait } = hintsOf(save, level);
  if (wait === 0) return save;
  return { ...save, hints: { ...save.hints, [level.id]: { opened, wait: wait - 1 } } };
}

/** Remembers what the player wrote, without the blank answers. */
export function withTheory(save: Save, level: Level, written: Theory): Save {
  const theory = Object.fromEntries(
    Object.entries(written)
      .map(([command, text]) => [command, text.trim().slice(0, THEORY_LENGTH).trim()] as const)
      .filter(([, text]) => text !== ''),
  );
  return { ...save, theories: { ...save.theories, [level.id]: theory } };
}

export function withChallenge(save: Save, level: Level, right: number): Save {
  const best = Math.max(right, save.challenges[level.id] ?? 0);
  return { ...save, challenges: { ...save.challenges, [level.id]: best } };
}

export const writeSave = (save: Save) => JSON.stringify({ version: VERSION, ...save });

/**
 * Reads what the browser kept. A damaged part is dropped and the rest is kept.
 * Returns `null` for a save made by a newer version of the game, which must not be overwritten.
 */
export function readSave(text: string | null): Save | null {
  const data = record(upgrade(parse(text)));
  if (typeof data.version === 'number' && data.version > VERSION) return null;
  return {
    won: Object.fromEntries(Object.entries(record(data.won)).filter(isWin)),
    looks: byLevel(data.looks, readLook),
    game: readGame(record(data.game)),
    sound: data.sound !== false,
    volume: isCount(data.volume, MAX_VOLUME) && data.volume > 0 ? data.volume : EMPTY_SAVE.volume,
    calm: typeof data.calm === 'boolean' ? data.calm : null,
    language: isLanguage(data.language) ? data.language : null,
    theories: byLevel(data.theories, readTheory),
    hints: byLevel(data.hints, readHints),
    challenges: byLevel(data.challenges, (_, right) =>
      isCount(right, QUESTION_COUNT) ? right : null,
    ),
  };
}

/**
 * What each version added, with the value that older saves get. Version 2 added the theories,
 * hints and challenges, version 3 the volume and the animation setting, version 4 the language.
 */
const ADDED: readonly (readonly [version: number, parts: Partial<Save>])[] = [
  [2, { theories: {}, hints: {}, challenges: {} }],
  [3, { volume: EMPTY_SAVE.volume, calm: EMPTY_SAVE.calm }],
  [4, { language: EMPTY_SAVE.language }],
];

function upgrade(data: unknown): unknown {
  const { version } = record(data);
  if (!isCount(version, VERSION - 1) || version === 0) return data;
  const missing = ADDED.filter(([since]) => since > version).map(([, parts]) => parts);
  return { ...Object.assign({}, ...missing), ...record(data), version: VERSION };
}

/** Reads one part of the save level by level, without the damaged ones. */
function byLevel<T>(values: unknown, read: (level: Level, value: unknown) => T | null) {
  return Object.fromEntries(
    LEVELS.flatMap((level) => {
      const value = read(level, record(values)[level.id]);
      return value === null ? [] : [[level.id, value] as const];
    }),
  );
}

const isCount = (value: unknown, most: number): value is number =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) <= most;

function readTheory(level: Level, value: unknown): Theory | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const valid = Object.entries(value).every(
    ([command, text]) =>
      level.commands.includes(command) &&
      typeof text === 'string' &&
      text !== '' &&
      text === text.trim() &&
      text.length <= THEORY_LENGTH,
  );
  return valid ? Object.fromEntries(Object.entries(value)) : null;
}

function readHints(_: Level, value: unknown): OpenedHints | null {
  const { opened, wait } = record(value);
  if (!isCount(opened, HINT_COUNT) || !isCount(wait, HINT_WAIT)) return null;
  return { opened, wait };
}

const MAX_FILE_SIZE = 1_000_000;

/** Reads a file chosen by the player. Unlike a damaged save, a file is refused if anything is wrong. */
export function importSave(text: string): Save | null {
  if (text.length > MAX_FILE_SIZE) return null;
  const save = readSave(text);
  return save && same(JSON.parse(writeSave(save)), upgrade(parse(text))) ? save : null;
}

function same(expected: unknown, given: unknown): boolean {
  if (typeof expected !== 'object' || expected === null) return expected === given;
  if (typeof given !== 'object' || given === null) return false;
  const keys = Object.keys(expected);
  return (
    Array.isArray(expected) === Array.isArray(given) &&
    keys.length === Object.keys(given).length &&
    keys.every(
      (key) => Object.hasOwn(given, key) && same(record(expected)[key], record(given)[key]),
    )
  );
}

function parse(text: string | null): unknown {
  try {
    return JSON.parse(text ?? '');
  } catch {
    return null;
  }
}

const record = (value: unknown): Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};

/** Levels this version does not know are kept: a later one may bring them back. */
const isWin = (entry: [string, unknown]): entry is [string, number] =>
  /^\d+(\.\d+)?$/.test(entry[0]) && Number.isSafeInteger(entry[1]) && Number(entry[1]) > 0;

function readLook(level: Level, value: unknown): Look | null {
  const { shapes, colors } = record(value);
  const shapeEntries = Object.entries(record(shapes));
  const colorEntries = Object.entries(record(colors));
  const valid =
    typeof shapes === 'object' &&
    typeof colors === 'object' &&
    new Set(shapeEntries.map(([, shape]) => shape)).size === shapeEntries.length &&
    shapeEntries.every(
      ([command, shape]) =>
        level.commands.includes(command) && (shapesOf(level) as readonly unknown[]).includes(shape),
    ) &&
    colorEntries.every(
      ([interaction, color]) =>
        level.commands.includes(interaction.split('/')[0] ?? '') &&
        (COLORS as readonly unknown[]).includes(color),
    );
  if (!valid) return null;
  return {
    shapes: Object.fromEntries(shapeEntries) as Record<string, Shape>,
    colors: Object.fromEntries(colorEntries) as Record<string, Color>,
  };
}

function readGame({ level, seed, commands }: Readonly<Record<string, unknown>>): Save['game'] {
  const known = LEVELS.find(({ id }) => id === level);
  // The engine refuses any other seed.
  if (!known || !Number.isSafeInteger(seed) || Number(seed) < 0) return null;
  if (!Array.isArray(commands)) return null;
  if (!commands.every((command) => known.commands.includes(command))) return null;
  return { level: known.id, seed: seed as number, commands };
}
