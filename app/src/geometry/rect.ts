import type {Point, Rect} from './geometry';
import {clamp} from 'korimsoft-korimath';
import {aPoint} from './point';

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
