export const SEED = 20261203;

// Runs in the page before the game, so the game makes the same platforms and items on every run.
// Playwright sends it to the page as source text, so it may use nothing from outside itself.
export function seedPageRandom(seed: number): void {
  let state: number = seed;
  Math.random = (): number => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
