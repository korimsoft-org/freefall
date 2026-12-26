import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {type BandPass, bandPass} from './band-pass.ts';
import {SAMPLE_RATE} from './sample-rate.ts';

const CENTRE_HZ = 1000;
const BANDWIDTH_SHARE = 0.3;

function loudnessOfToneAt(toneHz: number): number {
  const filter: BandPass = bandPass(BANDWIDTH_SHARE);
  const filtered: number[] = Array.from({length: SAMPLE_RATE}, (_, i) =>
    filter(Math.sin((2 * Math.PI * toneHz * i) / SAMPLE_RATE), CENTRE_HZ),
  );
  return Math.max(...filtered.slice(SAMPLE_RATE / 2).map(Math.abs));
}

describe('bandPass', () => {
  for (const toneHz of [100, 8000]) {
    it(`lets a tone at its centre of ${CENTRE_HZ} Hz through at least ten times as loud as one at ${toneHz} Hz`, () => {
      assert.ok(loudnessOfToneAt(CENTRE_HZ) > 10 * loudnessOfToneAt(toneHz));
    });
  }
});
