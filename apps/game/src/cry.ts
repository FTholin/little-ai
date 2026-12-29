import { MAX_VOLUME } from './save';
import { type Cry, SAMPLE_RATE, speak } from './voice';

let audio: AudioContext | undefined;
const spoken = new Map<string, AudioBuffer>();

function soundOf(cry: Cry): AudioBuffer {
  const key = JSON.stringify(cry);
  const known = spoken.get(key);
  if (known) return known;
  const samples = speak(cry);
  const sound = new AudioBuffer({ length: samples.length, sampleRate: SAMPLE_RATE });
  sound.copyToChannel(samples, 0);
  spoken.set(key, sound);
  return sound;
}

/** Computes cries ahead of time, so that they start as soon as the player presses. */
export function prepareCries(cries: readonly Cry[]) {
  if (typeof AudioContext !== 'undefined') cries.forEach(soundOf);
}

/** Call it from a player gesture, otherwise the browser blocks the sound. */
export function playCry(cry: Cry, volume: number) {
  if (typeof AudioContext === 'undefined') return;
  audio ??= new AudioContext();
  const source = audio.createBufferSource();
  const gain = audio.createGain();
  source.buffer = soundOf(cry);
  // The ear needs more than twice the strength to hear twice the volume.
  gain.gain.setValueAtTime((volume / MAX_VOLUME) ** 2, audio.currentTime);
  source.connect(gain).connect(audio.destination);
  source.start();
}
