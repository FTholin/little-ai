import {
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  MathUtils,
  type Mesh,
  Raycaster,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { draw, type Point, tube } from './cartoon';

const COLORS = {
  body: '#8494ad',
  joint: '#7f93b2',
  metal: '#ccd3dd',
  dark: '#241a2c',
  tread: '#b1906f',
  wheels: '#7b7d85',
  mouth: '#e02a17',
  iris: '#a24fb0',
  irisEdge: '#5b2a6e',
  bulb: '#ff3b2f',
};

const BROW_HEIGHT = 1.45;
/** The height of its eyes above the ground, and how far its front reaches. */
export const EYE_HEIGHT = 1.5;
export const REACH = 0.8;

export interface Robot {
  /** Position and direction. It looks towards +z. */
  readonly root: Group;
  /** Everything above the treads, which leans and shakes. */
  readonly body: Group;
  readonly antenna: Group;
  setMood(points: number): void;
  setEyes(open: boolean): void;
}

/**
 * The robot of Little AI, modeled for this version: flat colors and a black outline.
 * Made by code rather than loaded, which is lighter than a model file.
 */
export function createRobot(): Robot {
  const root = new Group();
  const body = new Group();
  body.position.y = 0.36;
  root.add(body);
  const shell = draw(body, shellGeometry(), COLORS.body);
  const front = surfaceFinder(shell);
  const ball = new SphereGeometry(1, 28, 20);

  const eyes: Group[] = [];
  const brows: [Mesh, number][] = [];
  for (const side of [-1, 1]) {
    const eye = new Group();
    eye.position.set(side * 0.27, 1.13, front(side * 0.27, 1.13) - 0.03);
    eye.rotation.y = side * 0.34;
    eye.scale.set(0.72, 0.68, 0.85);
    body.add(eye);
    eyes.push(eye);
    const spot = (color: string, at: Point, scale: Point) =>
      draw(eye, ball, color, { at, scale, outlined: false });
    spot('#ffffff', [0, 0, 0], [0.215, 0.275, 0.1]);
    spot(COLORS.irisEdge, [side * -0.015, -0.02, 0.05], [0.168, 0.222, 0.068]);
    spot(COLORS.iris, [side * -0.015, -0.03, 0.06], [0.15, 0.2, 0.068]);
    spot(COLORS.dark, [side * -0.015, -0.025, 0.085], [0.095, 0.125, 0.052]);
    // Two reflections keep the look soft.
    spot('#ffffff', [-0.055, 0.065, 0.128], [0.052, 0.06, 0.016]);
    spot('#f3dcf5', [0.05, -0.1, 0.124], [0.026, 0.03, 0.012]);
    const lid = tube(
      [
        [side * -0.2, 0.14, 0.06],
        [side * -0.13, 0.25, 0.07],
        [side * 0.02, 0.3, 0.07],
        [side * 0.16, 0.24, 0.055],
        [side * 0.25, 0.1, 0.02],
      ],
      0.022,
    );
    draw(eye, lid, COLORS.dark, { outlined: false });

    const brow = draw(body, new RoundedBoxGeometry(0.2, 0.036, 0.05, 3, 0.016), COLORS.dark, {
      at: [side * 0.29, BROW_HEIGHT, front(side * 0.29, BROW_HEIGHT) + 0.01],
      outlined: false,
    });
    brow.rotation.y = side * 0.42;
    brows.push([brow, side]);

    addTread(root, side);
    addArm(body, side, ball);
  }

  const cheeks = smoothSurface(front);
  const smile = addMouth(body, 1, cheeks);
  const frown = addMouth(body, -1, cheeks);

  const antenna = new Group();
  antenna.position.set(0.1, 1.84, 0.2);
  body.add(antenna);
  const stem = tube(
    [
      [0.02, -0.06, 0],
      [0, 0.14, 0.02],
      [-0.1, 0.27, 0.05],
      [-0.28, 0.35, 0.08],
      [-0.42, 0.35, 0.1],
    ],
    0.034,
  );
  draw(antenna, stem, COLORS.joint);
  draw(antenna, ball, COLORS.bulb, { at: [-0.47, 0.35, 0.1], scale: [0.115, 0.115, 0.115] });

  return {
    root,
    body,
    antenna,
    setMood(points) {
      smile.visible = points >= 0;
      frown.visible = points < 0;
      const [tilt, lift] = points > 0 ? [-0.14, 0.05] : points < 0 ? [-0.38, -0.03] : [-0.05, 0];
      for (const [brow, side] of brows) {
        brow.rotation.z = side * tilt;
        brow.position.y = BROW_HEIGHT + lift;
      }
    },
    setEyes(open) {
      for (const eye of eyes) eye.scale.y = open ? 0.68 : 0.07;
    },
  };
}

/** The outline of the body seen from the front, from the bottom center up the right side. */
const HALF_OUTLINE = [
  [0, 0],
  [0.34, 0.015],
  [0.58, 0.1],
  [0.68, 0.32],
  [0.685, 0.75],
  [0.7, 1.15],
  [0.76, 1.45],
  [0.8, 1.63],
  [0.76, 1.72],
  [0.45, 1.86],
  [0, 1.9],
] as const;
const MIDDLE = 0.88;

/** The body: rounded at the front, straight along the sides, with a raised edge at the back. */
function shellGeometry() {
  const mirrored = HALF_OUTLINE.slice(1, -1)
    .reverse()
    .map(([x, y]) => [-x, y] as const);
  const corners = [...HALF_OUTLINE, ...mirrored].map(([x, y]) => new Vector3(x, y, 0));
  const ring = new CatmullRomCurve3(corners, true, 'centripetal').getPoints(80).slice(0, -1);

  // Each slice: depth, width, height, and how far it is towards the back.
  const slices: [depth: number, width: number, height: number, back: number][] = [];
  for (let i = 0; i <= 20; i++) {
    const angle = ((i / 20) * Math.PI) / 2;
    const sine = Math.sin(angle);
    slices.push([0.74 - 0.86 * (1 - Math.cos(angle)), sine ** 0.92, sine ** 0.5, 0]);
  }
  for (let i = 1; i <= 8; i++) slices.push([-0.12 - (0.6 * i) / 8, 1, 1, i / 8]);
  for (let i = 1; i <= 6; i++) {
    const angle = ((i / 6) * Math.PI) / 2;
    const size = Math.max(0, Math.cos(angle)) ** 0.3;
    slices.push([-0.72 - 0.07 * Math.sin(angle), size, size, 1]);
  }

  const positions = slices.flatMap(([depth, width, height, back]) =>
    ring.flatMap(({ x, y }) => {
      const top = Math.max(0, y - 1) / 0.9;
      return [
        x * width * (1 - (1 - back) * (0.03 + 0.07 * top)),
        MIDDLE + (y - MIDDLE) * height,
        depth - back * top * top * 0.12,
      ];
    }),
  );
  const indices: number[] = [];
  for (let slice = 0; slice < slices.length - 1; slice++) {
    for (let i = 0; i < ring.length; i++) {
      const a = slice * ring.length + i;
      const b = slice * ring.length + ((i + 1) % ring.length);
      indices.push(a, a + ring.length, b, b, a + ring.length, b + ring.length);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Finds the depth of the front of the body, to lay the face on it. */
function surfaceFinder(shell: Mesh) {
  const ray = new Raycaster();
  const parent = shell.parent as Group;
  parent.updateWorldMatrix(true, true);
  return (x: number, y: number) => {
    ray.set(parent.localToWorld(new Vector3(x, y, 3)), new Vector3(0, 0, -1));
    const [hit] = ray.intersectObject(shell, false);
    return (hit as NonNullable<typeof hit>).point.z;
  };
}

const MOUTH = { height: 0.68, halfWidth: 0.3, halfHeight: 0.2 };

/** The surface around the mouth, from a few measures: measuring each point would be too slow. */
function smoothSurface(front: (x: number, y: number) => number) {
  const { height, halfWidth, halfHeight } = MOUTH;
  const steps = [0, 1, 2, 3, 4, 5, 6];
  const [low, high] = [-halfHeight, halfHeight].map((y) =>
    steps.map((step) => front(halfWidth * (step / 3 - 1), height + y)),
  ) as [number[], number[]];
  return (x: number, y: number) => {
    const place = (x / halfWidth + 1) * 3;
    const step = Math.min(5, Math.floor(place));
    const along = (row: number[]) =>
      MathUtils.lerp(row[step] as number, row[step + 1] as number, place - step);
    return MathUtils.lerp(along(low), along(high), (y / halfHeight + 1) / 2);
  };
}

function addTread(root: Group, side: number) {
  const tread = new Group();
  tread.position.set(side * 0.53, 0.03, -0.06);
  root.add(tread);
  draw(tread, new RoundedBoxGeometry(0.34, 0.5, 1.62, 5, 0.17), COLORS.tread, { at: [0, 0.25, 0] });
  draw(tread, new RoundedBoxGeometry(0.05, 0.3, 1.24, 3, 0.024), COLORS.wheels, {
    at: [side * 0.165, 0.25, 0],
    outlined: false,
  });
  for (const z of [-0.38, 0, 0.38]) {
    const wheel = new CylinderGeometry(0.1, 0.1, 0.05, 20);
    const hub = new CylinderGeometry(0.045, 0.045, 0.06, 14);
    for (const [part, color, x] of [
      [wheel, COLORS.dark, 0.195],
      [hub, COLORS.metal, 0.2],
    ] as const) {
      part.rotateZ(Math.PI / 2);
      draw(tread, part, color, { at: [side * x, 0.25, z], outlined: false });
    }
  }
}

function addArm(body: Group, side: number, ball: SphereGeometry) {
  const arm = tube(
    [
      [side * 0.66, 1.06, -0.02],
      [side * 0.88, 0.93, 0.03],
      [side * 1.01, 0.66, 0.09],
      [side * 1.03, 0.36, 0.12],
    ],
    0.045,
  );
  draw(body, arm, COLORS.metal);
  draw(body, ball, COLORS.joint, { at: [side * 1.03, 0.34, 0.12], scale: [0.095, 0.06, 0.08] });
  const claw = draw(body, new TorusGeometry(0.115, 0.038, 10, 24, 5.2), COLORS.metal, {
    at: [side * 1.03, 0.2, 0.12],
    scale: [1, 1.15, 1],
  });
  claw.rotation.z = 0.54 - Math.PI / 2;
}

/** A smile when `way` is 1, the same shape upside down when it is -1. */
function addMouth(body: Group, way: 1 | -1, surface: (x: number, y: number) => number) {
  const lips = new Shape();
  lips.moveTo(-0.25, way * 0.07);
  lips.quadraticCurveTo(0, way * 0.01, 0.25, way * 0.08);
  lips.quadraticCurveTo(0.2, way * -0.05, 0.03, way * -0.14);
  lips.quadraticCurveTo(-0.12, way * -0.08, -0.25, way * 0.07);
  const mouth = new Group();
  body.add(mouth);
  // A larger dark shape just behind draws the outline.
  for (const [color, bevel, depth] of [
    [COLORS.dark, 0.034, 0],
    [COLORS.mouth, 0.012, 0.014],
  ] as const) {
    const geometry = new ExtrudeGeometry(lips, {
      depth: 0.02,
      bevelSize: bevel,
      bevelThickness: 0.012,
      curveSegments: 16,
    });
    const position = geometry.getAttribute('position');
    for (let i = 0; i < position.count; i++) {
      const under = surface(position.getX(i), position.getY(i));
      position.setZ(i, position.getZ(i) + under + depth);
    }
    geometry.computeVertexNormals();
    draw(mouth, geometry, color, { at: [0, MOUTH.height, 0], outlined: false });
  }
  return mouth;
}
