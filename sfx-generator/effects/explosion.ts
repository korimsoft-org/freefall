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

const SECONDS = 0.45;
const SEED = 7;
const ATTACK_SAMPLES = 60;
const VOLUME = 0.85;

export function explosion(): Buffer {
  const random: Random = seededRandom(SEED);
  const length: number = Math.trunc(SAMPLE_RATE * SECONDS);
  const samples: number[] = [];
  let phase = 0;
  let held = 0;
  for (let i = 0; i < length; i++) {
    const t: number = i / length;
    if (i % Math.trunc(2 + 30 * t) === 0) {
      held = signedNoise(random);
    }
    phase += (110 * (1 - 0.6 * t)) / SAMPLE_RATE;
    const envelope: number = attack(i, ATTACK_SAMPLES) * powerDecay(t, 2.2);
    samples.push(
      envelope * (0.7 * held + 0.35 * squareWave(phase, 0.5)) * VOLUME,
    );
  }
  return toWav(toPcm16(samples, Math.trunc));
}
