import type { Game } from '@game/engine';

export type Move = Game['moves'][number];

/** Every world of levels 0 to 10 is seen from the side, and the robot faces the left or the right. */
export type Place = 'left' | 'center' | 'right';
export type Side = Exclude<Place, 'center'>;

export interface Tile {
  /** The good side is round, the bad side is flat. */
  readonly face: 'round' | 'flat';
  /** The last move that met this side. It gives the tile its color. `null` if it was only guessed. */
  readonly met: Move | null;
  /** Only for a tile with two sides: the last move that met the hidden one. */
  readonly back?: Move | null;
}

/** What can be seen at one moment. A tile that the robot has not met yet is missing. */
export interface Stage {
  /**
   * `near`: standing tiles, that the robot reaches from the middle.
   * `apart`: standing tiles, too far for that, so the robot travels.
   * `lying`: tiles on the ground, that the robot stands on.
   * `carousel`: like `near`, but the tile on the right is one of the ten of a carousel.
   */
  readonly layout: 'near' | 'apart' | 'lying' | 'carousel';
  readonly robot: { readonly place: Place; readonly facing: Side };
  readonly left?: Tile | undefined;
  readonly right?: Tile | undefined;
  /** Only for a carousel: its nine other tiles, from the next one to the one just left. */
  readonly ring?: readonly (Tile | undefined)[];
}

export type Gesture =
  'push' | 'turn' | 'hop' | 'vanish' | 'travel' | 'touch' | 'eat' | 'flip' | 'pass';

/** What happened during a move, in enough detail to be described in one sentence. */
export type StepEvent =
  | 'pushAhead'
  | 'pushBehind'
  | 'pushFacing'
  | 'pushBackwards'
  | 'turnAround'
  | 'pressRaised'
  | 'pressLowered'
  | 'vanish'
  | 'arrive'
  | 'firstPush'
  | 'nextPush'
  | 'touchRound'
  | 'touchFlat'
  | 'eatRound'
  | 'eatFlat'
  | 'flipToRound'
  | 'flipToFlat'
  | 'flipUnseen'
  | 'passRound'
  | 'passFlat';

/** A move to show: from the tile the robot meets to what the world looks like afterwards. */
export interface Step {
  readonly move: Move;
  readonly event: StepEvent;
  readonly gesture: Gesture;
  /** The side the robot acts on. */
  readonly toward: Side;
  /** The world before the move, with the tile that the robot is about to meet. */
  readonly before: Stage;
  readonly after: Stage;
}
