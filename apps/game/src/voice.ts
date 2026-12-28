export const SAMPLE_RATE = 44_100;

/** The three resonances of the mouth, in hertz, that the ear hears as a vowel. */
type Mouth = readonly [number, number, number];

const OU: Mouth = [420, 950, 2900];
const O: Mouth = [560, 1150, 3000];
const A: Mouth = [950, 1650, 3200];
const E: Mouth = [600, 2300, 3300];
const I: Mouth = [400, 2900, 3700];
/** Mouth closed: "hm". */
const M: Mouth = [300, 700, 2300];

/** A moment of a cry. The voice glides from each one to the next, without a break. */
export interface Moment {
  /** Seconds since the previous moment. */
  readonly after: number;
  /** Semitones above or below the usual pitch of the robot. */
  readonly pitch: number;
  readonly mouth: Mouth;
  /** From 0, silent, to 1. */
  readonly strength: number;
}

export type Cry = readonly Moment[];

const moment = (after: number, pitch: number, mouth: Mouth, strength: number): Moment => ({
  after,
  pitch,
  mouth,
  strength,
});

/** What the robot says for each command, by its place in the level: variations on "wah". */
export const WORDS: readonly Cry[] = [
  // Wah.
  [moment(0, -6, OU, 0), moment(0.05, -5, OU, 0.6), moment(0.12, 1, A, 1)],
  // Wee.
  [moment(0, -4, OU, 0), moment(0.04, -3, OU, 0.6), moment(0.13, 4, I, 0.9)],
  // Ah-oo.
  [moment(0, 1, A, 0), moment(0.03, 2, A, 1), moment(0.14, -5, OU, 0.7)],
  // Wah-wah.
  [
    moment(0, -5, OU, 0),
    moment(0.07, 0, A, 0.9),
    moment(0.05, -5, OU, 0.25),
    moment(0.08, 1, A, 1),
  ],
  // Yao.
  [moment(0, -1, I, 0), moment(0.05, 2, I, 0.6), moment(0.08, 6, A, 1), moment(0.08, 0, O, 0.8)],
  // Woo.
  [moment(0, -9, OU, 0), moment(0.05, -8, OU, 0.9), moment(0.15, -5, O, 0.9)],
];

/**
 * How the cry ends: a giggle, a short hum or a long moan. Length, pitch and mouth all change, so
 * that no one takes one mood for another. The endings of one mood differ, but none sounds better.
 */
export const ENDINGS = {
  pleasant: [
    [
      moment(0.06, 7, E, 1),
      moment(0.05, 4, E, 0.3),
      moment(0.06, 10, E, 1),
      moment(0.05, 7, E, 0.3),
      moment(0.1, 13, I, 1),
      moment(0.13, 14, I, 0),
    ],
  ],
  neutral: [
    // Hm.
    [moment(0.05, -4, M, 0.45), moment(0.08, -4, M, 0.4), moment(0.05, -4, M, 0)],
    // Hm-hm.
    [
      moment(0.04, -4, M, 0),
      moment(0.04, -3, M, 0.45),
      moment(0.04, -3, M, 0.4),
      moment(0.03, -5, M, 0),
      moment(0.04, -7, M, 0.45),
      moment(0.06, -7, M, 0.4),
      moment(0.04, -7, M, 0),
    ],
    // Hm?
    [moment(0.05, -6, M, 0.45), moment(0.08, -5, M, 0.45), moment(0.14, 3, M, 0)],
  ],
  unpleasant: [
    // A long moan that falls.
    [
      moment(0.08, 5, A, 1),
      moment(0.12, 3, A, 1),
      moment(0.25, -6, O, 0.8),
      moment(0.17, -11, OU, 0),
    ],
    // Two sobs.
    [
      moment(0.07, 5, A, 1),
      moment(0.14, -2, O, 0.8),
      moment(0.05, -3, OU, 0.1),
      moment(0.06, 2, A, 1),
      moment(0.2, -8, O, 0.7),
      moment(0.1, -11, OU, 0),
    ],
  ],
} satisfies Record<string, readonly Cry[]>;

const PITCH = 440;
const HARMONICS = 20;
const LOUDEST = 0.6;
const BREATH = 0.05;

/** How strongly the mouth lets a frequency through. */
const resonance = (frequency: number, [low, middle, high]: Mouth) =>
  Math.exp(-(((frequency - low) / 230) ** 2)) +
  0.55 * Math.exp(-(((frequency - middle) / 330) ** 2)) +
  0.2 * Math.exp(-(((frequency - high) / 450) ** 2));

const between = (from: number, to: number, at: number) => from + (to - from) * at;

/** Noise between -1 and 1. It is the same every time, so that a cry never changes. */
function noise(index: number) {
  const value = Math.sin(index * 12.9898) * 43758.5453;
  return 2 * (value - Math.floor(value)) - 1;
}

/** A slow and irregular drift: no living voice holds a perfectly steady note. */
function drift(time: number) {
  const step = Math.floor(time);
  const at = time - step;
  return between(noise(step), noise(step + 1), at * at * (3 - 2 * at));
}

/** Computes the sound of a cry. */
export function speak(cry: Cry): Float32Array<ArrayBuffer> {
  const seconds = cry.reduce((sum, { after }) => sum + after, 0);
  const sound = new Float32Array(Math.ceil(seconds * SAMPLE_RATE));
  const strengths = new Float64Array(HARMONICS + 1);
  let start = 0;
  let turns = 0;
  let breath = 0;
  let next = 1;
  for (let i = 0; i < sound.length; i++) {
    const time = i / SAMPLE_RATE;
    while (next < cry.length - 1 && time >= start + (cry[next] as Moment).after) {
      start += (cry[next] as Moment).after;
      next++;
    }
    const from = cry[next - 1] as Moment;
    const to = cry[next] as Moment;
    const straight = Math.min(1, (time - start) / to.after);
    const at = straight * straight * (3 - 2 * straight);
    const pitch = between(from.pitch, to.pitch, at) + 0.45 * drift(time * 18);
    const frequency = PITCH * 2 ** (pitch / 12);
    turns += frequency / SAMPLE_RATE;
    // The mouth moves slowly: no need to follow it at every sample.
    if (i % 64 === 0) {
      const mouth: Mouth = [
        between(from.mouth[0], to.mouth[0], at),
        between(from.mouth[1], to.mouth[1], at),
        between(from.mouth[2], to.mouth[2], at),
      ];
      for (let k = 1; k <= HARMONICS; k++) {
        strengths[k] = (resonance(k * frequency, mouth) + 0.03) / k ** 0.6;
      }
    }
    // Each harmonic comes from the two before it, which is much faster than a sine for each.
    const double = 2 * Math.cos(2 * Math.PI * turns);
    let before = 0;
    let wave = Math.sin(2 * Math.PI * turns);
    let sample = 0;
    for (let k = 1; k <= HARMONICS; k++) {
      sample += (strengths[k] as number) * wave;
      [before, wave] = [wave, double * wave - before];
    }
    breath += 0.35 * (noise(i) - breath);
    const strength = between(from.strength, to.strength, at) * (1 + 0.12 * drift(time * 25 + 50));
    sound[i] = (sample + BREATH * breath) * strength;
  }
  // The loudest moment is the same in every cry, so that none startles.
  const peak = sound.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);
  return sound.map((sample) => (sample * LOUDEST) / peak);
}
