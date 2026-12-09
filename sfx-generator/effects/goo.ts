import {attack, exponentialDecay, swell} from '../utils/envelope.ts';
import {normalizeToPeak} from '../utils/pcm.ts';
import {SAMPLE_RATE} from '../utils/sample-rate.ts';
import {
  type Random,
  seededRandom,
  signedNoise,
} from '../utils/seeded-random.ts';
import {toWav} from '../utils/wav.ts';
import {softSquare} from '../waveforms/soft-square.ts';

const SECONDS = 0.3;
const SEED = 7;
const PEAK = 14000;
const BUBBLE_STARTS: readonly number[] = [0.07, 0.13, 0.19];
const BUBBLE_SECONDS = 0.03;
const TONE_DRIVE = 2.5;
const ATTACK_SAMPLES: number = 0.004 * SAMPLE_RATE;
const DECAY_SECONDS = 0.09;
const BUBBLE_FADE_SECONDS = 0.15;

export function goo(): Buffer {
  const random: Random = seededRandom(SEED);
  const length: number = Math.trunc(SAMPLE_RATE * SECONDS);
  const samples: number[] = [];
  let lowPass = 0;
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const t: number = i / SAMPLE_RATE;
    const envelope: number =
      attack(i, ATTACK_SAMPLES) * exponentialDecay(t, DECAY_SECONDS);
    const cutoff: number = 300 + 1600 * Math.exp(-t / 0.05);
    const a: number = 1 - Math.exp((-2 * Math.PI * cutoff) / SAMPLE_RATE);
    lowPass += a * (signedNoise(random) - lowPass);
    const frequency: number =
      90 + 140 * Math.exp(-t / 0.06) + 25 * Math.sin(2 * Math.PI * 17 * t);
    phase += (2 * Math.PI * frequency) / SAMPLE_RATE;
    const tone: number = softSquare(Math.sin(phase), TONE_DRIVE);
    samples.push(envelope * (0.9 * lowPass * 2.2 + 0.45 * tone) + bubbles(t));
  }
  return toWav(normalizeToPeak(samples, PEAK));
}

function bubbles(t: number): number {
  let sample = 0;
  for (const start of BUBBLE_STARTS) {
    const bubbleTime: number = t - start;
    if (bubbleTime >= 0 && bubbleTime < BUBBLE_SECONDS) {
      const envelope: number =
        swell(bubbleTime / BUBBLE_SECONDS) *
        exponentialDecay(start - BUBBLE_STARTS[0], BUBBLE_FADE_SECONDS);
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
