import { type Level, playSequence } from '@game/engine';
import {
  LEVELS,
  level0,
  level1,
  level2,
  level3,
  level4,
  level5,
  level8,
  level9,
  level11,
  level12,
  level13,
} from '@game/levels';
import {
  hasWorld,
  inRoom,
  nextStep,
  openStage,
  type PathStage,
  type RoomStage,
  type Step,
} from '@game/world3d';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

function show(level: Level, commands: string[], hidden = 0): Step[] {
  const moves = playSequence(level, commands);
  let stage = openStage(level, moves[hidden - 1]?.state ?? level.start);
  return moves.slice(hidden).map((move) => {
    const step = nextStep(level, stage, move);
    stage = step.after;
    return step;
  });
}
const events = (level: Level, commands: string[]) => show(level, commands).map((s) => s.event);
const last = (level: Level, commands: string[]) => show(level, commands).at(-1)?.after as PathStage;

describe('what each move shows', () => {
  it('level 0: a round tile ahead, a flat one behind', () => {
    expect(events(level0, ['forward', 'backward'])).toEqual(['pushAhead', 'pushBehind']);
    const { left, right } = last(level0, ['forward', 'backward']);
    expect([left?.face, right?.face]).toEqual(['flat', 'round']);
  });

  it('level 1: the robot likes the side it is facing', () => {
    expect(events(level1, ['goLeft', 'goRight', 'turnAround', 'goRight'])).toEqual([
      'pushFacing',
      'pushBackwards',
      'turnAround',
      'pushFacing',
    ]);
    expect(last(level1, ['turnAround']).robot.facing).toBe('right');
  });

  it('level 2: one tile is lowered, the other one is raised', () => {
    expect(events(level2, ['leftTile', 'leftTile', 'rightTile'])).toEqual([
      'pressRaised',
      'pressLowered',
      'pressRaised',
    ]);
    const { robot, left, right } = last(level2, ['leftTile', 'rightTile']);
    expect(robot).toEqual({ place: 'right', facing: 'left' });
    expect([left?.face, right?.face]).toEqual(['round', 'flat']);
  });

  it('level 3: a jump makes the tiles disappear', () => {
    expect(events(level3, ['rightTile', 'jump', 'rightTile'])).toEqual([
      'pressRaised',
      'vanish',
      'pressRaised',
    ]);
    const { robot, left, right } = last(level3, ['leftTile', 'rightTile', 'jump']);
    expect(robot.place).toBe('center');
    expect([left, right]).toEqual([undefined, undefined]);
  });

  it('level 4: a tile is only good once, until the robot leaves', () => {
    expect(events(level4, ['goLeft', 'goLeft', 'goLeft', 'goRight', 'goLeft', 'goLeft'])).toEqual([
      'arrive',
      'firstPush',
      'nextPush',
      'arrive',
      'arrive',
      'firstPush',
    ]);
    const { left, right } = last(level4, ['goLeft', 'goLeft', 'goRight', 'goRight']);
    expect([left?.face, right?.face]).toEqual(['round', 'flat']);
  });

  it('level 5: a tile with two sides, touched, flipped and eaten', () => {
    expect(events(level5, ['touch', 'flip', 'touch', 'flip', 'eat', 'eat'])).toEqual([
      'touchFlat',
      'flipToRound',
      'touchRound',
      'flipToFlat',
      'eatFlat',
      'eatRound',
    ]);
    const { right } = last(level5, ['touch', 'flip']);
    // The side that was just touched is now behind.
    expect(right?.back).toMatchObject({ command: 'touch', result: 'bad' });
    expect(last(level5, ['touch', 'eat']).right).toBeUndefined();
  });

  it('level 8: the side that was not perceived has no color until the robot touches it', () => {
    expect(events(level8, ['flip', 'touch', 'eat'])).toEqual([
      'flipUnseen',
      'touchRound',
      'eatRound',
    ]);
    expect(last(level8, ['flip']).right).toEqual({ face: 'round', met: null, back: null });
    const touched = last(level8, ['touch', 'flip']).right;
    expect(touched).toMatchObject({ face: 'round', met: null, back: { result: 'bad' } });
    // Flipped back, the side it touched before is still known.
    expect(last(level8, ['touch', 'flip', 'flip']).right).toMatchObject({
      face: 'flat',
      met: { command: 'touch', result: 'bad' },
      back: null,
    });
  });
});

describe('the carousel of levels 9 and 10', () => {
  const round = Array<string>(10).fill('move');
  const faces = ({ right, ring = [] }: PathStage) => [right, ...ring].map((tile) => tile?.face);

  it('shows a tile only once the robot has met it', () => {
    const start = openStage(level9 as Level, level9.start) as PathStage;
    expect(faces(start)).toEqual(Array(10).fill(undefined));
    expect(events(level9, ['touch', 'move', 'move', 'flip'])).toEqual([
      'touchFlat',
      'passFlat',
      'passRound',
      'flipUnseen',
    ]);
    const { right, ring } = last(level9, ['touch', 'move', 'flip']);
    expect(right).toEqual({ face: 'flat', met: null, back: null });
    expect(ring?.at(-1)).toMatchObject({ face: 'flat', met: { command: 'move' } });
    expect(ring?.slice(0, 8)).toEqual(Array(8).fill(undefined));
  });

  it('brings every tile back as the robot left it', () => {
    const [first, ...others] = faces(last(level9, round));
    expect([first, ...others]).toEqual(
      Array.from({ length: 10 }, (_, place) => (place % 2 === 0 ? 'flat' : 'round')),
    );
    expect(faces(last(level9, ['flip', ...round]))).toEqual(['round', ...others]);
  });
});

