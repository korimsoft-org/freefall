export function sineSquare(frequency: number, t: number): number {
  return Math.sin(2 * Math.PI * frequency * t) >= 0 ? 1 : -1;
}
