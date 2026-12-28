export const SAMPLE_RATE = 44_100;

/** The two resonances of the mouth, in hertz, that the ear hears as a vowel. */
type Vowel = readonly [number, number];

const OU: Vowel = [380, 900];
const O: Vowel = [520, 1100];
const A: Vowel = [900, 1600];
const E: Vowel = [560, 2100];
const I: Vowel = [380, 2900];

/** A sound that glides from one pitch and one vowel to another. */
export interface Syllable {
  /** Seconds. */
  readonly length: number;
  /** Semitones above or below the usual pitch of the robot. */
  readonly pitch: readonly [number, number];
  readonly vowel: readonly [Vowel, Vowel];
  /** Depth of a fast tremble, from 0 to 1. */
  readonly tremble?: number;
}

export type Cry = readonly Syllable[];

/** What the robot says for each command, by its place in the level. */
export const WORDS: readonly Cry[] = [
  [{ length: 0.18, pitch: [-5, 2], vowel: [OU, A] }],
  [
    { length: 0.08, pitch: [5, 5], vowel: [I, I] },
    { length: 0.09, pitch: [1, 1], vowel: [I, E] },
  ],
  [{ length: 0.2, pitch: [-7, -7], vowel: [OU, O], tremble: 0.8 }],
  [
    { length: 0.06, pitch: [-2, -2], vowel: [A, A] },
    { length: 0.06, pitch: [0, 0], vowel: [A, A] },
    { length: 0.06, pitch: [2, 2], vowel: [A, A] },
  ],
  [{ length: 0.18, pitch: [9, -1], vowel: [I, O] }],
  [
    { length: 0.1, pitch: [-6, -4], vowel: [E, E] },
    { length: 0.09, pitch: [3, 3], vowel: [O, OU] },
  ],
];

/** How the cry ends. The endings of one mood differ, but none sounds better than another. */
export const ENDINGS = {
  pleasant: [
    [
      { length: 0.08, pitch: [4, 7], vowel: [E, I] },
      { length: 0.2, pitch: [9, 14], vowel: [A, I] },
    ],
  ],
  neutral: [
    [{ length: 0.18, pitch: [0, 0], vowel: [O, O] }],
    [
      { length: 0.08, pitch: [-3, -3], vowel: [E, E] },
      { length: 0.08, pitch: [-3, -3], vowel: [E, E] },
    ],
    [{ length: 0.22, pitch: [-1, -1], vowel: [OU, OU], tremble: 0.7 }],
  ],
  unpleasant: [
    [{ length: 0.32, pitch: [2, -11], vowel: [A, OU] }],
    [
      { length: 0.1, pitch: [1, -3], vowel: [A, O] },
      { length: 0.22, pitch: [-4, -12], vowel: [A, OU], tremble: 0.6 },
    ],
  ],
} satisfies Record<string, readonly Cry[]>;

const PITCH = 440;
const HARMONICS = 12;
/** Seconds between two syllables. */
const GAP = 0.015;
const LOUDNESS = 0.17;
const PEAK = 0.95;

/** How strongly the mouth lets a frequency through. */
const resonance = (frequency: number, [low, high]: Vowel) =>
  Math.exp(-(((frequency - low) / 260) ** 2)) + 0.6 * Math.exp(-(((frequency - high) / 420) ** 2));

const between = ([from, to]: readonly [number, number], at: number) => from + (to - from) * at;

/** Computes the sound of a few syllables. The same ones always give the same sound. */
export function speak(syllables: Cry): Float32Array<ArrayBuffer> {
  const seconds = syllables.reduce((sum, { length }) => sum + length + GAP, 0);
  const sound = new Float32Array(Math.ceil(seconds * SAMPLE_RATE));
  let first = 0;
  for (const { length, pitch, vowel, tremble = 0 } of syllables) {
    const count = Math.round(length * SAMPLE_RATE);
    const strengths = new Float64Array(HARMONICS + 1);
    let turns = 0;
    for (let i = 0; i < count; i++) {
      const at = i / count;
      const time = i / SAMPLE_RATE;
      const vibrato = 0.25 * Math.sin(2 * Math.PI * 11 * time);
      const frequency = PITCH * 2 ** ((between(pitch, at) + vibrato) / 12);
      turns += frequency / SAMPLE_RATE;
      // The mouth moves slowly: no need to follow it at every sample.
      if (i % 64 === 0) {
        const mouth: Vowel = [
          between([vowel[0][0], vowel[1][0]], at),
          between([vowel[0][1], vowel[1][1]], at),
        ];
        for (let k = 1; k <= HARMONICS; k++) {
          strengths[k] = (resonance(k * frequency, mouth) + 0.05) / Math.sqrt(k);
        }
      }
      let sample = 0;
      for (let k = 1; k <= HARMONICS; k++) {
        sample += (strengths[k] as number) * Math.sin(2 * Math.PI * k * turns);
      }
      const envelope = Math.min(1, time / 0.008, (length - time) / 0.035);
      const shake = 1 - tremble * (0.5 + 0.5 * Math.sin(2 * Math.PI * 28 * time));
      sound[first + i] = sample * envelope * shake;
    }
    first += count + Math.round(GAP * SAMPLE_RATE);
  }
  return level(sound);
}

/** Gives every cry the same loudness, so that none startles. */
function level(sound: Float32Array<ArrayBuffer>) {
  const power = Math.sqrt(sound.reduce((sum, sample) => sum + sample ** 2, 0) / sound.length);
  const peak = sound.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);
  const gain = Math.min(LOUDNESS / power, PEAK / peak);
  return sound.map((sample) => sample * gain);
}
