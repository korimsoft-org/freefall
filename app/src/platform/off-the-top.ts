import {clamp} from 'korimsoft-korimath';

export function shareOffTheTop(top: number, height: number): number {
  return clamp(-top / height, 0, 1);
}
