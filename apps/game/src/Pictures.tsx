import type { Color, Shape } from '@game/engine';
import type { Mood } from './mood';

const PATHS: Record<Shape, string> = {
  circle: 'M50 6a44 44 0 1 0 .01 0Z',
  square: 'M20 8H80Q92 8 92 20V80Q92 92 80 92H20Q8 92 8 80V20Q8 8 20 8Z',
  'triangle-right': 'M88 42Q100 50 88 58L22 95Q8 101 8 86V14Q8 -1 22 5Z',
  'triangle-up': 'M42 12Q50 0 58 12L95 78Q101 92 86 92H14Q-1 92 5 78Z',
  'triangle-down': 'M42 88Q50 100 58 88L95 22Q101 8 86 8H14Q-1 8 5 22Z',
  'half-circle-left': 'M70 6Q82 6 82 18V82Q82 94 70 94A54 44 0 0 1 70 6Z',
  'half-circle-right': 'M30 6Q18 6 18 18V82Q18 94 30 94A54 44 0 0 0 30 6Z',
  'trapezoid-left': 'M80 7Q92 4 92 16V84Q92 96 80 93L17 76Q8 74 8 64V36Q8 26 17 24Z',
  'trapezoid-right': 'M20 7Q8 4 8 16V84Q8 96 20 93L83 76Q92 74 92 64V36Q92 26 83 24Z',
};
/** Where the points are written, when it is not the middle. */
const LABELS: Partial<Record<Shape, readonly [x: number, y: number]>> = {
  'triangle-right': [40, 50],
  'triangle-up': [50, 61],
  'triangle-down': [50, 39],
  'trapezoid-left': [55, 50],
  'trapezoid-right': [45, 50],
};
/** Neutral shape, before the player chooses one. */
const NEUTRAL = 'M50 14C78 14 92 26 92 50C92 74 78 87 50 87C22 87 8 74 8 50C8 26 22 14 50 14Z';
const path = (shape: Shape | undefined) => (shape ? PATHS[shape] : NEUTRAL);

/** Each color also has its own pattern, so that no information relies on color alone. */
export function Patterns() {
  return (
    <svg className="defs" aria-hidden="true">
      <defs>
        <pattern id="pattern-green" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="7" cy="7" r="3.2" />
        </pattern>
        <pattern
          id="pattern-red"
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0H5V14H0Z" />
        </pattern>
        <pattern id="pattern-blue" width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M0 0H14V4H0Z" />
        </pattern>
        <pattern id="pattern-orange" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M0 0H18V3H3V18H0Z" />
        </pattern>
      </defs>
    </svg>
  );
}

export function BeadPicture(props: { shape: Shape | undefined; color: Color; label?: string }) {
  const { shape, color, label } = props;
  const [x, y] = (shape && LABELS[shape]) ?? [50, 50];
  return (
    <svg className={`bead-picture ${color}`} viewBox="0 0 100 100" aria-hidden="true">
      <path className="fill" d={path(shape)} />
      {color !== 'white' && <path d={path(shape)} fill={`url(#pattern-${color})`} opacity="0.4" />}
      {label && <circle className="fill" cx={x} cy={y} r="29" />}
      {label && (
        <text x={x} y={y + 1} textAnchor="middle" dominantBaseline="central">
          {label}
        </text>
      )}
    </svg>
  );
}

export function CommandPicture({ shape }: { shape: Shape | undefined }) {
  return (
    <svg viewBox="0 0 100 112" aria-hidden="true">
      <path d={path(shape)} transform="translate(0 11)" fill="#b7a08f" />
      <path d={path(shape)} fill="#fff5ea" />
    </svg>
  );
}

const SIGNS: Record<Mood, string> = {
  pleasant: 'M20 34C4 22 2 6 12 4C17 3 20 8 20 11C20 8 23 3 28 4C38 6 36 22 20 34Z',
  neutral: 'M4 20H8M18 20H22M32 20H36',
  unpleasant: 'M22 2L8 22H20L14 38L34 15H22L28 2Z',
};

export function CrySign({ mood }: { mood: Mood }) {
  return (
    <svg className={`sign ${mood}`} viewBox="0 0 40 40" aria-hidden="true">
      <path d={SIGNS[mood]} />
    </svg>
  );
}
