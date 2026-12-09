import {toPcm16} from '../utils/pcm.ts';
import {attack, powerDecay} from '../utils/envelope.ts';
import {SAMPLE_RATE} from '../utils/sample-rate.ts';
import {squareWave} from '../waveforms/square-wave.ts';
import {toWav} from '../utils/wav.ts';

type Slide = {from: number; to: number; seconds: number; duty: number};

const SLIDES: readonly Slide[] = [
  {from: 784, to: 740, seconds: 0.12, duty: 0.25},
  {from: 587, to: 554, seconds: 0.12, duty: 0.25},
  {from: 440, to: 415, seconds: 0.12, duty: 0.25},
  {from: 330, to: 165, seconds: 0.3, duty: 0.5},
];
const ATTACK_SAMPLES = 40;
const VOLUME = 0.35;

export function lifeLost(): Buffer {
  const samples: number[] = [];
  let phase = 0;
  for (const slide of SLIDES) {
    const length: number = Math.round(slide.seconds * SAMPLE_RATE);
    for (let s = 0; s < length; s++) {
      const t: number = s / length;
      const frequency: number = slide.from * Math.pow(slide.to / slide.from, t);
      phase = (phase + frequency / SAMPLE_RATE) % 1;
      const envelope: number = attack(s, ATTACK_SAMPLES) * powerDecay(t, 1.5);
      samples.push(squareWave(phase, slide.duty) * envelope * VOLUME);
    }
  }
  return toWav(toPcm16(samples, Math.round));
}
