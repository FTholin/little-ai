import { type Level, playSequence, type Shape } from '@game/engine';
import { LEVELS, level0, level2, level3, level11 } from '@game/levels';
import { nextStep, openStage } from '@game/world3d';
import { createScene, type Paint } from '@game/world3d/scene';
import { type Object3D, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

const paint: Paint = ({ points }) => (points > 0 ? 'green' : 'red');
const FRAME = 16;
/** Longer than any animation. */
const LONG = 4000;

/** Where everything visible is, to compare two pictures. */
function picture(scene: Object3D) {
  scene.updateMatrixWorld(true);
  const places: string[] = [];
  scene.traverseVisible((object) => {
    places.push(object.matrixWorld.elements.map((value) => (value + 0).toFixed(4)).join());
  });
  return places.sort();
}

function openLevel(level: Level, calm = false) {
  const world = createScene({ calm });
  let stage = openStage(level, level.start);
  let now = 10_000;
  world.resize(800, 400);
  world.show(stage, paint);
  const wait = (duration: number, each = () => {}) => {
    for (const end = now + duration; now < end; now += FRAME) {
      world.update(now);
      each();
    }
  };
  const play = (commands: string[], shape?: Shape, pause = LONG, each = () => {}) => {
    for (const move of playSequence(level, commands)) {
      const step = nextStep(level, stage, move);
      stage = step.after;
      world.play(step, shape, paint);
      wait(pause, each);
    }
  };
  return { world, play, wait, stage: () => stage };
}

/** Meets every kind of step of every level. */
const journey = (level: Level) => [...level.commands, ...level.commands].flatMap((c) => [c, c, c]);

describe('3D scene', () => {
  it('ends every animation on the world that the step describes', () => {
    for (const level of LEVELS) {
      const { world, play, stage } = openLevel(level);
      play(journey(level), 'triangle-right');
      const animated = picture(world.scene);
      world.show(stage(), paint);
      expect(animated, level.id).toEqual(picture(world.scene));
    }
  });

  it('stays right when the player is faster than the animations', () => {
    for (const level of LEVELS) {
      const slow = openLevel(level);
      const fast = openLevel(level);
      slow.play(journey(level), 'square');
      fast.play(journey(level), 'square', 100);
      fast.wait(LONG);
      expect(picture(fast.world.scene), level.id).toEqual(picture(slow.world.scene));
    }
  });

  it('accepts a first move played before anything was shown, while the 3D was loading', () => {
    for (const level of LEVELS) {
      for (const command of level.commands) {
        const world = createScene({ calm: false });
        const [move] = playSequence(level, [command]);
        if (!move) throw new Error('Expected one move.');
        const step = nextStep(level, openStage(level, level.start), move);
        world.play(step, 'square', paint);
        for (let now = 0; now < LONG; now += FRAME) world.update(now);
        const animated = picture(world.scene);
        world.show(step.after, paint);
        expect(animated, `${level.id}/${command}`).toEqual(picture(world.scene));
      }
    }
  });

  it('never shows an impossible position', () => {
    for (const level of LEVELS) {
      const { world, play } = openLevel(level);
      let largest = 0;
      play(journey(level), 'circle', 1500, () => {
        world.scene.traverse(({ position, scale }) => {
          // An impossible value stays, because `Math.max` keeps `NaN`.
          largest = Math.max(largest, ...position.toArray().map(Math.abs), ...scale.toArray());
        });
      });
      expect(largest, level.id).toBeLessThan(10);
    }
  });

  it('goes straight to the result when animations are reduced', () => {
    const calm = openLevel(level2 as Level, true);
    const animated = openLevel(level2 as Level);
    calm.play(['leftTile', 'rightTile'], undefined, FRAME);
    animated.play(['leftTile', 'rightTile']);
    expect(picture(calm.world.scene)).toEqual(picture(animated.world.scene));
  });

  it('only asks for a new picture when something changed', () => {
    const { world, wait, play } = openLevel(level3 as Level);
    expect(createScene({ calm: false }).update(0)).toBe(false);
    wait(LONG * 2);
    // Its eyes blink, then nothing moves.
    expect(world.update(4600 * 5)).toBe(true);
    expect(world.update(4600 * 5 + 200)).toBe(true);
    expect(world.update(4600 * 5 + 216)).toBe(false);
    play(['jump'], undefined, FRAME);
    expect(world.update(4600 * 5 + 300)).toBe(true);
  });

  it('turns the camera around the scene without going under the ground', () => {
    const { world } = openLevel(level0 as Level);
    world.update(200);
    const start = world.camera.position.clone();
    world.turn(Math.PI, -5);
    world.update(216);
    expect(world.camera.position.z).toBeCloseTo(
      -world.camera.position.distanceTo(new Vector3(0, 1.15, 0)),
      1,
    );
    expect(world.camera.position.y).toBeGreaterThan(1);
    world.turn(Math.PI, 5);
    world.update(232);
    expect(world.camera.position.y).toBeGreaterThan(start.y);
  });

  it('looks through the eyes of the robot, then comes back', () => {
    const { world } = openLevel(level0 as Level);
    world.setView('robot');
    world.update(200);
    const direction = world.camera.getWorldDirection(new Vector3());
    // It faces the right, and does not see itself.
    expect(direction.x).toBeGreaterThan(0.8);
    const hidden = picture(world.scene).length;
    world.setView('outside');
    world.update(216);
    expect(world.camera.position.z).toBeGreaterThan(5);
    expect(picture(world.scene).length).toBeGreaterThan(hidden);
  });

  it('looks through the eyes of the robot in a room, at the cell in front of it', () => {
    const { world, play } = openLevel(level11 as Level);
    play(['turnLeft']);
    world.setView('robot');
    world.update(100_000);
    const direction = world.camera.getWorldDirection(new Vector3());
    // Its left is the right of the map.
    expect(direction.x).toBeGreaterThan(0.5);
    expect(direction.z).toBeCloseTo(0);
    expect(direction.y).toBeLessThan(-0.3);
  });

  it('fits in a tall picture as well as in a wide one', () => {
    for (const level of LEVELS) {
      const { world, play } = openLevel(level);
      play([...level.commands]);
      for (const [width, height] of [
        [300, 500],
        [900, 200],
      ] as const) {
        world.resize(width, height);
        world.update(200);
        world.camera.updateMatrixWorld();
        for (const x of [-3, 3].map((side) => (level.id === '4' ? side : side * 0.8))) {
          const corner = new Vector3(x, 0, 1).project(world.camera);
          expect(Math.abs(corner.x)).toBeLessThan(1);
          expect(Math.abs(corner.y)).toBeLessThan(1);
        }
      }
    }
  });
});
