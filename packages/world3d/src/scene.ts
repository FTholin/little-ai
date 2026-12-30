import type { Shape } from '@game/engine';
import {
  CircleGeometry,
  CylinderGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { type Drawing, draw, recolor } from './cartoon';
import { APPEAR, arc, type Clip, ease, type Motion, mix } from './clip';
import { createRobot, EYE_HEIGHT, REACH } from './robot';
import { angleOf, createRoom, halfSizeOf, placeOf } from './room';
import {
  inRoom,
  type PathStage,
  type PathStep,
  type RoomStage,
  type Side,
  type Stage,
  type Step,
  type Tile,
} from './stage';
import {
  CAROUSEL,
  createTile,
  DISTANCE,
  GROUND,
  HOME,
  PAINT,
  type Paint,
  signOf,
  type TileModel,
  thicknessOf,
  tileX as tileXOf,
} from './tile';
import { tokenGeometry } from './token';

export type { Paint } from './tile';
export type View = 'outside' | 'robot';

const SIDES = ['left', 'right'] as const;
const opposite = (side: Side): Side => (side === 'left' ? 'right' : 'left');

/** Where the robot stops when it travels to a tile. */
const NEXT_TO_TILE = 1.1;
/** How high the robot is on a lowered tile. */
const ON_TILE = 0.35;
/** Less than a quarter turn, so that its face stays visible. */
const HEADING = 1.08;

/** Where the shape of the command appears when the robot touches nothing. */
const OVERHEAD = 1.8;

const OUTSIDE_FOV = 32;
const ROBOT_FOV = 68;
const TARGET = new Vector3(0, 1.15, 0);
/** What must always fit in the picture, from its center. */
const HALF_HEIGHT = { near: 1.9, apart: 1.9, lying: 2.2, carousel: 2.2 };
const MARGIN = 1.35;
/** From the robot to the far side of the carousel, both at the same distance from the center. */
const CAROUSEL_HALF_WIDTH = 3.9;
/** How far the ground goes past the tiles. */
const EDGE = 0.6;
const ROOM_TILT = 0.85;
const TILT_LIMITS = [0.03, 1.35] as const;

const BLINK_EVERY = 4600;
const BLINK = 120;
export interface WorldScene {
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  /** Shows a world at once, without any animation. */
  show(stage: Stage, paint: Paint): void;
  /** Animates a move. A move still being animated ends at once. */
  play(step: Step, shape: Shape | undefined, paint: Paint): void;
  resize(width: number, height: number): void;
  /** Turns the outside camera around the scene, in radians. */
  turn(angle: number, tilt: number): void;
  setView(view: View): void;
  /** Moves everything to a time in milliseconds. Returns `false` if the picture did not change. */
  update(now: number): boolean;
}

/**
 * The robot and its world in 3D. It shows the steps it receives and knows no rule.
 * It draws nothing itself: the game gives `scene` and `camera` to a renderer.
 */
export function createScene({ calm }: { calm: boolean }): WorldScene {
  const scene = new Scene();
  const camera = new PerspectiveCamera(OUTSIDE_FOV, 1, 0.1, 80);
  const robot = createRobot();
  const world = new Group();
  scene.add(robot.root, world);
  const grounds = new Map<PathStage['layout'], Drawing>();
  const shadow = new Mesh(
    new CircleGeometry(0.95, 32).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: '#5a3b2a', transparent: true, opacity: 0.28 }),
  );
  shadow.position.y = 0.005;
  scene.add(shadow);

  const tokens = new Map<Shape | undefined, Drawing>();
  let token: Drawing | null = null;
  let models: Partial<Record<Side, TileModel>> = {};
  /** The other tiles of the carousel, by place. */
  let ring: TileModel[] = [];
  const room = createRoom();
  let shown: Stage | null = null;

  let animation: { clips: readonly Clip[]; end: () => void } | null = null;
  let startedAt: number | null = null;
  let changed = true;
  let eyesOpen = true;

  let view: View = 'outside';
  let angle = 0;
  let tilt = 0.2;

  function showPath(stage: PathStage, paint: Paint) {
    if (shown?.layout !== stage.layout) {
      models = {};
      ring = [];
    }
    world.clear();
    world.add(groundOf(stage.layout));
    for (const side of SIDES) {
      const tile = stage[side];
      if (!tile) continue;
      models[side] ??= createTile(side, stage.layout);
      models[side].show(tile, paint);
      world.add(models[side].root);
    }
    stage.ring?.forEach((tile, place) => {
      ring[place] ??= createTile('right', stage.layout);
      if (!tile) return;
      ring[place].show(tile, paint);
      ring[place].turnTo(ringAngle(place));
      world.add(ring[place].root);
    });
    robot.root.position.set(robotX(stage), robotY(stage), 0);
    robot.root.rotation.y = headingOf(stage.robot.facing);
  }

  function showRoom(stage: RoomStage, paint: Paint) {
    // Seen from higher up, so that a wall does not hide the robot.
    if (shown?.layout !== stage.layout) tilt = ROOM_TILT;
    world.clear();
    world.add(room.root);
    room.show(stage, paint);
    const { x, z } = placeOf(stage, stage.robot);
    robot.root.position.set(x, 0, z);
    robot.root.rotation.y = angleOf(stage);
  }

  function show(stage: Stage, paint: Paint) {
    if (stage.layout === 'room') showRoom(stage, paint);
    else showPath(stage, paint);
    robot.body.rotation.set(0, 0, 0);
    robot.antenna.rotation.z = 0;
    if (token) token.visible = false;
    token = null;
    animation = null;
    shown = stage;
    changed = true;
  }

  function groundOf(layout: PathStage['layout']) {
    const width = 2 * (DISTANCE[layout] + (layout === 'lying' ? 2 : 1) * EDGE);
    const known = grounds.get(layout);
    if (known) {
      known.rotation.y = 0;
      return known;
    }
    const ground =
      layout === 'carousel'
        ? carouselGround()
        : draw(world, new RoundedBoxGeometry(width, 0.24, 2.7, 3, 0.1), GROUND, {
            at: [0, -0.13, 0],
          });
    grounds.set(layout, ground);
    return ground;
  }

  /** A round plate that turns, with a mark for each of its ten tiles. */
  function carouselGround() {
    const { center, radius, step } = CAROUSEL;
    const plate = new CylinderGeometry(radius + EDGE, radius + EDGE, 0.24, 48);
    const ground = draw(world, plate, GROUND, { at: [center, -0.13, 0] });
    for (let place = 0; place < 10; place++) {
      const [x, z] = [-radius * Math.cos(place * step), radius * Math.sin(place * step)];
      const mark = draw(ground, new CylinderGeometry(0.3, 0.3, 0.02, 24), '#d9a866', {
        at: [x, 0.125, z],
        outlined: false,
      });
      mark.rotation.y = place * step;
    }
    return ground;
  }

  function play(step: Step, shape: Shape | undefined, paint: Paint) {
    const mood = () => robot.setMood(step.move.points);
    if (calm) {
      show(step.after, paint);
      mood();
      return;
    }
    const known = shown;
    show(step.before, paint);
    const {
      parts,
      contact,
      x,
      y,
      z = 0,
    } = inRoom(step)
      ? room.move(step, known as RoomStage | null, robot, paint)
      : pathMotion(step, known as PathStage | null, paint);
    const flying = tokenOf(shape);
    recolor(flying, PAINT[paint(step.move)]);
    token = flying;
    const clips: Clip[] = [
      ...parts,
      [contact, 1, mood],
      [
        contact,
        1000,
        (t) => {
          flying.visible = true;
          flying.position.set(x, y + 1.1 * t, z + 0.9);
          flying.scale.setScalar(0.7 * Math.min(1, 0.2 + t * 6, 0.001 + (1 - t) * 5));
        },
      ],
      reaction(step, Math.max(...parts.map(([start, duration]) => start + duration))),
    ];
    animation = { clips, end: () => show(step.after, paint) };
    startedAt = null;
  }

  function tokenOf(shape: Shape | undefined) {
    const known = tokens.get(shape) ?? draw(scene, tokenGeometry(shape), PAINT.white);
    tokens.set(shape, known);
    known.visible = false;
    return known;
  }

  /** A new tile appears just before the robot meets it. */
  function pathMotion(step: PathStep, known: PathStage | null, paint: Paint): Motion {
    const model = step.before[step.toward] && models[step.toward];
    const motion = gesture(step, paint);
    if (!model || known?.[step.toward]) return motion;
    return { ...motion, parts: [[0, APPEAR, (t) => model.setSize(ease(t))], ...motion.parts] };
  }

  function gesture(step: PathStep, paint: Paint): Motion {
    const { toward, before, after } = step;
    const { root, body } = robot;
    const sign = signOf(toward);
    const from = root.position.clone();
    const to = { x: robotX(after), y: robotY(after) };
    const turned = headingOf(after.robot.facing);
    const heading = root.rotation.y;
    const tileX = tileXOf(toward, before.layout);
    const edge = tileX - sign * thicknessOf(before[toward]?.face ?? 'flat');
    const reach = edge - sign * REACH;

    /** The tile takes the color and the shape it has after the move. */
    const settle = (side: Side, start: number): Clip[] => {
      const [old, next, model] = [before[side], after[side], models[side]];
      if (!old || !next || !model) return [];
      const [flat, round] = [old, next].map(({ face }) => (face === 'round' ? 1 : 0)) as [
        0 | 1,
        0 | 1,
      ];
      return [
        [start, 1, () => model.setPaint(next, paint)],
        [start, 180, (t) => model.setRoundness(mix(flat, round, ease(t)))],
      ];
    };
    const moveTile = (run: (tile: Group, t: number) => void) => (t: number) => {
      const { root: tile } = models[toward] as TileModel;
      run(tile, t);
    };
    const moveX = (a: number, b: number) => (t: number) => {
      root.position.x = mix(a, b, ease(t));
    };

    switch (step.gesture) {
      case 'push': {
        const parts: Clip[] = [
          [APPEAR, 220, moveX(from.x, reach)],
          ...settle(toward, 400),
          [
            420,
            260,
            moveTile((tile, t) => {
              tile.rotation.z = -sign * 0.12 * arc(t);
            }),
          ],
          [420, 280, moveX(reach, from.x)],
        ];
        return { parts, contact: 400, x: edge, y: 1.1 };
      }
      case 'eat': {
        const parts: Clip[] = [
          [APPEAR, 240, moveX(from.x, reach)],
          [
            440,
            240,
            moveTile((tile, t) => {
              tile.position.x = mix(tileX, edge - sign * 0.3, t);
              models[toward]?.setSize(1 - t);
            }),
          ],
          [560, 300, moveX(reach, from.x)],
        ];
        return { parts, contact: 440, x: edge, y: 1.1 };
      }
      case 'pass': {
        const left = after.ring?.at(-1) as Tile;
        const parts: Clip[] = [
          [APPEAR, 220, moveX(from.x, reach)],
          [420, 1, () => models[toward]?.setPaint(left, paint)],
          [420, 280, moveX(reach, from.x)],
          [
            620,
            480,
            (t) => {
              const turned = CAROUSEL.step * ease(t);
              models[toward]?.turnTo(turned);
              ring.forEach((model, place) => {
                model.turnTo(ringAngle(place) + turned);
              });
              groundOf(before.layout).rotation.y = turned;
            },
          ],
        ];
        return { parts, contact: 420, x: edge, y: 1.1 };
      }
      case 'touch': {
        const near = from.x + (reach - from.x) * 0.72;
        const parts: Clip[] = [
          [
            APPEAR,
            260,
            (t) => {
              moveX(from.x, near)(t);
              body.rotation.x = 0.3 * ease(t);
            },
          ],
          ...settle(toward, 460),
          [
            460,
            260,
            moveTile((tile, t) => {
              tile.rotation.z = -sign * 0.05 * arc(t);
            }),
          ],
          [
            640,
            280,
            (t) => {
              moveX(near, from.x)(t);
              body.rotation.x = 0.3 * (1 - ease(t));
            },
          ],
        ];
        return { parts, contact: 460, x: edge, y: 1.1 };
      }
      case 'flip': {
        const side = before[toward]?.face === 'round' ? 0 : 1;
        const parts: Clip[] = [
          [
            APPEAR,
            480,
            moveTile((tile, t) => {
              tile.position.y = 0.72 + 0.6 * arc(t);
              tile.rotation.y = Math.PI * ((1 + sign) / 2 + ease(t));
            }),
          ],
          [
            APPEAR,
            480,
            (t) => {
              root.position.y = 0.4 * arc(t);
            },
          ],
        ];
        return { parts, contact: APPEAR + 480, x: tileX - sign * (0.2 + side * 0.34), y: 1.1 };
      }
      case 'travel': {
        const parts: Clip[] = [
          [
            0,
            200,
            (t) => {
              root.rotation.y = mix(heading, turned, ease(t));
            },
          ],
          [120, 460, moveX(from.x, to.x)],
          ...settle(toward, 580),
          ...settle(opposite(toward), 300),
        ];
        return { parts, contact: 580, x: to.x, y: OVERHEAD };
      }
      case 'hop': {
        const parts: Clip[] = [
          [
            APPEAR,
            420,
            (t) => {
              moveX(from.x, to.x)(t);
              root.position.y = mix(from.y, to.y, t) + 0.55 * arc(t);
              root.rotation.y = mix(heading, turned, ease(t));
            },
          ],
          ...settle(toward, 580),
          ...settle(opposite(toward), 580),
        ];
        return { parts, contact: 620, x: to.x, y: OVERHEAD };
      }
      case 'vanish': {
        const parts: Clip[] = [
          [
            0,
            520,
            (t) => {
              moveX(from.x, 0)(t);
              root.position.y = mix(from.y, 0, t) + 0.75 * arc(t);
            },
          ],
          [
            260,
            260,
            (t) => {
              for (const side of SIDES) models[side]?.setSize(1 - ease(t));
            },
          ],
        ];
        return { parts, contact: 520, x: 0, y: OVERHEAD };
      }
      case 'turn': {
        const parts: Clip[] = [
          [
            0,
            420,
            (t) => {
              root.rotation.y = mix(heading, turned, ease(t));
              root.position.y = 0.25 * arc(t);
            },
          ],
        ];
        return { parts, contact: 300, x: 0, y: OVERHEAD };
      }
    }
  }

  /** The robot jumps with joy, shakes its head or leans, depending on the points. */
  function reaction({ move: { points }, after }: Step, start: number): Clip {
    const ground = after.layout === 'room' ? 0 : robotY(after);
    const { root, body } = robot;
    if (points > 0) {
      return [
        start,
        520,
        (t) => {
          root.position.y = ground + 0.36 * Math.abs(Math.sin(2 * Math.PI * t));
        },
      ];
    }
    if (points < 0) {
      return [
        start,
        520,
        (t) => {
          body.rotation.y = 0.28 * Math.sin(5 * Math.PI * t) * (1 - t);
        },
      ];
    }
    return [
      start,
      460,
      (t) => {
        body.rotation.z = 0.14 * arc(t);
      },
    ];
  }

  function placeCamera() {
    const { position, rotation } = robot.root;
    const inside = view === 'robot';
    robot.root.visible = !inside;
    shadow.visible = !inside;
    shadow.position.x = position.x;
    shadow.position.z = position.z;
    shadow.scale.setScalar(1 / (1 + position.y));
    camera.fov = inside ? ROBOT_FOV : OUTSIDE_FOV;
    camera.updateProjectionMatrix();
    if (inside) {
      // From its eyes, straight along the path and a little down.
      // In a room, it looks further down, at the cell in front of it.
      const [straight, far, high] =
        (shown as Stage).layout === 'room' ? [1, 1.9, -0.1] : [Math.PI / 2 / HEADING, 3, 0.35];
      const direction = rotation.y * straight;
      const [forward, aside] = [Math.sin(direction), Math.cos(direction)];
      camera.position.set(
        position.x + 0.5 * forward,
        position.y + EYE_HEIGHT,
        position.z + 0.5 * aside,
      );
      camera.lookAt(position.x + far * forward, position.y + high, position.z + far * aside);
      return;
    }
    const slope = Math.tan(MathUtils.degToRad(OUTSIDE_FOV / 2));
    const { halfWidth, halfHeight } = frameOf(shown as Stage);
    const distance = 1 + Math.max(halfHeight, halfWidth / camera.aspect) / slope;
    camera.position.setFromSphericalCoords(distance, Math.PI / 2 - tilt, angle).add(TARGET);
    camera.lookAt(TARGET);
  }

  robot.setMood(0);

  return {
    scene,
    camera,
    show,
    play,
    resize(width, height) {
      camera.aspect = width / height;
      changed = true;
    },
    turn(byAngle, byTilt) {
      angle += byAngle;
      tilt = MathUtils.clamp(tilt + byTilt, ...TILT_LIMITS);
      changed = true;
    },
    setView(next) {
      view = next;
      changed = true;
    },
    update(now) {
      if (!shown) return false;
      const open = calm || now % BLINK_EVERY > BLINK;
      if (open !== eyesOpen) {
        robot.setEyes(open);
        eyesOpen = open;
        changed = true;
      }
      if (animation) {
        const { clips, end } = animation;
        startedAt ??= now;
        const elapsed = now - startedAt;
        for (const [start, duration, run] of clips) {
          if (elapsed >= start) run(Math.min(1, (elapsed - start) / duration));
        }
        robot.antenna.rotation.z = 0.12 * Math.sin(elapsed / 70) * Math.exp(-elapsed / 900);
        if (clips.every(([start, duration]) => elapsed >= start + duration)) end();
        changed = true;
      }
      if (!changed) return false;
      placeCamera();
      token?.quaternion.copy(camera.quaternion);
      changed = false;
      return true;
    },
  };
}

