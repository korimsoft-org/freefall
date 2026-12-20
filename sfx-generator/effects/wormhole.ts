import {toPcm16} from '../utils/pcm.ts';
import {attack, swell} from '../utils/envelope.ts';
import {SAMPLE_RATE} from '../utils/sample-rate.ts';
import {squareWave} from '../waveforms/square-wave.ts';
import {toWav} from '../utils/wav.ts';

const SECONDS = 0.6;
const START_HZ = 880;
const LOWEST_HZ = 180;
const END_HZ = 1320;
const WARBLE_DEPTH = 0.08;
const WARBLE_HZ = 22;
const ATTACK_SAMPLES = 150;
const DUTY = 0.25;
const VOLUME = 0.35;

// The pitch swirls down into the hole and back up out of it.
function sweptFrequency(progress: number): number {
  const fromLowest: number = Math.abs(1 - 2 * progress);
  const edgeHz: number = progress < 0.5 ? START_HZ : END_HZ;
  return LOWEST_HZ + (edgeHz - LOWEST_HZ) * fromLowest * fromLowest;
}

export function wormhole(): Buffer {
  const length: number = Math.trunc(SAMPLE_RATE * SECONDS);
  const samples: number[] = [];
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const progress: number = i / length;
    const warble: number =
      1 + WARBLE_DEPTH * Math.sin((2 * Math.PI * WARBLE_HZ * i) / SAMPLE_RATE);
    phase = (phase + (sweptFrequency(progress) * warble) / SAMPLE_RATE) % 1;
    const envelope: number =
      attack(i, ATTACK_SAMPLES) * (0.4 + 0.6 * swell(progress));
    samples.push(squareWave(phase, DUTY) * envelope * VOLUME);
  }
  return toWav(toPcm16(samples, Math.round));
}
