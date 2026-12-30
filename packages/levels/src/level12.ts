import type { Level } from '@game/engine';
import { closedRoom, type RoomCommand, type RoomResult, type RoomState } from './room';

/** A corridor of two cells, to be named by the player. */
export const level12: Level<RoomState, RoomCommand, RoomResult> = {
  ...closedRoom(
    [
      '###', //
      '#S#',
      '#.#',
      '###',
    ],
    { turn: -1, forward: 4, wall: -4 },
  ),
  id: '12',
  shuffled: true,
  appearance: null,
};
