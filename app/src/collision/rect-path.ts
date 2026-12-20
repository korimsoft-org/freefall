import type {Path} from '../geometry/geometry';
import type {CollisionCircle, CollisionRect} from './collision-zones';
import {aContact, type Contact} from './contact';
import {cornerContact} from './corner-contact';
import {aPoint, getPointBetween, type Point} from 'korimsoft-korimath';
import {entersCircle} from './path-touch';
import {aPath} from '../geometry/path';

type CornerSpot = {
  x: number;
  side: 'left' | 'right';
};

type Touch = {
  at: number;
  corner?: CornerSpot;
};

// A fast ball can pass the rectangle's top within one move, so where it ended up shows no overlap.
// The path is measured against the rectangle, which moved too: y is the centre's offset from the rectangle top.
export function rectPath(
  circle: CollisionCircle,
  rect: CollisionRect,
): Contact | undefined {
  const {radius} = circle;
  const path: Path = aPath(
    aPoint(circle.path.from.x, circle.path.from.y - rect.previousPosition.y),
    aPoint(circle.path.to.x, circle.path.to.y - rect.position.y),
  );
  const leftEdge = rect.position.x;
  const rightEdge = leftEdge + rect.width;
  const touches = [
    topTouch(path, radius, leftEdge, rightEdge),
    cornerTouch(path, radius, {x: leftEdge, side: 'left'}),
    cornerTouch(path, radius, {x: rightEdge, side: 'right'}),
  ].filter((touch): touch is Touch => touch !== undefined);
  if (touches.length === 0) {
    return undefined;
  }
  const first = touches.reduce((earliest, touch) =>
    touch.at < earliest.at ? touch : earliest,
  );
  const point = getPointBetween(path.from, path.to, first.at);
  const top = rect.position.y;
  if (first.corner) {
    // A ball already touching the corner slides along it from where it moved to; put back where it started, it would never get off it.
    const touchedFrom: Point = first.at === 0 ? path.to : point;
    const centre = aPoint(touchedFrom.x, top + touchedFrom.y);
    return cornerContact(
      first.corner.side,
      aPoint(first.corner.x, top),
      centre,
      radius,
    );
  }
  return aContact('top', aPoint(point.x, top - radius));
}

function topTouch(
  path: Path,
  radius: number,
  leftEdge: number,
  rightEdge: number,
): Touch | undefined {
  const {from, to} = path;
  const noNewTouch: boolean =
    from.y >= -radius || to.y < -radius || to.y === from.y;
  if (noNewTouch) {
    return undefined;
  }
  const at = (-radius - from.y) / (to.y - from.y);
  const x = getPointBetween(path.from, path.to, at).x;
  return leftEdge < x && x < rightEdge ? {at} : undefined;
}

function cornerTouch(
  path: Path,
  radius: number,
  corner: CornerSpot,
): Touch | undefined {
  const at = entersCircle(path, aPoint(corner.x, 0), radius);
  if (at === undefined) {
    return undefined;
  }
  const point = getPointBetween(path.from, path.to, at);
  const besideEdge =
    corner.side === 'left' ? point.x <= corner.x : point.x >= corner.x;
  return besideEdge && point.y <= 0 ? {at, corner} : undefined;
}
