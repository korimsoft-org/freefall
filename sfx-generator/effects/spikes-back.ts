import {exponentialDecay} from '../utils/envelope.ts';
import {toPcm16} from '../utils/pcm.ts';
import {SAMPLE_RATE} from '../utils/sample-rate.ts';
import {
  type Random,
  seededRandom,
  signedNoise,
} from '../utils/seeded-random.ts';
import {squareWave} from '../waveforms/square-wave.ts';
import {toWav} from '../utils/wav.ts';

const SECONDS = 0.6;
const SEED = 4242;
// One click for each art pixel the spikes grow by, over the 300 ms they take.
const CLICKS = 8;
const CLICK_SPACING_SECONDS = 0.3 / CLICKS;
const CLICK_DECAY_SECONDS = 0.004;
const CLICK_LOWEST_HZ = 600;
const CLICK_RISE_HZ = 120;
const CLICK_LEVEL = 0.5;
const SHING_START_SECONDS = 0.3;
// Two tones a little apart beat against each other, so the blades ring like metal.
const SHING_HZ: readonly number[] = [2637, 2793];
const SHING_DECAY_SECONDS = 0.09;
const SHING_LEVEL = 0.22;
const VOLUME = 0.7;

export function spikesBack(): Buffer {
  const samples: number[] = Array<number>(
    Math.round(SAMPLE_RATE * SECONDS),
  ).fill(0);
  addClicks(samples);
  addShing(samples);
  return toWav(
    toPcm16(
      samples.map(sample => sample * VOLUME),
      Math.round,
    ),
  );
}

function addClicks(samples: number[]): void {
  const random: Random = seededRandom(SEED);
  for (let click = 0; click < CLICKS; click++) {
    const start: number = Math.round(
      click * CLICK_SPACING_SECONDS * SAMPLE_RATE,
    );
    const frequency: number = CLICK_LOWEST_HZ + click * CLICK_RISE_HZ;
    const length: number = Math.round(CLICK_SPACING_SECONDS * SAMPLE_RATE);
    for (let s = 0; s < length && start + s < samples.length; s++) {
      const t: number = s / SAMPLE_RATE;
      const tone: number = squareWave((frequency * t) % 1, 0.5);
      samples[start + s] +=
        (0.5 * tone + 0.5 * signedNoise(random)) *
        CLICK_LEVEL *
        exponentialDecay(t, CLICK_DECAY_SECONDS);
    }
  }
}

function addShing(samples: number[]): void {
  const start: number = Math.round(SHING_START_SECONDS * SAMPLE_RATE);
  for (let s = 0; start + s < samples.length; s++) {
    const t: number = s / SAMPLE_RATE;
    const ring: number = SHING_HZ.reduce(
      (sum, frequency) => sum + squareWave((frequency * t) % 1, 0.5),
      0,
    );
    samples[start + s] +=
      (ring / SHING_HZ.length) *
      SHING_LEVEL *
      exponentialDecay(t, SHING_DECAY_SECONDS);
  }
}
