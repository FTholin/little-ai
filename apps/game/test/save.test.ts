import { playMove, resumeGame, startGame } from '@game/engine';
import { LEVELS, level0, level1, level3 } from '@game/levels';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { startingLook, withColor, withShape } from '../src/look';
import {
  EMPTY_SAVE,
  hintsOf,
  importSave,
  isOpen,
  readSave,
  withChallenge,
  withGame,
  withMovePlayed,
  withNextHint,
  withoutProgress,
  withTheory,
  writeSave,
} from '../src/save';

const play = (commands: readonly string[]) => resumeGame(level0, 7, commands);
const forward = (times: number) => Array<string>(times).fill('forward');
const read = (data: unknown) => readSave(JSON.stringify(data));

describe('save', () => {
  it('gives back everything it was given', () => {
    const colored = withColor(startingLook(level3), { command: 'jump', result: 'neutral' }, 'blue');
    const look = withShape(colored, 'jump', 'circle');
    const save = {
      ...withGame(EMPTY_SAVE, 7, play(forward(10))),
      looks: { '3': look },
      sound: false,
      volume: 3,
      calm: true,
      language: 'en' as const,
      theories: { '0': { forward: '<b>Il avance</b>' }, '1': {} },
      hints: { '1': { opened: 2, wait: 1 } },
      challenges: { '1': 3 },
    };
    expect(save.won).toEqual({ '0': 10 });
    expect(readSave(writeSave(save))).toEqual(save);
  });

  it('rebuilds every level at the same move', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...LEVELS),
        fc.nat(),
        fc.array(fc.nat()),
        (level, seed, picks) => {
          const game = picks.reduce(
            (before, pick) =>
              playMove(before, level.commands[pick % level.commands.length] as string),
            startGame(level, seed),
          );
          const saved = readSave(writeSave(withGame(EMPTY_SAVE, seed, game)))?.game;
          expect(saved && resumeGame(level, saved.seed, saved.commands)).toEqual(game);
        },
      ),
    );
  });

  it('keeps the best number of moves', () => {
    const slow = withGame(EMPTY_SAVE, 7, play(['backward', ...forward(10)]));
    expect(slow.won).toEqual({ '0': 11 });
    const fast = withGame(slow, 7, play(forward(10)));
    expect(fast.won).toEqual({ '0': 10 });
    expect(withGame(fast, 7, play(['backward', ...forward(10)])).won).toEqual({ '0': 10 });
    expect(withGame(fast, 7, play([])).won).toEqual({ '0': 10 });
  });

  it('opens a level once the one before is won', () => {
    expect(isOpen(level0, EMPTY_SAVE)).toBe(true);
    expect(isOpen(level1, EMPTY_SAVE)).toBe(false);
    expect(isOpen(level1, { ...EMPTY_SAVE, won: { '0': 12 } })).toBe(true);
  });

  it('starts empty without a save or with an unreadable one', () => {
    for (const text of [null, '', '{', 'null', '3', '[]', '{"version":1}']) {
      expect(readSave(text)).toEqual(EMPTY_SAVE);
    }
  });

  it('drops only the damaged parts', () => {
    const save = read({
      version: 1,
      won: { '0': 10, '1': -1, '2': 'x', '99': 8 },
      looks: {
        '0': { shapes: { forward: 'hexagon' }, colors: {} },
        '1': { shapes: { unknown: 'circle' }, colors: {} },
        '2': { shapes: { left: 'circle' } },
        '3': { shapes: { jump: 'circle' }, colors: { 'jump/neutral': 'red' } },
        '4': { shapes: {}, colors: { 'unknown/neutral': 'red' } },
      },
      game: { level: '0', seed: 7, commands: ['forward', 'fly'] },
      theories: {
        '0': { forward: 'x'.repeat(91) },
        '1': {},
        '2': { unknown: 'x' },
        '3': { jump: 3 },
        '4': ['x'],
        '5': { eat: '  ' },
      },
      hints: { '1': { opened: 1, wait: 0 }, '2': { opened: 4, wait: 0 }, '3': { opened: 1 } },
      challenges: { '1': 4, '2': '3', '3': 0 },
      volume: 0,
      calm: 'yes',
      language: 'de',
    });
    expect(save).toEqual({
      won: { '0': 10, '99': 8 },
      looks: { '3': { shapes: { jump: 'circle' }, colors: { 'jump/neutral': 'red' } } },
      game: null,
      sound: true,
      volume: 7,
      calm: null,
      language: null,
      theories: { '1': {} },
      hints: { '1': { opened: 1, wait: 0 } },
      challenges: { '3': 0 },
    });
  });

  it('refuses what the game itself never writes', () => {
    const start = JSON.parse(writeSave(EMPTY_SAVE));
    const shapes = { leftTile: 'circle', rightTile: 'circle' };
    const refused = {
      'two commands with the same shape': { looks: { '3': { shapes, colors: {} } } },
      'a color that does not exist': {
        looks: { '3': { shapes: {}, colors: { 'jump/x': 'pink' } } },
      },
      'a look without colors': { looks: { '3': { shapes: {} } } },
      'an empty sentence': { theories: { '0': { forward: '' } } },
      'a negative count': { challenges: { '1': -1 } },
      'a level that is not a number': { won: { x1: 10 } },
      'a level followed by something else': { won: { '1x': 10 } },
      'commands that are not a list': { game: { level: '0', seed: 7, commands: 'forward' } },
      'a text instead of a part': { looks: 'x' },
    };
    for (const [what, part] of Object.entries(refused)) {
      expect(importSave(JSON.stringify({ ...start, ...part })), what).toBeNull();
    }
  });

  it('accepts the limits of what the game writes', () => {
    const save = {
      ...EMPTY_SAVE,
      theories: { '0': { forward: 'x'.repeat(90) } },
      challenges: { '1': 0 },
      game: { level: '0', seed: 0, commands: [] },
    };
    expect(importSave(writeSave(save))).toEqual(save);
  });

  it('imports a file only when all of it is valid', () => {
    const save = withGame(EMPTY_SAVE, 7, play(forward(10)));
    const valid = JSON.parse(writeSave(save));
    expect(importSave(JSON.stringify(valid, null, 2))).toEqual(save);
    const hostile = [
      { ...valid, version: 5 },
      { ...valid, theories: { '0': { forward: 'x'.repeat(91) } } },
      { ...valid, hints: { '1': { opened: 1, wait: 0, extra: 1 } } },
      { ...valid, challenges: { '1': 4 } },
      { ...valid, version: '1' },
      { ...valid, extra: '<script>' },
      { ...valid, won: { '0': 10, '1': '10' } },
      { ...valid, won: [] },
      { ...valid, looks: { '99': { shapes: {}, colors: {} } } },
      { ...valid, game: { ...valid.game, commands: ['fly'] } },
      { ...valid, game: { ...valid.game, seed: 1.5 } },
      { ...valid, game: { ...valid.game, seed: -1 } },
      { ...valid, sound: 'yes' },
      { ...valid, volume: 11 },
      { ...valid, volume: 2.5 },
      { ...valid, calm: 1 },
      { ...valid, language: 'de' },
      { version: 1 },
      [],
      null,
    ].map((data) => JSON.stringify(data));
    const polluted = writeSave(save).replace('"won":{', '"won":{"__proto__":{"0":1},');
    for (const text of ['', '{', ...hostile, polluted, ' '.repeat(1_000_000) + writeSave(save)]) {
      expect(importSave(text), text.slice(0, 80)).toBeNull();
    }
  });

  it('reads and imports a real save of version 1', () => {
    const old =
      '{"version":1,"won":{"0":10},"looks":{"0":{"shapes":{"forward":"circle","backward":"square"},"colors":{"forward/pleasant":"blue"}}},"game":{"level":"1","seed":42,"commands":["goLeft","turnAround"]},"sound":false}';
    const save = importSave(old);
    expect(save).toEqual(readSave(old));
    expect(save).toMatchObject({ won: { '0': 10 }, sound: false, theories: {}, hints: {} });
    expect(save?.game?.commands).toEqual(['goLeft', 'turnAround']);
    expect(JSON.parse(writeSave(save ?? EMPTY_SAVE)).version).toBe(4);
  });

  it('reads and imports a real save of version 2', () => {
    const old =
      '{"version":2,"won":{"0":10,"1":12},"looks":{},"game":null,"sound":false,"theories":{"0":{"forward":"Il avance"}},"hints":{"1":{"opened":2,"wait":1}},"challenges":{"1":3}}';
    const save = importSave(old);
    expect(save).toEqual(readSave(old));
    expect(save).toMatchObject({ sound: false, volume: 7, calm: null, challenges: { '1': 3 } });
    expect(save?.theories).toEqual({ '0': { forward: 'Il avance' } });
  });

  it('reads and imports a real save of version 3', () => {
    const old =
      '{"version":3,"won":{"0":10},"looks":{},"game":null,"sound":true,"volume":4,"calm":true,"theories":{},"hints":{},"challenges":{}}';
    const save = importSave(old);
    expect(save).toEqual(readSave(old));
    expect(save).toMatchObject({ won: { '0': 10 }, volume: 4, calm: true, language: null });
  });

  it('keeps the settings when the progress is erased', () => {
    const settings = { sound: false, volume: 2, calm: true, language: 'en' as const };
    const save = { ...withGame(EMPTY_SAVE, 7, play(forward(10))), ...settings };
    expect(withoutProgress(save)).toEqual({ ...EMPTY_SAVE, ...settings });
  });

  it('opens a hint right away, then one after every three moves', () => {
    let save = withNextHint(EMPTY_SAVE, level1);
    expect(hintsOf(save, level1)).toEqual({ opened: 1, wait: 3 });
    expect(withNextHint(save, level1)).toBe(save);
    for (const opened of [2, 3]) {
      for (let move = 0; move < 3; move++) save = withMovePlayed(save, level1);
      save = withNextHint(save, level1);
      expect(hintsOf(save, level1).opened).toBe(opened);
    }
    for (let move = 0; move < 5; move++) save = withMovePlayed(save, level1);
    expect(withNextHint(save, level1)).toBe(save);
    expect(hintsOf(save, level3)).toEqual({ opened: 0, wait: 0 });
  });

  it('keeps a theory as it was written, without its blank answers', () => {
    const save = withTheory(EMPTY_SAVE, level0, { forward: ' <i>oui</i> ', backward: '  ' });
    expect(save.theories).toEqual({ '0': { forward: '<i>oui</i>' } });
    expect(importSave(writeSave(save))).toEqual(save);
    const long = withTheory(EMPTY_SAVE, level0, { forward: `${'x'.repeat(89)} ${'y'.repeat(9)}` });
    expect(importSave(writeSave(long))).toEqual(long);
  });

  it('keeps the best result of a challenge', () => {
    const save = withChallenge(withChallenge(EMPTY_SAVE, level1, 2), level1, 1);
    expect(save.challenges).toEqual({ '1': 2 });
  });

  it('refuses a save from a newer version, so that it is not overwritten', () => {
    expect(read({ version: 5 })).toBeNull();
  });

  it('never fails, whatever the browser gives back', () => {
    const part = fc.jsonValue();
    const shaped = fc.record({
      version: fc.constantFrom(1, 2, 3, 4),
      won: part,
      looks: part,
      game: part,
      theories: fc.dictionary(fc.constantFrom('0', '1'), part),
      hints: fc.dictionary(fc.constantFrom('0', '1'), part),
      challenges: part,
      volume: part,
      calm: part,
      language: part,
    });
    fc.assert(
      fc.property(
        fc.oneof(
          fc.string(),
          fc.json(),
          shaped.map((data) => JSON.stringify(data)),
        ),
        (text) => {
          const save = readSave(text);
          if (save) expect(readSave(writeSave(save))).toEqual(save);
        },
      ),
    );
  });
});
