import {aPoint, distanceBetween} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import {aContact, type Contact} from './contact';

export function cornerContact(
  side: 'left' | 'right',
  corner: Point,
  centre: Point,
  radius: number,
): Contact {
  const dx = centre.x - corner.x;
  const dy = centre.y - corner.y;
  // A ball more beside the corner than above it hits the side: pushed straight out, it falls on past the corner instead of riding up on it.
  if (Math.abs(dx) > -dy) {
    const outwards: number = side === 'left' ? -1 : 1;
    const besideCorner: number =
      dy >= 0 ? radius : Math.sqrt(radius ** 2 - dy ** 2);
    return aContact(side, aPoint(corner.x + outwards * besideCorner, centre.y));
  }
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
