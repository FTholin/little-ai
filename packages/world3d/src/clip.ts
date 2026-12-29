import { MathUtils } from 'three';

/** Part of an animation: when it starts, how long it lasts, what it does from 0 to 1. */
export type Clip = readonly [start: number, duration: number, run: (progress: number) => void];

/** The movements of one gesture, and where and when the robot feels the result. */
export interface Motion {
  readonly parts: readonly Clip[];
  readonly contact: number;
  readonly x: number;
  readonly y: number;
  readonly z?: number;
}

/** What the robot is about to meet appears during this time. */
export const APPEAR = 200;

export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
/** Goes from 0 to 1, then back to 0. */
export const arc = (t: number) => Math.sin(Math.PI * t);
export const mix = MathUtils.lerp;
