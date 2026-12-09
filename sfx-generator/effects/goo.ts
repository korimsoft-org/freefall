import {normalizeToPeak} from './pcm.ts';
import {SAMPLE_RATE} from './sample-rate.ts';
import {type Random, seededRandom, signedNoise} from './seeded-random.ts';
import {toWav} from './wav.ts';

const SECONDS = 0.3;
const SEED = 7;
const PEAK = 14000;
const BUBBLE_STARTS: readonly number[] = [0.07, 0.13, 0.19];
const BUBBLE_SECONDS = 0.03;

export function goo(): Buffer {
  const random: Random = seededRandom(SEED);
  const length: number = Math.trunc(SAMPLE_RATE * SECONDS);
  const samples: number[] = [];
  let lowPass = 0;
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const t: number = i / SAMPLE_RATE;
    const envelope: number = Math.min(t / 0.004, 1) * Math.exp(-t / 0.09);
    const cutoff: number = 300 + 1600 * Math.exp(-t / 0.05);
    const a: number = 1 - Math.exp((-2 * Math.PI * cutoff) / SAMPLE_RATE);
    lowPass += a * (signedNoise(random) - lowPass);
    const frequency: number =
      90 + 140 * Math.exp(-t / 0.06) + 25 * Math.sin(2 * Math.PI * 17 * t);
    phase += (2 * Math.PI * frequency) / SAMPLE_RATE;
    const tone: number = softSquare(Math.sin(phase));
    samples.push(envelope * (0.9 * lowPass * 2.2 + 0.45 * tone) + bubbles(t));
  }
  return toWav(normalizeToPeak(samples, PEAK));
}

function softSquare(wave: number): number {
  const magnitude: number = Math.min(Math.abs(wave) * 2.5, 1);
  return wave < 0 || Object.is(wave, -0) ? -magnitude : magnitude;
}

function bubbles(t: number): number {
  let sample = 0;
  for (const start of BUBBLE_STARTS) {
    const bubbleTime: number = t - start;
    if (bubbleTime >= 0 && bubbleTime < BUBBLE_SECONDS) {
      const envelope: number =
        Math.sin((Math.PI * bubbleTime) / BUBBLE_SECONDS) *
        Math.exp(-(start - BUBBLE_STARTS[0]) / 0.15);
      sample +=
        0.35 *
        envelope *
        Math.sin(
          2 *
            Math.PI *
            (280 * bubbleTime +
              (450 * bubbleTime * bubbleTime) / BUBBLE_SECONDS),
        );
    }
  }
  return sample;
}
