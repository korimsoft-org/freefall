import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {attack, exponentialDecay, powerDecay, swell} from './envelope.ts';

describe('attack', () => {
  it('rises from 0 to 1 over the attack samples and stays at 1', () => {
    assert.deepEqual(
      [0, 5, 10, 20].map(sample => attack(sample, 10)),
      [0, 0.5, 1, 1],
    );
  });
});

describe('powerDecay', () => {
  it('falls from 1 at the start to 0 at the end', () => {
    assert.equal(powerDecay(0, 2), 1);
    assert.equal(powerDecay(1, 2), 0);
  });

  it('halfway, falls to 0.25 with power 2 and stays at 0.5 with power 1', () => {
    assert.equal(powerDecay(0.5, 2), 0.25);
    assert.equal(powerDecay(0.5, 1), 0.5);
  });
});

describe('exponentialDecay', () => {
  it('is 1 at the start and 1/e after the decay seconds', () => {
    assert.equal(exponentialDecay(0, 0.05), 1);
    assert.equal(exponentialDecay(0.05, 0.05), Math.exp(-1));
  });
});

describe('swell', () => {
  it('rises from 0 to 1 halfway and falls back to 0 at the end', () => {
    assert.equal(swell(0), 0);
    assert.equal(swell(0.5), 1);
    assert.ok(Math.abs(swell(1)) < 1e-15);
  });
});
