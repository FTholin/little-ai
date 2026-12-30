import type { Level } from '@game/engine';
import { closedRoom, type RoomCommand, type RoomResult, type RoomState } from './room';

/** A square room of four cells. */
export const level11: Level<RoomState, RoomCommand, RoomResult> = {
  ...closedRoom(
    [
      '####', //
      '#S.#',
      '#..#',
      '####',
    ],
    { turn: -1, forward: 3, wall: -3 },
  ),
  id: '11',
  shuffled: false,
  appearance: {
    shapes: {
      turnLeft: 'half-circle-left',
      forward: 'triangle-up',
      turnRight: 'half-circle-right',
    },
    colors: { free: 'green', wall: 'red', turned: 'orange' },
  },
};
