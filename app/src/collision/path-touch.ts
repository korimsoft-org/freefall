import {aVector} from 'korimsoft-korimath';
import type {Point, Vector} from 'korimsoft-korimath';
import type {Path} from '../geometry/geometry';

// A contact puts the ball exactly one radius away, which rounding can leave a hair outside.
const ROUNDING_ERROR = 1e-9;

export function entersCircle(
  path: Path,
  centre: Point,
  radius: number,
): number | undefined {
  const start: Vector = aVector(centre, path.from);
  const step: Vector = aVector(path.from, path.to);
  const startOutside = start.x ** 2 + start.y ** 2 - radius ** 2;
  const a = step.x ** 2 + step.y ** 2;
  const b = 2 * (start.x * step.x + start.y * step.y);
  // A bounce leaves the ball touching; moving away from there is no new touch.
  if (startOutside <= ROUNDING_ERROR) {
    return b < 0 ? 0 : undefined;
  }
  const discriminant = b ** 2 - 4 * a * startOutside;
  if (a === 0 || discriminant < 0) {
    return undefined;
  }
  const at = (-b - Math.sqrt(discriminant)) / (2 * a);
  return 0 <= at && at <= 1 ? at : undefined;
}
