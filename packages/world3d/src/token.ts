import type { Shape as ShapeName } from '@game/engine';
import { ExtrudeGeometry, Shape, Vector2 } from 'three';

type Corner = readonly [x: number, y: number];

/** Half a circle as a polygon, from its top to its bottom. */
const halfCircle = (side: -1 | 1): Corner[] =>
  Array.from({ length: 13 }, (_, index) => {
    const angle = (index * Math.PI) / 12;
    return [side * (0.56 * Math.sin(angle) - 0.24), 0.46 * Math.cos(angle)];
  });
const trapezoid = (side: -1 | 1): Corner[] => [
  [-side * 0.44, -0.46],
  [side * 0.44, -0.26],
  [side * 0.44, 0.26],
  [-side * 0.44, 0.46],
];

const CORNERS: Partial<Record<ShapeName, readonly Corner[]>> = {
  square: [
    [-0.42, -0.42],
    [0.42, -0.42],
    [0.42, 0.42],
    [-0.42, 0.42],
  ],
  'triangle-right': [
    [-0.42, -0.5],
    [0.5, 0],
    [-0.42, 0.5],
  ],
  'triangle-up': [
    [-0.5, -0.42],
    [0.5, -0.42],
    [0, 0.5],
  ],
  'triangle-down': [
    [-0.5, 0.42],
    [0, -0.5],
    [0.5, 0.42],
  ],
  'half-circle-left': halfCircle(-1),
  'half-circle-right': halfCircle(1),
  'trapezoid-left': trapezoid(-1),
  'trapezoid-right': trapezoid(1),
};

/** The shape of the command that was played, as a solid. Without a name yet, it is an oval. */
export function tokenGeometry(name: ShapeName | undefined) {
  const corners = name && CORNERS[name];
  const shape = new Shape();
  if (corners) rounded(shape, corners);
  else shape.absellipse(0, 0, 0.44, name === 'circle' ? 0.44 : 0.36, 0, Math.PI * 2);
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    curveSegments: 20,
  });
  return geometry.center();
}

function rounded(shape: Shape, corners: readonly Corner[]) {
  const points = corners.map(([x, y]) => new Vector2(x, y));
  points.forEach((corner, index) => {
    const before = points.at(index - 1) as Vector2;
    const after = points[(index + 1) % points.length] as Vector2;
    const start = corner.clone().lerp(before, 0.16);
    const end = corner.clone().lerp(after, 0.16);
    if (index === 0) shape.moveTo(start.x, start.y);
    else shape.lineTo(start.x, start.y);
    shape.quadraticCurveTo(corner.x, corner.y, end.x, end.y);
  });
  shape.closePath();
}
