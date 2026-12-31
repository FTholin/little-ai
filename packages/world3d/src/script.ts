import type { Level } from '@game/engine';
import {
  level0,
  level1,
  level2,
  level3,
  level4,
  level5,
  level6,
  level7,
  level8,
  level9,
  level10,
  level11,
  level12,
  level13,
  level14,
} from '@game/levels';
import type {
  Move,
  PathStage,
  PathStep,
  RoomStage,
  RoomStep,
  Side,
  Spot,
  Stage,
  Step,
  StepEvent,
  Tile,
} from './stage';

/** One move with the types of its level. */
interface Play<State, Command, Result> {
  readonly command: Command;
  readonly result: Result;
  readonly stateBefore: State;
  readonly state: State;
}

/** What a level tells about a move. The rest of the step is the same for every level. */
type Told<S extends Step> = Omit<S, 'move' | 'before'> & { readonly before?: S['before'] };
type Part = Told<PathStep>;
type RoomPart = Told<RoomStep>;

/**
 * How to show a level. A script only reads what the engine computed:
 * the world before the move, the world after it, and the perceived result.
 */
interface Script<State, Command, Result, S extends Stage = PathStage> {
  open(state: State): S;
  step(
    play: Play<State, Command, Result>,
    stage: S,
    move: Move,
  ): S extends RoomStage ? RoomPart : Part;
}

const other = (side: Side): Side => (side === 'left' ? 'right' : 'left');

/** The robot meets a tile: it appears with the look it had just before the move. */
const meet = (stage: PathStage, side: Side, face: Tile['face']): PathStage => ({
  ...stage,
  [side]: { ...stage[side], face, met: stage[side]?.met ?? null },
});

const IN_THE_MIDDLE: PathStage = { layout: 'near', robot: { place: 'center', facing: 'right' } };

const oneAheadOneBehind = script(level0, {
  open: () => IN_THE_MIDDLE,
  step({ command }, stage, move) {
    const ahead = command === 'forward';
    const toward = ahead ? 'right' : 'left';
    const face = ahead ? 'round' : 'flat';
    return {
      event: ahead ? 'pushAhead' : 'pushBehind',
      gesture: 'push',
      toward,
      before: meet(stage, toward, face),
      after: { ...stage, [toward]: { face, met: move } },
    };
  },
});

const twoOrientations = script(level1, {
  open: (facing) => ({ ...IN_THE_MIDDLE, robot: { place: 'center', facing } }),
  step({ command, state, stateBefore }, stage, move) {
    const robot = { place: 'center', facing: state } as const;
    if (command === 'turnAround') {
      return {
        event: 'turnAround',
        gesture: 'turn',
        toward: state,
        after: { ...stage, robot },
      };
    }
    const toward = command === 'goLeft' ? 'left' : 'right';
    return {
      event: toward === stateBefore ? 'pushFacing' : 'pushBackwards',
      gesture: 'push',
      toward,
      before: meet(stage, toward, 'round'),
      after: { ...stage, robot, [toward]: { face: 'round', met: move } },
    };
  },
});

/** `null` for the jump of level 3, and before the first move. */
const sideOf = (command: string | null): Side | null =>
  command === 'leftTile' ? 'left' : command === 'rightTile' ? 'right' : null;

/** Levels 2 and 3: the tile under the robot is lowered, the other one is raised. */
const tippingTiles = {
  open(lowered: string | null): PathStage {
    const side = sideOf(lowered);
    const robot = { place: side ?? 'center', facing: side ? other(side) : 'right' } as const;
    return { layout: 'lying', robot };
  },
  step(play: Play<string | null, string, string>, stage: PathStage, move: Move): Part {
    const toward = sideOf(play.command);
    const opened = tippingTiles.open(play.state);
    if (!toward) {
      return {
        event: 'vanish',
        gesture: 'vanish',
        toward: stage.robot.facing,
        // The robot lands in the middle, and every tile is gone.
        after: { ...opened, robot: { ...opened.robot, facing: stage.robot.facing } },
      };
    }
    const lowered = sideOf(play.stateBefore) === toward;
    const opposite = stage[other(toward)];
    return {
      event: lowered ? 'pressLowered' : 'pressRaised',
      gesture: 'hop',
      toward,
      before: meet(stage, toward, lowered ? 'flat' : 'round'),
      after: {
        ...opened,
        [toward]: { face: 'flat', met: move },
        [other(toward)]: opposite && { ...opposite, face: 'round' },
      },
    };
  },
};

