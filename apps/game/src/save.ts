import type { Color, Game, Level, Shape } from '@game/engine';
import { LEVELS } from '@game/levels';
import { COLORS, type Look, SHAPES } from './look';

const VERSION = 1;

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
}

export const EMPTY_SAVE: Save = { won: {}, looks: {}, game: null, sound: true };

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

export const writeSave = (save: Save) => JSON.stringify({ version: VERSION, ...save });

/**
 * Reads what the browser kept. A damaged part is dropped and the rest is kept.
 * Returns `null` for a save made by a newer version of the game, which must not be overwritten.
 */
export function readSave(text: string | null): Save | null {
  const data = record(parse(text));
  if (typeof data.version === 'number' && data.version > VERSION) return null;
  return {
    won: Object.fromEntries(Object.entries(record(data.won)).filter(isWin)),
    looks: Object.fromEntries(
      LEVELS.flatMap((level) => {
        const look = readLook(level, record(data.looks)[level.id]);
        return look ? [[level.id, look]] : [];
      }),
    ),
    game: readGame(record(data.game)),
    sound: data.sound !== false,
  };
}

const MAX_FILE_SIZE = 1_000_000;

/** Reads a file chosen by the player. Unlike a damaged save, a file is refused if anything is wrong. */
export function importSave(text: string): Save | null {
  if (text.length > MAX_FILE_SIZE) return null;
  const save = readSave(text);
  return save && same(JSON.parse(writeSave(save)), parse(text)) ? save : null;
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
        level.commands.includes(command) && (SHAPES as readonly unknown[]).includes(shape),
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
