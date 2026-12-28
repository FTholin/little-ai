export const WINNING_SCORE = 10;
export const COUNTED_BEADS = 10;

/** Sum of the points of the last ten beads. Missing beads are worth zero. */
export function score(points: readonly number[]): number {
  return points.slice(-COUNTED_BEADS).reduce((total, value) => total + value, 0);
}

/** Points gained and lost over the last ten beads, both as positive numbers. */
export function gauge(points: readonly number[]): { gained: number; lost: number } {
  const counted = points.slice(-COUNTED_BEADS);
  return {
    gained: score(counted.filter((value) => value > 0)),
    lost: -score(counted.filter((value) => value < 0)) || 0,
  };
}

/** Number of moves played up to the first win, or `null` if there has been none. */
export function movesToWin(points: readonly number[]): number | null {
  let total = 0;
  for (const [index, value] of points.entries()) {
    total += value - (points[index - COUNTED_BEADS] ?? 0);
    if (total >= WINNING_SCORE) return index + 1;
  }
  return null;
}
