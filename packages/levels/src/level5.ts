import type { Level } from '@game/engine';
import { type Side, type TileCommand, type TileState, twoSidedTile } from './tile';

/** A two-sided tile, to be checked before eating it. */
export const level5: Level<TileState, TileCommand, Side> = {
  ...twoSidedTile({ good: 3, flip: -1 }),
  id: '5',
  appearance: {
    shapes: { touch: 'square', eat: 'triangle-right', flip: 'circle' },
    colors: { good: 'green', bad: 'red' },
  },
};
