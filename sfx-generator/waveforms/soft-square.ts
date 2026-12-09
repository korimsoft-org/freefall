export function softSquare(sine: number, drive: number): number {
  const magnitude: number = Math.min(Math.abs(sine) * drive, 1);
  return sine < 0 || Object.is(sine, -0) ? -magnitude : magnitude;
}
