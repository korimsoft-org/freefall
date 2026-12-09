import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {sineSquare} from './sine-square.ts';

describe('sineSquare', () => {
  it('is high in the first half of each cycle of a 100 Hz wave and low in the second', () => {
    assert.deepEqual(
      [sineSquare(100, 0.0025), sineSquare(100, 0.0075)],
      [1, -1],
    );
  });

  it('starts high', () => {
    assert.equal(sineSquare(100, 0), 1);
  });
});
