import type { Game } from '@game/engine';

export type Move = Game['moves'][number];

/** In levels 0 to 10, the world is seen from the side, and the robot faces the left or the right. */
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
export interface PathStage {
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

/** Where the robot looks on the map of a room, seen from above. */
export type Heading = 'up' | 'right' | 'down' | 'left';

/** A cell of a room, which is free or a wall. */
export interface Spot {
  readonly x: number;
  readonly y: number;
  readonly wall: boolean;
  /** The last move that met it. `null` for the cell where the robot was at first. */
  readonly met: Move | null;
}

/** From level 11, the robot moves around a room. */
export interface RoomStage {
  readonly layout: 'room';
  /** The size of the map, walls included. */
  readonly width: number;
  readonly height: number;
  readonly robot: { readonly x: number; readonly y: number; readonly facing: Heading };
  /** The cells the robot has met, the last one at the end. */
  readonly known: readonly Spot[];
}

export type Stage = PathStage | RoomStage;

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
  | 'passFlat'
  | 'advance'
  | 'bump'
  | 'feelFree'
  | 'feelWall'
  | 'turnLeft'
  | 'turnRight';

/** A move to show: from what the robot meets to what the world looks like afterwards. */
interface AnyStep<S extends Stage> {
  readonly move: Move;
  readonly event: StepEvent;
  /** The world before the move, with what the robot is about to meet. */
  readonly before: S;
  readonly after: S;
}

export interface PathStep extends AnyStep<PathStage> {
  readonly gesture: Gesture;
  /** The side the robot acts on. */
  readonly toward: Side;
}

export interface RoomStep extends AnyStep<RoomStage> {
  readonly gesture: 'advance' | 'bump' | 'feel' | 'rotateLeft' | 'rotateRight';
}

export type Step = PathStep | RoomStep;

/** `true` for a step in a room. */
export const inRoom = (step: Step): step is RoomStep => step.after.layout === 'room';
