export function sineSquare(frequency: number, t: number): number {
  return Math.sign(Math.sin(2 * Math.PI * frequency * t));
}
