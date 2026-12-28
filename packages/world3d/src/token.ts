import type { Shape as ShapeName } from '@game/engine';
import { ExtrudeGeometry, Shape, Vector2 } from 'three';

type Corner = readonly [x: number, y: number];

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