const backAndForth = script(level4, {
  open({ previous }): PathStage {
    const side = previous === 'goLeft' ? 'left' : 'right';
    return { layout: 'apart', robot: { place: previous ? side : 'center', facing: side } };
  },
  step({ command, state, stateBefore }, stage, move) {
    const toward = command === 'goLeft' ? 'left' : 'right';
    const full = (repeated: boolean) => (repeated ? 'flat' : 'round');
    const robot = { place: toward, facing: toward } as const;
    const opposite = stage[other(toward)];
    const after: PathStage = {
      ...stage,
      robot,
      [toward]: { face: full(state.repeated), met: move },
      // The tile left behind fills up again.
      [other(toward)]: opposite && { ...opposite, face: 'round' },
    };
    if (stateBefore.previous !== command) {
      const before = meet(stage, toward, 'round');
      return { event: 'arrive', gesture: 'travel', toward, before, after };
    }
    return {
      event: stateBefore.repeated ? 'nextPush' : 'firstPush',
      gesture: 'push',
      toward,
      before: meet(stage, toward, full(stateBefore.repeated)),
      after,
    };
  },
});

const faceOf = (side: string): Tile['face'] => (side === 'good' ? 'round' : 'flat');

interface TilePlay {
  readonly command: 'touch' | 'eat' | 'flip' | 'move';
  readonly result: string;
  /** The side in front of the robot, before and after the move. */
  readonly sideBefore: string;
  readonly side: string;
}

/** Levels 5 to 10: the robot acts on a tile with two sides. */
function atTile(
  { command, result, sideBefore, side }: TilePlay,
  stage: PathStage,
  move: Move,
): Part {
  const back = stage.right?.back ?? null;
  const before = meet(
    { ...stage, right: stage.right ?? { face: 'flat', met: null, back } },
    'right',
    faceOf(sideBefore),
  );
  const shared = { toward: 'right', before } as const;
  const event = (round: StepEvent, flat: StepEvent) => (result === 'good' ? round : flat);
  switch (command) {
    case 'touch': {
      const right = { face: faceOf(side), met: move, back };
      return {
        ...shared,
        gesture: 'touch',
        event: event('touchRound', 'touchFlat'),
        after: { ...stage, right },
      };
    }
    case 'eat':
      // The next tile stays hidden until the robot meets it.
      return {
        ...shared,
        gesture: 'eat',
        event: event('eatRound', 'eatFlat'),
        after: IN_THE_MIDDLE,
      };
    case 'flip': {
      const unseen = result === 'unseen';
      const right = {
        face: faceOf(side),
        // A side that was not perceived keeps the color of the last move that met it.
        met: unseen ? back : move,
        back: stage.right?.met ?? null,
      };
      return {
        ...shared,
        gesture: 'flip',
        event: unseen ? 'flipUnseen' : event('flipToRound', 'flipToFlat'),
        after: { ...stage, right },
      };
    }
    case 'move': {
      const [next, ...others] = stage.ring as NonNullable<PathStage['ring']>;
      const left = { face: faceOf(sideBefore), met: move, back };
      return {
        ...shared,
        gesture: 'pass',
        event: event('passRound', 'passFlat'),
        after: { ...stage, right: next, ring: [...others, left] },
      };
    }
  }
}

