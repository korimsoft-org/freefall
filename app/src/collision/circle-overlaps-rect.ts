import {aVector, distanceBetween, offset} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import type {CollisionCircle, CollisionRect} from './collision-zones';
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
