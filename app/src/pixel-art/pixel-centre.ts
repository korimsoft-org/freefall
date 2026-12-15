import {aPoint} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';

export function pixelCentre(x: number, y: number): Point {
  return aPoint(x + 0.5, y + 0.5);
}
