import {exponentialDecay} from '../utils/envelope.ts';
import {toPcm16} from '../utils/pcm.ts';
import {SAMPLE_RATE} from '../utils/sample-rate.ts';
import {type Random, seededRandom} from '../utils/seeded-random.ts';
import {toWav} from '../utils/wav.ts';
import {sineSquare} from '../waveforms/sine-square.ts';

type Tinkle = {start: number; frequency: number};

const SECONDS = 0.32;
const SEED = 12345;
const NOISE_HOLD_SAMPLES = 3;
const NOISE_LEVEL = 0.55;
const NOISE_DECAY_SECONDS: number = 1 / 22;
const TINKLES: readonly Tinkle[] = [
  {start: 0.0, frequency: 3520},
  {start: 0.03, frequency: 4186},
  {start: 0.07, frequency: 2960},
  {start: 0.11, frequency: 3951},
  {start: 0.16, frequency: 3136},
  {start: 0.2, frequency: 4699},
];
const TINKLE_LEVEL = 0.22;
const TINKLE_DECAY_SECONDS: number = 1 / 30;
const VOLUME = 0.8;

export function glassBreak(): Buffer {
  // Summed in 32-bit floats, as the sound was first made: 64-bit sums round differently.
  const samples: Float32Array = new Float32Array(
    Math.round(SAMPLE_RATE * SECONDS),
  );
  addNoiseBurst(samples);
  TINKLES.forEach(tinkle => addTinkle(samples, tinkle));
  return toWav(
    toPcm16(
      Array.from(samples, sample => sample * VOLUME),
      Math.round,
    ),
  );
}

function addNoiseBurst(samples: Float32Array): void {
  const random: Random = seededRandom(SEED);
  let held = 0;
  for (let i = 0; i < samples.length; i++) {
    if (i % NOISE_HOLD_SAMPLES === 0) {
      held = random() < 0.5 ? -1 : 1;
    }
    const t: number = i / SAMPLE_RATE;
    samples[i] += held * NOISE_LEVEL * exponentialDecay(t, NOISE_DECAY_SECONDS);
  }
}

function addTinkle(samples: Float32Array, tinkle: Tinkle): void {
  const from: number = Math.round(tinkle.start * SAMPLE_RATE);
  for (let i = from; i < samples.length; i++) {
    const t: number = (i - from) / SAMPLE_RATE;
    samples[i] +=
      sineSquare(tinkle.frequency, t) *
      TINKLE_LEVEL *
      exponentialDecay(t, TINKLE_DECAY_SECONDS);
  }
}
