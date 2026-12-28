export type Side = 'good' | 'bad';
export type TileCommand = 'touch' | 'eat' | 'flip';

export interface TileState {
  /** Side shown by the tile in front of the robot. */
  readonly side: Side;
  /** Side the next tile will show. Flipping the current tile does not change it. */
  readonly next: Side;
}

/** Points of the moves that differ from one level to another. */
interface Points {
  readonly good: number;
  readonly flip: number;
}

const opposite = (side: Side): Side => (side === 'good' ? 'bad' : 'good');

/** The rules shared by levels 5 to 8. The result is the perceived side. */
export const twoSidedTile = (points: Points) => ({
  commands: ['touch', 'eat', 'flip'] as const,
  shuffled: true,
  threadLength: 100,
  start: { side: 'bad', next: 'good' } as TileState,
  play(state: TileState, command: TileCommand) {
    const { side, next } = state;
    switch (command) {
      case 'touch':
        return { state, result: side, points: 0 };
      case 'eat':
        return {
          state: { side: next, next: opposite(next) },
          result: side,
          points: side === 'good' ? points.good : -10,
        };
      case 'flip':
        return {
          state: { side: opposite(side), next },
          result: opposite(side),
          points: points.flip,
        };
    }
  },
});
