import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {SAMPLE_RATE} from './sample-rate.ts';
import {toWav} from './wav.ts';

describe('toWav', () => {
  const wav: Buffer = toWav(Int16Array.from([0, 32767, -32768]));

  it('writes a RIFF WAVE header of mono 16-bit PCM at the sample rate', () => {
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
    assert.equal(wav.toString('ascii', 8, 16), 'WAVEfmt ');
    assert.equal(wav.readUInt16LE(20), 1);
    assert.equal(wav.readUInt16LE(22), 1);
    assert.equal(wav.readUInt32LE(24), SAMPLE_RATE);
    assert.equal(wav.readUInt16LE(34), 16);
  });

  it('gives the sizes of the file and of its 3 samples of 2 bytes', () => {
    assert.equal(wav.readUInt32LE(4), wav.length - 8);
    assert.equal(wav.toString('ascii', 36, 40), 'data');
    assert.equal(wav.readUInt32LE(40), 6);
  });

  it('writes the samples after the 44-byte header, little-endian', () => {
    assert.deepEqual(
      [wav.readInt16LE(44), wav.readInt16LE(46), wav.readInt16LE(48)],
      [0, 32767, -32768],
    );
  });
});
