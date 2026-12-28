import type { Level } from '@game/engine';

type Command = 'leftTile' | 'rightTile' | 'jump';
type Result = 'pleasant' | 'unpleasant' | 'neutral';

/** The tiles of level 2, plus a jump that counts as the previous command. */
export const level3: Level<Command | null, Command, Result> = {
  id: '3',
  commands: ['leftTile', 'rightTile', 'jump'],
  shuffled: true,
  appearance: null,
  threadLength: 100,
  start: null,
  play(previous, command) {
    if (command === 'jump') return { state: command, result: 'neutral', points: 0 };
    return command === previous
      ? { state: command, result: 'unpleasant', points: -1 }
      : { state: command, result: 'pleasant', points: 1 };
  },
};
