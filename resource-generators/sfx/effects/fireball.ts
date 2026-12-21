import {toPcm16} from '../utils/pcm.ts';
import {attack, powerDecay} from '../utils/envelope.ts';
import {SAMPLE_RATE} from '../utils/sample-rate.ts';
import {
  type Random,
  seededRandom,
  signedNoise,
} from '../utils/seeded-random.ts';
import {squareWave} from '../waveforms/square-wave.ts';
import {toWav} from '../utils/wav.ts';

const SECONDS = 0.35;
const SEED = 7;
const NOISE_HOLD_SAMPLES = 40;
const ATTACK_SAMPLES = 200;
const VOLUME = 0.8;

export function fireball(): Buffer {
  const random: Random = seededRandom(SEED);
  const length: number = Math.trunc(SAMPLE_RATE * SECONDS);
  const samples: number[] = [];
  let phase = 0;
  let noise = 0;
  for (let i = 0; i < length; i++) {
    const t: number = i / length;
    phase += (220 + 900 * t * t) / SAMPLE_RATE;
    const envelope: number = attack(i, ATTACK_SAMPLES) * powerDecay(t, 0.6);
    const tone: number =
      0.35 * squareWave(phase, 0.5) + 0.15 * squareWave(phase * 1.5, 0.5);
    if (i % NOISE_HOLD_SAMPLES === 0) {
      noise = signedNoise(random);
    }
    samples.push(envelope * (tone + 0.2 * noise) * VOLUME);
  }
  return toWav(toPcm16(samples, Math.trunc));
}
