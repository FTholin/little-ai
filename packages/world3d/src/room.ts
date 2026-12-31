import { Group } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { type Drawing, draw, recolor } from './cartoon';
import { APPEAR, arc, type Clip, ease, type Motion, mix } from './clip';
import type { Robot } from './robot';
import type { Heading, RoomStage, RoomStep, Spot } from './stage';
import { GROUND, PAINT, type Paint, UNKNOWN } from './tile';

const CELL = 2.2;
const WALL = 0.8;
/** How far the robot goes towards a wall before it hits it. */
const NEAR_WALL = 0.3;
/** The same, when it only touches what is there. */
const WITHIN_REACH = 0.2;

/** The top of a map is the back of the scene, so a robot facing the bottom looks at the player. */
const ANGLES: Readonly<Record<Heading, number>> = {
  down: 0,
  right: Math.PI / 2,
  up: Math.PI,
  left: -Math.PI / 2,
};
export const angleOf = ({ robot }: RoomStage) => ANGLES[robot.facing];

/** Where a cell is in the scene, whose middle is the middle of the room. */
export const placeOf = ({ width, height }: RoomStage, { x, y }: { x: number; y: number }) => ({
  x: (x - (width - 1) / 2) * CELL,
  z: (y - (height - 1) / 2) * CELL,
});

/** What the camera must show, from the middle of the room. */
export const halfSizeOf = ({ width, height }: RoomStage) => ({
  width: (width * CELL) / 2,
  height: (height * CELL) / 2,
});

const keyOf = ({ x, y }: Spot) => `${x},${y}`;

export interface RoomModel {
  readonly root: Group;
  show(stage: RoomStage, paint: Paint): void;
  /**
   * The movements of a step. The room must already show the world before it.
   * `known` is what was on screen until then: nothing if the player was faster than the 3D.
   */
  move(step: RoomStep, known: RoomStage | null, robot: Robot, paint: Paint): Motion;
}

/** The cells that the robot met: flat when they are free, raised when they are walls. */
export function createRoom(): RoomModel {
  const root = new Group();
  const cells = new Map<string, Drawing>();
  const floor = new RoundedBoxGeometry(CELL * 0.95, 0.24, CELL * 0.95, 3, 0.08);
  const wall = new RoundedBoxGeometry(CELL * 0.95, WALL + 0.24, CELL * 0.95, 3, 0.12);

  const paintCell = (cell: Drawing, spot: Spot, paint: Paint) => {
    const unknown = spot.wall ? UNKNOWN : GROUND;
    recolor(cell, spot.met ? PAINT[paint(spot.met)] : unknown);
  };

  return {
    root,
    show(stage, paint) {
      root.clear();
      for (const spot of stage.known) {
        const key = keyOf(spot);
        const cell = cells.get(key) ?? draw(root, spot.wall ? wall : floor, UNKNOWN);
        cells.set(key, cell);
        const { x, z } = placeOf(stage, spot);
        cell.position.set(x, spot.wall ? WALL / 2 - 0.13 : -0.13, z);
        cell.scale.setScalar(1);
        paintCell(cell, spot, paint);
        root.add(cell);
      }
    },
    move({ gesture, before, after }, known, robot, paint) {
      const { position, rotation } = robot.root;
      const from = placeOf(before, before.robot);
      if (gesture === 'rotateLeft' || gesture === 'rotateRight') {
        const angle = angleOf(after);
        const start = angle + (gesture === 'rotateLeft' ? -1 : 1) * (Math.PI / 2);
        const spin: Clip = [
          0,
          420,
          (t) => {
            rotation.y = mix(start, angle, ease(t));
            position.y = 0.2 * arc(t);
          },
        ];
        return { parts: [spin], contact: 300, x: from.x, y: 1.8, z: from.z };
      }
      // Both steps end with the cell that the robot met.
      const spot = after.known.at(-1) as Spot;
      const cell = cells.get(keyOf(spot)) as Drawing;
      const to = placeOf(before, spot);
      const walk = (a: number, b: number) => (t: number) => {
        position.x = mix(from.x, to.x, mix(a, b, ease(t)));
        position.z = mix(from.z, to.z, mix(a, b, ease(t)));
      };
      const color = () => paintCell(cell, spot, paint);
      const isNew = !known?.known.some((other) => keyOf(other) === keyOf(spot));
      const appear: Clip[] = isNew
        ? [[0, APPEAR, (t) => cell.scale.setScalar(Math.max(0.03, ease(t)))]]
        : [];
      if (gesture === 'advance') {
        const parts: Clip[] = [...appear, [APPEAR, 420, walk(0, 1)], [560, 1, color]];
        return { parts, contact: 560, ...to, y: 1.8 };
      }
      if (gesture === 'feel') {
        const lean = (a: number, b: number) => (t: number) => {
          walk(a * WITHIN_REACH, b * WITHIN_REACH)(t);
          robot.body.rotation.x = 0.35 * mix(a, b, ease(t));
        };
        const parts: Clip[] = [
          ...appear,
          [APPEAR, 260, lean(0, 1)],
          [460, 1, color],
          [640, 280, lean(1, 0)],
        ];
        return { parts, contact: 460, ...to, y: 1.4 };
      }
      const parts: Clip[] = [
        ...appear,
        [APPEAR, 200, walk(0, NEAR_WALL)],
        [400, 1, color],
        [420, 260, walk(NEAR_WALL, 0)],
      ];
      return { parts, contact: 400, ...to, y: 1.4 };
    },
  };
}
