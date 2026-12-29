import type { Color } from '@game/engine';
import { Group, SphereGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { type Drawing, draw, recolor } from './cartoon';
import type { Move, PathStage, Side, Tile } from './stage';

/** The colors of the beads, so that a tile and its beads match. */
export const PAINT: Readonly<Record<Color, string>> = {
  white: '#f6efe6',
  green: '#3ccf74',
  red: '#ff5a4d',
  blue: '#4b9bff',
  orange: '#ffae35',
};
/** A side the robot has not met yet. */
export const UNKNOWN = '#a9a3a8';

export const GROUND = '#f3cf9a';

export type Paint = (move: Move) => Color;

const THICKNESS = 0.3;
const RADIUS = 0.52;
const BULGE = 0.39;
const FLAT = 0.05;
/** A lying tile is wider, to leave room for the robot. */
const LYING_WIDTH = 1.45;

export const signOf = (side: Side) => (side === 'left' ? -1 : 1);

/** How far the tiles are from the middle of the scene. */
export const DISTANCE: Readonly<Record<PathStage['layout'], number>> = {
  near: 2.4,
  apart: 2.9,
  lying: 1.5,
  carousel: 2.4,
};

/** Where the robot stands when it is in the middle: aside, if the world needs the room. */
export const HOME: Readonly<Record<PathStage['layout'], number>> = {
  near: 0,
  apart: 0,
  lying: 0,
  carousel: -2.9,
};

export const tileX = (side: Side, layout: PathStage['layout']) =>
  HOME[layout] + signOf(side) * DISTANCE[layout];

/** The carousel is a circle that passes through the tile on the right of the robot. */
export const CAROUSEL = {
  radius: 2.5,
  center: tileX('right', 'carousel') + 2.5,
  /** The angle between two tiles. */
  step: Math.PI / 5,
};

/** How far a side sticks out from the middle of the tile. */
export const thicknessOf = (face: Tile['face']) =>
  THICKNESS / 2 + (face === 'round' ? BULGE : FLAT);

export interface TileModel {
  readonly root: Group;
  /** Size of the whole tile, from 0 (hidden) to 1. */
  setSize(size: number): void;
  /** How round the visible side is, from 0 (flat) to 1. */
  setRoundness(roundness: number): void;
  /** Colors the visible side. */
  setPaint(tile: Tile, paint: Paint): void;
  /** Puts the tile back in its place, as described. */
  show(tile: Tile, paint: Paint): void;
  /** Moves the tile around the carousel, by an angle from the place in front of the robot. */
  turnTo(angle: number): void;
}

/** A tile whose front looks towards the middle of the scene, or up when it lies on the ground. */
export function createTile(side: Side, layout: PathStage['layout']): TileModel {
  const root = new Group();
  const lying = layout === 'lying';
  const width = lying ? LYING_WIDTH : 1;

  draw(root, new RoundedBoxGeometry(THICKNESS, 1.2, 1.2, 4, 0.1), '#fff5ea');
  const half = new SphereGeometry(RADIUS, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  half.rotateZ(-Math.PI / 2);
  const front = draw(root, half, UNKNOWN, { at: [THICKNESS / 2 - 0.01, 0, 0] });
  const back = draw(root, half, UNKNOWN, { at: [0.01 - THICKNESS / 2, 0, 0] });
  back.rotation.y = Math.PI;

  const bulge = (drawing: Drawing, roundness: number) => {
    drawing.scale.x = (FLAT + (BULGE - FLAT) * roundness) / RADIUS;
  };
  const color = (drawing: Drawing, met: Move | null, paint: Paint) =>
    recolor(drawing, met ? PAINT[paint(met)] : UNKNOWN);

  const model: TileModel = {
    root,
    setSize(size) {
      // Its outline keeps the same width, so a tiny tile would still leave a black dot.
      root.visible = size > 0.03;
      root.scale.set(1, width, width).multiplyScalar(Math.max(size, 0.03));
    },
    setRoundness: (roundness) => bulge(front, roundness),
    setPaint: (tile, paint) => color(front, tile.met, paint),
    show(tile, paint) {
      root.position.set(tileX(side, layout), lying ? THICKNESS / 2 : 0.72, 0);
      if (lying) root.rotation.set(0, 0, Math.PI / 2);
      else root.rotation.set(0, side === 'left' ? 0 : Math.PI, 0);
      model.setSize(1);
      bulge(front, tile.face === 'round' ? 1 : 0);
      color(front, tile.met, paint);
      back.visible = tile.back !== undefined;
      bulge(back, tile.face === 'round' ? 0 : 1);
      color(back, tile.back ?? null, paint);
    },
    turnTo(angle) {
      const { center, radius } = CAROUSEL;
      root.position.x = center - radius * Math.cos(angle);
      root.position.z = radius * Math.sin(angle);
      root.rotation.y = Math.PI + angle;
    },
  };
  return model;
}
