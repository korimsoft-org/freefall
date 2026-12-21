export function attack(sample: number, attackSamples: number): number {
  return Math.min(1, sample / attackSamples);
}

export function powerDecay(progress: number, power: number): number {
  return (1 - progress) ** power;
}

export function exponentialDecay(
  seconds: number,
  decaySeconds: number,
): number {
  return Math.exp(-seconds / decaySeconds);
}

export function swell(progress: number): number {
  return Math.sin(Math.PI * progress);
}
