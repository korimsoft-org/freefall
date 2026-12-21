import {toPcm16} from '../utils/pcm.ts';
import {powerDecay} from '../utils/envelope.ts';
import {SAMPLE_RATE} from '../utils/sample-rate.ts';
import {squareWave} from '../waveforms/square-wave.ts';
import {toWav} from '../utils/wav.ts';

type Note = {frequency: number; seconds: number};

const NOTES: readonly Note[] = [
  {frequency: 1047, seconds: 0.05},
  {frequency: 1319, seconds: 0.05},
  {frequency: 1568, seconds: 0.05},
  {frequency: 2093, seconds: 0.2},
];
const DUTY = 0.125;
const VOLUME = 0.3;
const VIBRATO_DEPTH = 0.012;
const VIBRATO_HZ = 18;

export function heart(): Buffer {
  const samples: number[] = [];
  let phase = 0;
  NOTES.forEach((note, index) => {
    const length: number = Math.round(note.seconds * SAMPLE_RATE);
    const last: boolean = index === NOTES.length - 1;
    for (let s = 0; s < length; s++) {
      const t: number = s / SAMPLE_RATE;
      const vibrato: number = last
        ? 1 + VIBRATO_DEPTH * Math.sin(2 * Math.PI * VIBRATO_HZ * t)
        : 1;
      phase = (phase + (note.frequency * vibrato) / SAMPLE_RATE) % 1;
      const envelope: number = last ? powerDecay(s / length, 1.2) : 1;
      samples.push(squareWave(phase, DUTY) * envelope * VOLUME);
    }
  });
  return toWav(toPcm16(samples, Math.round));
}
