import {clamp} from '../utils/pcm.ts';

export function softSquare(sine: number, drive: number): number {
  return clamp(sine * drive);
}
