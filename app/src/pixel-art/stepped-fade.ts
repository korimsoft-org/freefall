const FADE_STEPS = 4;

// Fades in a few hard steps rather than smoothly, as 16-bit era hardware would.
export function steppedFade(age: number, lifeTicks: number): number {
  return 1 - Math.floor((age * FADE_STEPS) / lifeTicks) / FADE_STEPS;
}
