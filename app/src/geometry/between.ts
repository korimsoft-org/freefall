import type {Point} from './geometry';
import {aVector, offset, scale} from './vector';

export function getPointBetween(
  start: Point,
  end: Point,
  share: number,
): Point {
  return offset(start, scale(aVector(start, end), share));
}
