import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {type Random, seededRandom, signedNoise} from './seeded-random.ts';

function draw(random: Random, count: number): number[] {
  return Array.from({length: count}, () => random());
}

describe('seededRandom', () => {
  it('gives the same numbers for the same seed', () => {
    assert.deepEqual(draw(seededRandom(7), 5), draw(seededRandom(7), 5));
  });

  it('gives other numbers for another seed', () => {
    assert.notDeepEqual(draw(seededRandom(7), 5), draw(seededRandom(8), 5));
  });

  it('gives numbers from 0 to 1', () => {
    for (const value of draw(seededRandom(12345), 1000)) {
      assert.ok(value >= 0 && value <= 1);
    }
  });
});

describe('signedNoise', () => {
  it('maps 0 to -1, a half to 0 and 1 to 1', () => {
    const values: number[] = [0, 0.5, 1];
    const random: Random = () => values.shift() ?? 0;
    assert.deepEqual(
      [signedNoise(random), signedNoise(random), signedNoise(random)],
      [-1, 0, 1],
    );
  });
});
