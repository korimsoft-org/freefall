import type {Point} from '../geometry/geometry';
import type {CollisionCircle, CollisionRect} from './collision-zones';
import {distanceBetween, offset, aVector} from '../geometry/vector';
import {clampToRect} from '../geometry/rect';

export function circleOverlapsRect(
  {path: {to: centre}, radius}: CollisionCircle,
  rect: CollisionRect,
): boolean {
  const bottomRight: Point = offset(
    rect.position,
    aVector(rect.width, rect.height),
  );
  const closest: Point = clampToRect(centre, rect.position, bottomRight);
  return distanceBetween(centre, closest) < radius;
}
