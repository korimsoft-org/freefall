import {type BandPass, bandPass} from '../utils/band-pass.ts';
import {attack, powerDecay} from '../utils/envelope.ts';
import {normalizeToPeak} from '../utils/pcm.ts';
import {SAMPLE_RATE} from '../utils/sample-rate.ts';
import {
  type Random,
  seededRandom,
  signedNoise,
} from '../utils/seeded-random.ts';
import {toWav} from '../utils/wav.ts';

const SECONDS = 0.34;
const SEED = 2024;
const ATTACK_SAMPLES = 260;
const DECAY_POWER = 1.6;
// The hiss climbs as the blade bites into the ice.
const HISS_START_HZ = 2600;
const HISS_RISE_HZ = 2800;
const HISS_BANDWIDTH_SHARE = 0.3;
// The blade chatters over the ice in uneven steps, which makes a scrape of the hiss.
const CHATTER_HOLD_SAMPLES = 170;
const CHATTER_DEPTH = 0.65;
const PEAK = 15000;

export function iceScrape(): Buffer {
  const random: Random = seededRandom(SEED);
  const length: number = Math.round(SECONDS * SAMPLE_RATE);
  const samples: number[] = [];
  const filter: BandPass = bandPass(HISS_BANDWIDTH_SHARE);
  let chatter = 1;
  for (let i = 0; i < length; i++) {
    const progress: number = i / length;
    if (i % CHATTER_HOLD_SAMPLES === 0) {
      chatter = 1 - CHATTER_DEPTH * random();
    }
    const frequency: number = HISS_START_HZ + HISS_RISE_HZ * progress;
    samples.push(
      filter(signedNoise(random), frequency) *
        chatter *
        attack(i, ATTACK_SAMPLES) *
        powerDecay(progress, DECAY_POWER),
    );
  }
  return toWav(normalizeToPeak(samples, PEAK));
}