describe('the rooms from level 11', () => {
  const room = (level: Level, commands: string[]) =>
    show(level, commands).at(-1)?.after as RoomStage;
  const cells = ({ known }: RoomStage) => known.map(({ x, y, wall }) => [x, y, wall]);

  it('shows a cell only once the robot has met it', () => {
    const start = openStage(level11 as Level, level11.start) as RoomStage;
    expect(cells(start)).toEqual([[1, 1, false]]);
    expect(events(level11, ['turnRight', 'forward', 'turnLeft', 'forward'])).toEqual([
      'turnRight',
      'bump',
      'turnLeft',
      'advance',
    ]);
    expect(cells(room(level11, ['turnRight', 'forward', 'turnLeft', 'forward']))).toEqual([
      [1, 1, false],
      [0, 1, true],
      [1, 2, false],
    ]);
  });

  it('shows what the robot touches, without moving it', () => {
    expect(events(level13, ['touchFront', 'turnLeft', 'touchFront'])).toEqual([
      'feelFree',
      'turnLeft',
      'feelWall',
    ]);
    const { robot, known } = room(level13, ['touchFront', 'turnLeft', 'touchFront']);
    expect(robot).toEqual({ x: 1, y: 2, facing: 'right' });
    expect(known.map(({ x, y, wall }) => [x, y, wall])).toEqual([
      [1, 2, false],
      [1, 3, false],
      [2, 2, true],
    ]);
  });

  it('colors a cell with the last move that met it, and keeps it when the robot leaves', () => {
    const { robot, known } = room(level12, ['forward', 'forward', 'turnLeft']);
    expect(robot).toEqual({ x: 1, y: 2, facing: 'right' });
    expect(known.map(({ met }) => met?.result)).toEqual([undefined, 'free', 'wall']);
  });
});

const PLEASANT = [
  'pushAhead',
  'pushFacing',
  'pressRaised',
  'firstPush',
  'eatRound',
  'passRound',
  'advance',
];

describe('every level', () => {
  const games = fc
    .constantFrom(...LEVELS)
    .chain((level) =>
      fc.tuple(
        fc.constant(level),
        fc.array(fc.constantFrom(...level.commands), { minLength: 1, maxLength: 20 }),
        fc.nat({ max: 5 }),
      ),
    );

  it('shows the state and the result computed by the engine, whatever is played', () => {
    fc.assert(
      fc.property(games, ([level, commands, hidden]) => {
        const steps = show(level, commands, hidden);
        steps.forEach((step, index) => {
          const { move } = step;
          expect(move).toEqual(playSequence(level, commands)[hidden + index]);
          expect(PLEASANT.includes(step.event)).toBe(move.points > 0);
          if (inRoom(step)) {
            const { before, after } = step;
            expect(after.robot).toEqual(move.state);
            expect(before.robot).toEqual(move.stateBefore);
            const cell = after.known.find(({ x, y }) => x === after.robot.x && y === after.robot.y);
            expect(cell?.wall).toBe(false);
            if (move.result !== 'turned') {
              const met = after.known.at(-1);
              expect(met).toMatchObject({ wall: move.result === 'wall', met: move });
            }
            return;
          }
          const { after, before, toward } = step;
          // The robot always stands where the state says, no matter when the light was turned on.
          const opened = openStage(level, move.state) as PathStage;
          expect(after.robot.place).toBe(opened.robot.place);
          // The tile the robot met takes the color of this very move.
          const met = step.gesture === 'pass' ? after.ring?.at(-1) : after[toward];
          if (met && step.gesture !== 'turn' && step.event !== 'flipUnseen') {
            expect(met.met).toBe(move);
          }
          expect(before.layout).toBe(after.layout);
          if (['5', '6', '7', '8'].includes(level.id)) {
            const { side } = (move as unknown as { stateBefore: { side: string } }).stateBefore;
            expect(before.right?.face).toBe(side === 'good' ? 'round' : 'flat');
          }
          if (after.ring) {
            const { state } = move as unknown as { state: string[] };
            [after.right, ...after.ring].forEach((tile, place) => {
              if (tile) expect(tile.face).toBe(state[place] === 'good' ? 'round' : 'flat');
            });
          }
        });
      }),
    );
  });

  it('keeps a tile hidden until the robot meets it', () => {
    for (const level of LEVELS) {
      const { left, right } = openStage(level, level.start) as PathStage;
      expect([left, right]).toEqual([undefined, undefined]);
    }
    expect(last(level0, ['forward', 'forward']).left).toBeUndefined();
  });

  it('refuses a level without a world', () => {
    const level = { ...level0, id: '99' } as Level;
    expect(LEVELS.every(hasWorld)).toBe(true);
    expect(hasWorld(level)).toBe(false);
    expect(() => openStage(level, null)).toThrow(RangeError);
  });
});
