import {aPoint, clamp} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import type {Rect} from './geometry';

export function aRect(position: Point, w: number, h: number): Rect {
  return {position, w, h};
}

export function clampToRect(
  value: Point,
  lowerBound: Point,
  upperBound: Point,
): Point {
  return aPoint(
    clamp(value.x, lowerBound.x, upperBound.x),
    clamp(value.y, lowerBound.y, upperBound.y),
  );
}
