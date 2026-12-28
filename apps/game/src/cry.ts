import { MAX_VOLUME } from './save';

const LOUDEST = 0.36;

let audio: AudioContext | undefined;

/**
 * Placeholder cry, made by code. One interaction always has the same cry:
 * its pitch comes from the command, and it rises when pleasant, falls when unpleasant.
 * Call it from a player gesture, otherwise the browser blocks the sound.
 */
export function cry(commandIndex: number, points: number, volume: number) {
  if (typeof AudioContext === 'undefined') return;
  audio ??= new AudioContext();
  const start = audio.currentTime;
  const pitch = [420, 560, 340][commandIndex % 3] as number;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(pitch, start);
  oscillator.frequency.exponentialRampToValueAtTime(
    pitch * (points > 0 ? 1.6 : points < 0 ? 0.55 : 1),
    start + 0.22,
  );
  // The ear needs more than twice the strength to hear twice the volume.
  gain.gain.setValueAtTime(LOUDEST * (volume / MAX_VOLUME) ** 2, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start();
  oscillator.stop(start + 0.31);
}