/** What must fit in the picture, from its center. */
function frameOf(stage: Stage) {
  if (stage.layout === 'room') {
    const { width, height } = halfSizeOf(stage);
    // Any side of the room can come to the front when the camera turns.
    return { halfWidth: Math.max(width, height) + 0.6, halfHeight: Math.max(width, height) };
  }
  const { layout } = stage;
  const halfWidth = layout === 'carousel' ? CAROUSEL_HALF_WIDTH : DISTANCE[layout];
  return { halfWidth: halfWidth + MARGIN, halfHeight: HALF_HEIGHT[layout] };
}

const headingOf = (facing: Side) => signOf(facing) * HEADING;

const robotX = ({ layout, robot: { place } }: PathStage) =>
  place === 'center'
    ? HOME[layout]
    : signOf(place) * (layout === 'apart' ? NEXT_TO_TILE : DISTANCE[layout]);

/** The next tile comes from behind the carousel, and the one just left moves to its front. */
const ringAngle = (place: number) => -(place + 1) * CAROUSEL.step;

/** The robot stands on the tile it lowered, once that tile can be seen. */
const robotY = ({ layout, robot: { place }, ...tiles }: PathStage) =>
  layout === 'lying' && place !== 'center' && tiles[place] ? ON_TILE : 0;
