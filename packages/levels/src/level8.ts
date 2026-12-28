import type { Level } from '@game/engine';
import { level7 } from './level7';
import type { Side, TileCommand, TileState } from './tile';

/** Level 7, but the robot does not perceive the side it has just flipped. */
export const level8: Level<TileState, TileCommand, Side | 'unseen'> = {
  ...level7,
  id: '8',
  appearance: null,
  play(state, command) {
    const effect = level7.play(state, command);
    return command === 'flip' ? { ...effect, result: 'unseen' } : effect;
  },
};
