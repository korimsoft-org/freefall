import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {clamp} from './clamp.ts';

describe('clamp', () => {
  it('keeps a value between -1 and 1 and cuts a louder one to -1 or 1', () => {
    assert.deepEqual(
      [clamp(-3), clamp(-0.5), clamp(0.5), clamp(3)],
      [-1, -0.5, 0.5, 1],
    );
  });
});
