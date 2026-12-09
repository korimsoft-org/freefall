import {clamp} from '../utils/clamp.ts';

export function softSquare(sine: number, drive: number): number {
  return clamp(sine * drive);
}
