import { playMove, resumeGame, startGame } from '@game/engine';
import { LEVELS, level0, level1, level3 } from '@game/levels';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { startingLook, withColor, withShape } from '../src/look';
import { EMPTY_SAVE, importSave, isOpen, readSave, withGame, writeSave } from '../src/save';

const play = (commands: readonly string[]) => resumeGame(level0, 7, commands);
const forward = (times: number) => Array<string>(times).fill('forward');
const read = (data: unknown) => readSave(JSON.stringify(data));

describe('save', () => {
  it('gives back the game, the wins, the looks and the sound', () => {
    const colored = withColor(startingLook(level3), { command: 'jump', result: 'neutral' }, 'blue');
    const look = withShape(colored, 'jump', 'circle');
    const save = {
      ...withGame(EMPTY_SAVE, 7, play(forward(10))),
      looks: { '3': look },
      sound: false,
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
      won: { '0': 10, '1': -1, '2': 'x', '6': 8 },
      looks: {
        '0': { shapes: { forward: 'hexagon' }, colors: {} },
        '1': { shapes: { unknown: 'circle' }, colors: {} },
        '2': { shapes: { left: 'circle' } },
        '3': { shapes: { jump: 'circle' }, colors: { 'jump/neutral': 'red' } },
        '4': { shapes: {}, colors: { 'unknown/neutral': 'red' } },
      },
      game: { level: '0', seed: 7, commands: ['forward', 'fly'] },
    });
    expect(save).toEqual({
      won: { '0': 10, '6': 8 },
      looks: { '3': { shapes: { jump: 'circle' }, colors: { 'jump/neutral': 'red' } } },
      game: null,
      sound: true,
    });
  });

  it('imports a file only when all of it is valid', () => {
    const save = withGame(EMPTY_SAVE, 7, play(forward(10)));
    const valid = JSON.parse(writeSave(save));
    expect(importSave(JSON.stringify(valid, null, 2))).toEqual(save);
    const hostile = [
      { ...valid, version: 2 },
      { ...valid, version: '1' },
      { ...valid, extra: '<script>' },
      { ...valid, won: { '0': 10, '1': '10' } },
      { ...valid, won: [] },
      { ...valid, looks: { '99': { shapes: {}, colors: {} } } },
      { ...valid, game: { ...valid.game, commands: ['fly'] } },
      { ...valid, game: { ...valid.game, seed: 1.5 } },
      { ...valid, game: { ...valid.game, seed: -1 } },
      { ...valid, sound: 'yes' },
      { version: 1 },
      [],
      null,
    ].map((data) => JSON.stringify(data));
    const polluted = writeSave(save).replace('"won":{', '"won":{"__proto__":{"0":1},');
    for (const text of ['', '{', ...hostile, polluted, ' '.repeat(1_000_000) + writeSave(save)]) {
      expect(importSave(text), text.slice(0, 80)).toBeNull();
    }
  });

  it('refuses a save from a newer version, so that it is not overwritten', () => {
    expect(read({ version: 2 })).toBeNull();
  });

  it('never fails, whatever the browser gives back', () => {
    const part = fc.jsonValue();
    const shaped = fc.record({ version: fc.constant(1), won: part, looks: part, game: part });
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
