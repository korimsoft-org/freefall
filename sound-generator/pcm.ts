export const FULL_SCALE = 32767;

export type Rounding = (value: number) => number;

export function clamp(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

export function toPcm16(
  samples: ArrayLike<number>,
  rounding: Rounding,
): Int16Array {
  return Int16Array.from(samples, sample =>
    rounding(clamp(sample) * FULL_SCALE),
  );
}

export function normalizeToPeak(
  samples: readonly number[],
  peak: number,
): Int16Array {
  const loudest: number = Math.max(...samples.map(Math.abs));
  const gain: number = peak / loudest;
  return Int16Array.from(samples, sample => Math.trunc(sample * gain));
}
