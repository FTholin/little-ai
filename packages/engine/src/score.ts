export const WINNING_SCORE = 10;
const COUNTED_BEADS = 10;

/** Sum of the points of the last ten beads. Missing beads are worth zero. */
export function score(points: readonly number[]): number {
  return points.slice(-COUNTED_BEADS).reduce((total, value) => total + value, 0);
}

/** Number of moves played up to the first win, or `null` if there has been none. */
export function movesToWin(points: readonly number[]): number | null {
  for (let moves = 1; moves <= points.length; moves++) {
    if (score(points.slice(0, moves)) >= WINNING_SCORE) return moves;
  }
  return null;
}
