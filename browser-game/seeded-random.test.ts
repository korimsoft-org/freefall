import {seedPageRandom} from './seeded-random.ts';

const realRandom: () => number = Math.random;

afterEach(() => {
  Math.random = realRandom;
});

function draws(seed: number): number[] {
  seedPageRandom(seed);
  return Array.from({length: 5}, () => Math.random());
}

describe('seedPageRandom', () => {
  it('makes Math.random draw the same numbers for the same seed', () => {
    expect(draws(42)).toEqual(draws(42));
  });

  it('makes Math.random draw other numbers for another seed', () => {
    expect(draws(42)).not.toEqual(draws(43));
  });

  it('draws numbers from 0 up to 1', () => {
    const numbers: number[] = draws(7);
    expect(numbers.every(n => n >= 0 && n < 1)).toBe(true);
  });
});
