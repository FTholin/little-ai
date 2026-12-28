import type { Level } from '@game/engine';

type Command = 'leftTile' | 'rightTile';
type Result = 'pleasant' | 'unpleasant';

/** Two tiles tip in opposition. The state is the previous command. */
export const level2: Level<Command | null, Command, Result> = {
  id: '2',
  commands: ['leftTile', 'rightTile'],
  shuffled: false,
  appearance: {
    shapes: { leftTile: 'circle', rightTile: 'square' },
    colors: { pleasant: 'green', unpleasant: 'red' },
  },
  threadLength: 100,
  start: null,
  play(previous, command) {
    return command === previous
      ? { state: command, result: 'unpleasant', points: -1 }
      : { state: command, result: 'pleasant', points: 1 };
  },
};