/** Levels 5 to 8: one tile at a time. */
const oneTile = {
  open: () => IN_THE_MIDDLE,
  step(
    play: Play<typeof level5.start, (typeof level5.commands)[number], string>,
    stage: PathStage,
    move: Move,
  ): Part {
    const { command, result, state, stateBefore } = play;
    return atTile({ command, result, sideBefore: stateBefore.side, side: state.side }, stage, move);
  },
};

/** Levels 9 and 10: ten tiles that come back. */
const carousel = {
  open: ([, ...others]: typeof level9.start): PathStage => ({
    ...IN_THE_MIDDLE,
    layout: 'carousel',
    ring: others.map(() => undefined),
  }),
  step(
    play: Play<typeof level9.start, (typeof level9.commands)[number], string>,
    stage: PathStage,
    move: Move,
  ): Part {
    const { command, result, state, stateBefore } = play;
    return atTile({ command, result, sideBefore: stateBefore[0], side: state[0] }, stage, move);
  },
};

const AHEAD = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] } as const;

/** From level 11: the robot learns the room cell by cell. */
const room = (width: number, height: number) => ({
  open: (state: typeof level11.start): RoomStage => ({
    layout: 'room',
    width,
    height,
    robot: state,
    known: [{ x: state.x, y: state.y, wall: false, met: null }],
  }),
  step(play: Play<typeof level11.start, string, string>, stage: RoomStage, move: Move): RoomPart {
    const { command, result, state, stateBefore } = play;
    if (command === 'turnLeft' || command === 'turnRight') {
      const gesture = command === 'turnLeft' ? 'rotateLeft' : 'rotateRight';
      return { event: command, gesture, after: { ...stage, robot: state } };
    }
    const [right, down] = AHEAD[stateBefore.facing];
    const [x, y] = [stateBefore.x + right, stateBefore.y + down];
    const wall = result === 'wall';
    const isAhead = (spot: Spot) => spot.x === x && spot.y === y;
    const others = stage.known.filter((spot) => !isAhead(spot));
    const met = stage.known.find(isAhead)?.met ?? null;
    const gesture = wall ? 'bump' : 'advance';
    return {
      ...(command === 'forward'
        ? { event: gesture, gesture }
        : { event: wall ? 'feelWall' : 'feelFree', gesture: 'feel' }),
      before: { ...stage, known: [...others, { x, y, wall, met }] },
      after: { ...stage, robot: state, known: [...others, { x, y, wall, met: move }] },
    };
  },
});

/** Any script, once its level is forgotten. */
type AnyScript = Script<unknown, string, string, Stage>;

const SCRIPTS: Readonly<Record<string, AnyScript>> = Object.fromEntries([
  oneAheadOneBehind,
  twoOrientations,
  script(level2, tippingTiles),
  script(level3, tippingTiles),
  backAndForth,
  script(level5, oneTile),
  script(level6, oneTile),
  script(level7, oneTile),
  script(level8, oneTile),
  script(level9, carousel),
  script(level10, carousel),
  script(level11, room(4, 4)),
  script(level12, room(3, 4)),
  script(level13, room(5, 5)),
  script(level14, room(5, 5)),
]);

/** Ties a script to its level. The types are checked here, then forgotten as in `LEVELS`. */
function script<State, Command extends string, Result extends string, S extends Stage>(
  level: Level<State, Command, Result>,
  part: Script<State, Command, Result, S>,
) {
  return [level.id, part as unknown as AnyScript] as const;
}

function scriptOf(level: Level) {
  const found = SCRIPTS[level.id];
  if (!found) throw new RangeError(`Level ${level.id} has no 3D world yet.`);
  return found;
}

/** The world when the light turns on, before the robot meets anything. */
export const openStage = (level: Level, state: unknown): Stage => scriptOf(level).open(state);

/** Shows one more move, from what could be seen until then. */
export function nextStep(level: Level, stage: Stage, move: Move): Step {
  const part = scriptOf(level).step(move, stage, move);
  // A level always gives stages and gestures of the same kind.
  return { before: stage, ...part, move } as Step;
}

/** `true` if the level can be shown. */
export const hasWorld = (level: Level) => level.id in SCRIPTS;
