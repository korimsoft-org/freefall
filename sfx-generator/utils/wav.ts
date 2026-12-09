import {SAMPLE_RATE} from './sample-rate.ts';

const HEADER_SIZE = 44;
const BYTES_PER_SAMPLE = 2;
const PCM_FORMAT = 1;
const MONO = 1;

export function toWav(pcm: Int16Array): Buffer {
  const dataSize: number = pcm.length * BYTES_PER_SAMPLE;
  const wav: Buffer = Buffer.alloc(HEADER_SIZE + dataSize);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(HEADER_SIZE - 8 + dataSize, 4);
  wav.write('WAVE', 8);
  wav.write('fmt ', 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(PCM_FORMAT, 20);
  wav.writeUInt16LE(MONO, 22);
  wav.writeUInt32LE(SAMPLE_RATE, 24);
  wav.writeUInt32LE(SAMPLE_RATE * MONO * BYTES_PER_SAMPLE, 28);
  wav.writeUInt16LE(MONO * BYTES_PER_SAMPLE, 32);
  wav.writeUInt16LE(BYTES_PER_SAMPLE * 8, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(dataSize, 40);
  pcm.forEach((sample, i) =>
    wav.writeInt16LE(sample, HEADER_SIZE + i * BYTES_PER_SAMPLE),
  );
  return wav;
}
