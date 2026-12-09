export function squareWave(phase: number, duty: number): number {
  return phase % 1 < duty ? 1 : -1;
}
