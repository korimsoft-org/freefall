import {attack, exponentialDecay, powerDecay} from '../utils/envelope.ts';
import {toPcm16} from '../utils/pcm.ts';
import {SAMPLE_RATE} from '../utils/sample-rate.ts';
import {squareWave} from '../waveforms/square-wave.ts';
import {toWav} from '../utils/wav.ts';

type Overtone = {frequency: number; duty: number; level: number};

const PITCH = 1568;
// Bar-like inharmonic ratios (1 : 2.76 : 5.4) are what make it ring like struck metal rather than a note.
const OVERTONES: readonly Overtone[] = [
  {frequency: PITCH, duty: 0.5, level: 0.6},
  {frequency: PITCH * 2.76, duty: 0.25, level: 0.3},
  {frequency: PITCH * 5.4, duty: 0.5, level: 0.12},
];
const SECONDS = 0.18;
const DECAY_SECONDS = 0.045;
const PITCH_DROP = 0.04;
const ATTACK_SAMPLES = 10;
const VOLUME = 0.35;

export function bounce(): Buffer {
  const length: number = Math.round(SECONDS * SAMPLE_RATE);
  const samples: number[] = [];
  const phases: number[] = OVERTONES.map(() => 0);
  for (let s = 0; s < length; s++) {
    const t: number = s / SAMPLE_RATE;
    const bend: number = 1 - PITCH_DROP * (s / length);
    const envelope: number =
      attack(s, ATTACK_SAMPLES) *
      exponentialDecay(t, DECAY_SECONDS) *
      powerDecay(s / length, 1);
    let sample = 0;
    OVERTONES.forEach((overtone, i) => {
      phases[i] = (phases[i] + (overtone.frequency * bend) / SAMPLE_RATE) % 1;
      sample += squareWave(phases[i], overtone.duty) * overtone.level;
    });
    samples.push(sample * envelope * VOLUME);
  }
  return toWav(toPcm16(samples, Math.round));
}
