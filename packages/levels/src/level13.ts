import type { Level } from '@game/engine';
import {
  closedRoom,
  type RoomResult,
  type RoomState,
  type SensingCommand,
  withFrontSensor,
} from './room';

/** A ring of eight cells around a wall. The robot can touch what is in front of it. */
export const level13: Level<RoomState, SensingCommand, RoomResult> = {
  ...withFrontSensor(
    closedRoom(
      [
        '#####', //
        '#...#',
        '#S#.#',
        '#...#',
        '#####',
      ],
      { turn: -4, forward: 4, wall: -10 },
    ),
  ),
  id: '13',
  shuffled: true,
  appearance: {
    shapes: {
      turnLeft: 'half-circle-left',
      forward: 'triangle-up',
      turnRight: 'half-circle-right',
      touchFront: 'square',
    },
    colors: { free: 'green', wall: 'red', turned: 'orange' },
  },
};
