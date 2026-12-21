import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {normalizeToPeak, toPcm16} from './pcm.ts';

describe('toPcm16', () => {
  it('scales 0.1 to 3276.7 of full scale and rounds it with the rounding it is given', () => {
    const samples: number[] = [0.1, -0.1];
    assert.deepEqual(Array.from(toPcm16(samples, Math.round)), [3277, -3277]);
    assert.deepEqual(Array.from(toPcm16(samples, Math.trunc)), [3276, -3276]);
  });

  it('clips samples louder than full scale to full scale', () => {
    assert.deepEqual(
      Array.from(toPcm16([3, -3], Math.round)),
      Array.from(toPcm16([1, -1], Math.round)),
    );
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
