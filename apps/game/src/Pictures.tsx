import type { Color, Shape } from '@game/engine';
import type { Mood } from './mood';

const PATHS: Partial<Record<Shape, string>> = {
  circle: 'M50 6a44 44 0 1 0 .01 0Z',
  square: 'M20 8H80Q92 8 92 20V80Q92 92 80 92H20Q8 92 8 80V20Q8 8 20 8Z',
  'triangle-right': 'M88 42Q100 50 88 58L22 95Q8 101 8 86V14Q8 -1 22 5Z',
};
/** Neutral shape, before the player chooses one. */
const NEUTRAL = 'M50 14C78 14 92 26 92 50C92 74 78 87 50 87C22 87 8 74 8 50C8 26 22 14 50 14Z';
const path = (shape: Shape | undefined) => (shape && PATHS[shape]) ?? NEUTRAL;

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
  const center = shape === 'triangle-right' ? 40 : 50;
  return (
    <svg className={`bead-picture ${color}`} viewBox="0 0 100 100" aria-hidden="true">
      <path className="fill" d={path(shape)} />
      {color !== 'white' && <path d={path(shape)} fill={`url(#pattern-${color})`} opacity="0.4" />}
      {label && <circle className="fill" cx={center} cy="50" r="29" />}
      {label && (
        <text x={center} y="51" textAnchor="middle" dominantBaseline="central">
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

const MOUTHS: Record<Mood, string> = {
  pleasant: 'M72 118Q100 150 128 118Q100 126 72 118Z',
  neutral: 'M82 124H118',
  unpleasant: 'M78 132Q100 108 122 132',
};
const SIGNS: Record<Mood, string> = {
  pleasant: 'M20 34C4 22 2 6 12 4C17 3 20 8 20 11C20 8 23 3 28 4C38 6 36 22 20 34Z',
  neutral: 'M4 20H8M18 20H22M32 20H36',
  unpleasant: 'M22 2L8 22H20L14 38L34 15H22L28 2Z',
};

/** Placeholder face, until the final robot is in place. */
export function Face({ mood }: { mood: Mood }) {
  const [inner, outer] = { pleasant: [48, 52], neutral: [53, 53], unpleasant: [44, 60] }[mood];
  return (
    <svg className="face" viewBox="0 0 200 180" aria-hidden="true">
      <rect className="head" x="22" y="26" width="156" height="136" rx="58" />
      <g className="eyes">
        <ellipse cx="70" cy="86" rx="17" ry="21" />
        <ellipse cx="130" cy="86" rx="17" ry="21" />
        <circle className="pupil" cx="72" cy="89" r="10" />
        <circle className="pupil" cx="128" cy="89" r="10" />
      </g>
      <path className="line" d={`M54 ${outer}L82 ${inner}`} />
      <path className="line" d={`M118 ${inner}L146 ${outer}`} />
      <path className={`line ${mood === 'pleasant' ? 'smile' : ''}`} d={MOUTHS[mood]} />
    </svg>
  );
}

export function CrySign({ mood }: { mood: Mood }) {
  return (
    <svg className={`sign ${mood}`} viewBox="0 0 40 40" aria-hidden="true">
      <path d={SIGNS[mood]} />
    </svg>
  );
}
