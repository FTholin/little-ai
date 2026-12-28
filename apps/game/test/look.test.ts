import { level0, level3 } from '@game/levels';
import { describe, expect, it } from 'vitest';
import { colorOf, startingLook, withColor, withShape } from '../src/look';

describe('look of a level', () => {
  it('starts with the shapes and colors of the rules', () => {
    const look = startingLook(level0);
    expect(look.shapes).toEqual({ forward: 'circle', backward: 'square' });
    expect(colorOf(level0, look, { command: 'forward', result: 'pleasant' })).toBe('green');
  });

  it('starts neutral when the player names everything', () => {
    const look = startingLook(level3);
    expect(look.shapes).toEqual({});
    expect(colorOf(level3, look, { command: 'jump', result: 'neutral' })).toBe('white');
  });

  it('colors one interaction, not the other results of the same command', () => {
    const look = withColor(
      startingLook(level3),
      { command: 'leftTile', result: 'pleasant' },
      'blue',
    );
    expect(colorOf(level3, look, { command: 'leftTile', result: 'pleasant' })).toBe('blue');
    expect(colorOf(level3, look, { command: 'leftTile', result: 'unpleasant' })).toBe('white');
    expect(colorOf(level3, look, { command: 'rightTile', result: 'pleasant' })).toBe('white');
  });

  it('swaps shapes instead of giving the same one twice', () => {
    const swapped = withShape(startingLook(level0), 'forward', 'square');
    expect(swapped.shapes).toEqual({ forward: 'square', backward: 'circle' });

    const named = withShape(startingLook(level3), 'jump', 'circle');
    const taken = withShape(named, 'leftTile', 'circle');
    expect(taken.shapes).toEqual({ jump: undefined, leftTile: 'circle' });
  });

  it('keeps a shape that is chosen again', () => {
    expect(withShape(startingLook(level0), 'forward', 'circle').shapes.forward).toBe('circle');
  });
});
