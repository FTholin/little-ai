import type { Level } from '@game/engine';

type Side = 'good' | 'bad';
type Command = 'touch' | 'eat' | 'flip';

interface State {
  /** Side shown by the tile in front of the robot. */
  readonly side: Side;
  /** Side the next tile will show. Flipping the current tile does not change it. */
  readonly next: Side;
}

const opposite = (side: Side): Side => (side === 'good' ? 'bad' : 'good');

/** A two-sided tile, to be checked before eating it. The result is the perceived side. */
export const level5: Level<State, Command, Side> = {
  id: '5',
  commands: ['touch', 'eat', 'flip'],
  shuffled: true,
  appearance: {
    shapes: { touch: 'square', eat: 'triangle-right', flip: 'circle' },
    colors: { good: 'green', bad: 'red' },
  },
  threadLength: 100,
  start: { side: 'bad', next: 'good' },
  play(state, command) {
    const { side, next } = state;
    switch (command) {
      case 'touch':
        return { state, result: side, points: 0 };
      case 'eat':
        return {
          state: { side: next, next: opposite(next) },
          result: side,
          points: side === 'good' ? 3 : -10,
        };
      case 'flip':
        return {
          state: { side: opposite(side), next },
          result: opposite(side),
          points: -1,
        };
    }
  },
};
