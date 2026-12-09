export type Random = () => number;

const MULTIPLIER = 1103515245;
const INCREMENT = 12345;
const MODULUS_MASK = 0x7fffffff;

export function seededRandom(seed: number): Random {
  let state: number = seed;
  return () => {
    state = (state * MULTIPLIER + INCREMENT) & MODULUS_MASK;
    return state / MODULUS_MASK;
  };
}

export function signedNoise(random: Random): number {
  return -1 + 2 * random();
}
