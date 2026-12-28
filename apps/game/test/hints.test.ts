import { playMove, startGame } from '@game/engine';
import { level0, level1, level2, level3, level5 } from '@game/levels';
import { expect, it } from 'vitest';
import { hintFor } from '../src/hints';
import { texts } from '../src/texts';

const nothing = { replayed: 0, named: false, helped: false };
const after = (level: Parameters<typeof startGame>[0], commands: string[]) =>
  commands.reduce(playMove, startGame(level, 1));

it('guides the first moves of level 0 until the win', () => {
  const hint = (commands: string[]) => hintFor(after(level0, commands), nothing);
  expect(hint([])).toBe(texts.hints.discover);
  expect(hint(['forward'])).toBe(texts.hints.other);
  expect(hint(['forward', 'backward'])).toBe(texts.hints.prefer);
  expect(hint(['forward', 'backward', 'forward', 'forward', 'forward'])).toBe(texts.hints.goal);
  expect(hint(Array(10).fill('forward'))).toBeNull();
});

it('removes a hint once its gesture is done', () => {
  const one = after(level1, ['goLeft', 'goLeft', 'goLeft']);
  expect(hintFor(one, nothing)).toBe(texts.hints.replay);
  expect(hintFor(one, { ...nothing, replayed: 1 })).toBeNull();

  const two = after(level2, ['leftTile', 'leftTile', 'leftTile']);
  expect(hintFor(two, { ...nothing, replayed: 1 })).toBe(texts.hints.sequence);
  expect(hintFor(two, { ...nothing, replayed: 2 })).toBeNull();

  const three = after(level3, ['jump', 'jump']);
  expect(hintFor(three, nothing)).toBe(texts.hints.name);
  expect(hintFor(three, { ...nothing, named: true })).toBeNull();
});

it('points to the hints in level 5, until one is opened', () => {
  expect(hintFor(after(level5, []), nothing)).toBeNull();
  const five = after(level5, Array(5).fill('touch'));
  expect(hintFor(five, nothing)).toBe(texts.hints.ask);
  expect(hintFor(five, { ...nothing, helped: true })).toBeNull();
});
