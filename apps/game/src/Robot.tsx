import type { Mood } from './mood';

const BODY =
  'M100 143C76 143 66 141 63 131C59 116 61 96 58 78C56 65 52 58 52 51C52 43 62 38 100 37C138 38 148 43 148 51C148 58 144 65 142 78C139 96 141 116 137 131C134 141 124 143 100 143Z';
const SHADE =
  'M148 51C148 58 144 65 142 78C139 96 141 116 137 131C134 141 124 143 100 143C112 141 119 138 120 126L121 82C121 66 138 58 143 43C146 45 148 48 148 51Z';

const MOUTHS: Record<Mood, string> = {
  pleasant: 'M81 104Q100 110 119 103Q113 123 101 123Q87 121 81 104Z',
  neutral: 'M88 109Q100 113 112 108Q108 117 100 117Q92 117 88 109Z',
  unpleasant: 'M84 119Q100 113 116 120Q111 104 100 104Q89 104 84 119Z',
};
/** Height of the inner and outer ends of the eyebrows. */
const BROWS: Record<Mood, readonly [inner: number, outer: number]> = {
  pleasant: [57, 60],
  neutral: [61, 62],
  unpleasant: [60, 67],
};

/** The robot seen from the front. The 3D replay shows the same one. */
export function Robot({ mood }: { mood: Mood }) {
  return (
    <svg className="robot-picture" viewBox="28 4 144 172" aria-hidden="true">
      <RobotDrawing mood={mood} />
    </svg>
  );
}

/** The drawing alone, 144 by 172, to place it in a larger picture. */
export function RobotDrawing({ mood }: { mood: Mood }) {
  const [inner, outer] = BROWS[mood];
  return (
    <g className="robot-drawing">
      <path className="tube outer" d="M100 40C101 24 94 17 78 17" />
      <path className="tube joint" d="M100 40C101 24 94 17 78 17" />
      <circle className="bulb edge" cx="72" cy="17" r="8" />
      {[-1, 1].map((side) => (
        <g key={side} transform={side === 1 ? 'translate(200 0) scale(-1 1)' : undefined}>
          <rect className="tread edge" x="54" y="128" width="30" height="44" rx="14" />
          <path className="tube outer" d="M60 86C46 92 42 104 42 124" />
          <path className="tube metal" d="M60 88C47 93 42 104 42 124" />
          <path className="claw outer" d="M37 142A9 9 0 1 1 48 142" />
          <path className="claw metal" d="M37 142A9 9 0 1 1 48 142" />
          <ellipse className="joint edge" cx="42" cy="124" rx="7" ry="4.5" />
        </g>
      ))}
      <path className="shell" d={BODY} />
      <path className="shade" d={SHADE} />
      <path className="edge" d={BODY} fill="none" />
      <g className="eyes">
        {[80, 120].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="83" rx="10" ry="12" fill="#fff" />
            <ellipse cx={x} cy="84" rx="7.8" ry="9.8" fill="#5b2a6e" />
            <ellipse cx={x} cy="84.6" rx="6.6" ry="8.6" fill="#a24fb0" />
            <ellipse cx={x} cy="84.4" rx="4.2" ry="5.4" fill="#241a2c" />
            <ellipse cx={x - 2.6} cy="80" rx="2.4" ry="2.8" fill="#fff" />
            <circle cx={x + 2.6} cy="88" r="1.3" fill="#f3dcf5" />
            <path
              className="lid"
              d={`M${x - 11} 79Q${x - 7} 70 ${x} 70Q${x + 7} 70 ${x + 11} 79`}
            />
          </g>
        ))}
      </g>
      <path className="brow" d={`M75 ${outer}L87 ${inner}`} />
      <path className="brow" d={`M125 ${outer}L113 ${inner}`} />
      <path className="mouth" d={MOUTHS[mood]} />
    </g>
  );
}
