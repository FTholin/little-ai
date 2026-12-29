import { type Level, playSequence } from '@game/engine';
import { LEVELS, level0, level1, level2, level3, level4, level5, level8 } from '@game/levels';
import { hasWorld, nextStep, openStage, type Stage, type Step } from '@game/world3d';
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
const last = (level: Level, commands: string[]) => show(level, commands).at(-1)?.after as Stage;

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
          const { move, after, before, toward } = step;
          expect(move).toEqual(playSequence(level, commands)[hidden + index]);
          // The robot always stands where the state says, no matter when the light was turned on.
          expect(after.robot.place).toBe(openStage(level, move.state).robot.place);
          // The tile the robot met takes the color of this very move.
          const met = step.gesture !== 'turn' && step.event !== 'flipUnseen';
          if (after[toward] && met) expect(after[toward]?.met).toBe(move);
          expect(before.layout).toBe(after.layout);
          if (['5', '6', '7', '8'].includes(level.id)) {
            const { side } = (move as unknown as { stateBefore: { side: string } }).stateBefore;
            expect(before.right?.face).toBe(side === 'good' ? 'round' : 'flat');
          }
          const pleasant = ['pushAhead', 'pushFacing', 'pressRaised', 'firstPush', 'eatRound'];
          expect(pleasant.includes(step.event)).toBe(move.points > 0);
        });
      }),
    );
  });

  it('keeps a tile hidden until the robot meets it', () => {
    for (const level of LEVELS) {
      const { left, right } = openStage(level, level.start);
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
