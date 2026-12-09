import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {squareWave} from './square-wave.ts';

describe('squareWave', () => {
  it('is high for the duty share of each cycle and low after it', () => {
    assert.deepEqual([squareWave(0.1, 0.25), squareWave(0.3, 0.25)], [1, -1]);
  });

  it('repeats every whole cycle', () => {
    assert.deepEqual([squareWave(2.1, 0.25), squareWave(2.3, 0.25)], [1, -1]);
  });
});
