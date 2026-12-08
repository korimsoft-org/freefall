import type {Point} from '../geometry/geometry';
import {aContact, type Contact} from './contact';
import {distanceBetween} from '../geometry/vector';
import {aPoint} from '../geometry/point';

export function cornerContact(
  side: 'left' | 'right',
  corner: Point,
  centre: Point,
  radius: number,
): Contact {
  const dx = centre.x - corner.x;
  const dy = centre.y - corner.y;
  const distance: number = distanceBetween(corner, centre);
  const position =
    distance > 0
      ? aPoint(
          corner.x + (dx / distance) * radius,
          corner.y + (dy / distance) * radius,
        )
      : aPoint(centre.x, corner.y - radius);
  return aContact(side, position, corner);
}
