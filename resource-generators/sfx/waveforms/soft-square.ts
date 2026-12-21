import {clamp} from 'korimsoft-korimath';

export function softSquare(sine: number, drive: number): number {
  return clamp(sine * drive, -1, 1);
}
