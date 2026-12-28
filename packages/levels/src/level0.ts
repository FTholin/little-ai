import type { Level } from '@game/engine';

type Command = 'forward' | 'backward';
type Result = 'pleasant' | 'neutral';

/** One tile ahead, one tile behind. The world never changes. */
export const level0: Level<null, Command, Result> = {
  id: '0',
  commands: ['forward', 'backward'],
  shuffled: true,
  appearance: {
    shapes: { forward: 'circle', backward: 'square' },
    colors: { pleasant: 'green', neutral: 'orange' },
  },
  threadLength: 100,
  start: null,
  play(state, command) {
    return command === 'forward'
      ? { state, result: 'pleasant', points: 1 }
      : { state, result: 'neutral', points: 0 };
  },
};
