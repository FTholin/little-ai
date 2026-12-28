import type { Level } from '@game/engine';
import { level5 } from './level5';
import type { Side, TileCommand, TileState } from './tile';

/** Level 5, to be named by the player. */
export const level6: Level<TileState, TileCommand, Side> = {
  ...level5,
  id: '6',
  appearance: null,
};
