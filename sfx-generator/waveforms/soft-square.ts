import {clamp} from '../../app/src/math/clamp.ts';

export function softSquare(sine: number, drive: number): number {
  return clamp(sine * drive, -1, 1);
}
