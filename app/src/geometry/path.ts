import type {Point} from 'korimsoft-korimath';
import type {Path} from './geometry';

export function aPath(from: Point, to: Point): Path {
  return {from, to};
}
