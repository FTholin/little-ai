import type { Level } from '@game/engine';
import type { Side } from './tile';

type Command = 'touch' | 'move' | 'flip';

/** The ten tiles of the carousel, from the one in front of the robot to the last one to come. */
type State = readonly [Side, ...Side[]];

/** Tiles that stay as they are left. The result is the side perceived before moving on. */
export const level9: Level<State, Command, Side | 'unseen'> = {
  id: '9',
  commands: ['touch', 'move', 'flip'],
  shuffled: true,
  appearance: {
    shapes: { touch: 'square', move: 'triangle-right', flip: 'circle' },
    colors: { good: 'green', bad: 'red', unseen: 'orange' },
  },
  threadLength: 100,
  start: ['bad', 'good', 'bad', 'good', 'bad', 'good', 'bad', 'good', 'bad', 'good'],
  play(state, command) {
    const [side, ...others] = state;
    switch (command) {
      case 'touch':
        return { state, result: side, points: 0 };
      case 'move':
        return {
          state: [...others, side] as unknown as State,
          result: side,
          points: side === 'good' ? 1 : 0,
        };
      case 'flip':
        return {
          state: [side === 'good' ? 'bad' : 'good', ...others],
          result: 'unseen',
          points: 0,
        };
    }
  },
};
