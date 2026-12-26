import {type BandPass, bandPass} from '../utils/band-pass.ts';
import {swell} from '../utils/envelope.ts';
import {normalizeToPeak} from '../utils/pcm.ts';
import {SAMPLE_RATE} from '../utils/sample-rate.ts';
import {
  type Random,
  seededRandom,
  signedNoise,
} from '../utils/seeded-random.ts';
import {toWav} from '../utils/wav.ts';

const SECONDS = 0.4;
const SEED = 1988;
const EDGE_HZ = 350;
const RISE_HZ = 1700;
const BANDWIDTH_SHARE = 0.6;
// Below 1, so the rush of air peaks early, as the ball goes through, and trails off behind it.
const PEAK_SHIFT = 0.65;
const PEAK = 13000;

export function whoosh(): Buffer {
  const random: Random = seededRandom(SEED);
  const filter: BandPass = bandPass(BANDWIDTH_SHARE);
  const length: number = Math.round(SECONDS * SAMPLE_RATE);
  const samples: number[] = [];
  for (let i = 0; i < length; i++) {
    const rush: number = swell((i / length) ** PEAK_SHIFT);
    const air: number = filter(signedNoise(random), EDGE_HZ + RISE_HZ * rush);
    samples.push(air * rush * rush);
  }
  return toWav(normalizeToPeak(samples, PEAK));
}
