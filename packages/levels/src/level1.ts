import type { Level } from '@game/engine';

type Direction = 'left' | 'right';
type Command = 'goLeft' | 'goRight' | 'turnAround';
type Result = 'pleasant' | 'unpleasant' | 'neutral';

/** The robot only enjoys going towards the side it is facing. */
export const level1: Level<Direction, Command, Result> = {
  id: '1',
  commands: ['goLeft', 'goRight', 'turnAround'],
  shuffled: true,
  appearance: {
    shapes: { goLeft: 'triangle-right', goRight: 'square', turnAround: 'circle' },
    colors: { pleasant: 'green', unpleasant: 'red', neutral: 'orange' },
  },
  threadLength: 100,
  start: 'left',
  play(state, command) {
    if (command === 'turnAround') {
      return { state: state === 'left' ? 'right' : 'left', result: 'neutral', points: 0 };
    }
    const side = command === 'goLeft' ? 'left' : 'right';
    return side === state
      ? { state, result: 'pleasant', points: 1 }
      : { state, result: 'unpleasant', points: -1 };
  },
};
