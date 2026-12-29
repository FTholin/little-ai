import type { Level } from '@game/engine';
import { type Side, type TileCommand, type TileState, twoSidedTile } from './tile';

/** Flipping the tile is free, and still shows the new side. */
export const level7: Level<TileState, TileCommand, Side> = {
  ...twoSidedTile({ good: 2, flip: 0 }),
  id: '7',
  appearance: null,
};
