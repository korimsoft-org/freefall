import {
  CollisionZoneKind,
  type CollisionCircle,
  type CollisionRect,
} from '../../collision/collision-zones';
import {aVector} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import {aPath} from '../../geometry/path';

export function givenACollisionCircle(circle: {
  at: Point;
  from?: Point;
  radius: number;
  velocityX?: number;
}): CollisionCircle {
  return {
    kind: CollisionZoneKind.Circle,
    path: aPath(circle.from ?? circle.at, circle.at),
    radius: circle.radius,
    velocity: aVector(circle.velocityX ?? 0, 0),
  };
}

export function givenA100By10Rect(rect: {
  at: Point;
  from?: Point;
}): CollisionRect {
  return {
    kind: CollisionZoneKind.Rect,
    previousPosition: rect.from ?? rect.at,
    position: rect.at,
    width: 100,
    height: 10,
  };
}
