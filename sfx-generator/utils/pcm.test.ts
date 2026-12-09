import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {FULL_SCALE, clamp, normalizeToPeak, toPcm16} from './pcm.ts';

describe('clamp', () => {
  it('keeps a value between -1 and 1', () => {
    assert.deepEqual([clamp(-1.5), clamp(0.25), clamp(2)], [-1, 0.25, 1]);
  });
});

describe('toPcm16', () => {
  it('scales 0.1 to 3276.7 of full scale and rounds it with the rounding it is given', () => {
    const samples: number[] = [0.1, -0.1];
    assert.deepEqual(Array.from(toPcm16(samples, Math.round)), [3277, -3277]);
    assert.deepEqual(Array.from(toPcm16(samples, Math.trunc)), [3276, -3276]);
  });

  it('clips samples louder than full scale', () => {
    assert.deepEqual(Array.from(toPcm16([3, -3], Math.round)), [
      FULL_SCALE,
      -FULL_SCALE,
    ]);
  });
});

describe('normalizeToPeak', () => {
  it('scales the loudest sample to the peak and the others alike', () => {
    assert.deepEqual(
      Array.from(normalizeToPeak([0.1, -0.4, 0.2], 1000)),
      [250, -1000, 500],
    );
  });
});
