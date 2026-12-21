import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {softSquare} from './soft-square.ts';

describe('softSquare', () => {
  it('amplifies a quiet sine by the drive', () => {
    assert.deepEqual(
      [softSquare(0.2, 2.5), softSquare(-0.2, 2.5)],
      [0.5, -0.5],
    );
  });

  it('flattens the sine at full height where the drive takes it past 1', () => {
    assert.deepEqual([softSquare(0.8, 2.5), softSquare(-0.8, 2.5)], [1, -1]);
  });

  it('keeps the sign of a negative zero', () => {
    assert.ok(Object.is(softSquare(-0, 2.5), -0));
  });
});
