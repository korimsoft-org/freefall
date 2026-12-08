import type { Point } from '../geometry/geometry';
import type { CollisionCircle, CollisionRect } from './collision-zones';
import { clamp } from '../math/clamp';
import { distanceBetween } from '../geometry/vector';

export function circleOverlapsRect({ path: { to: centre }, radius }: CollisionCircle, rect: CollisionRect): boolean {
    const { x, y }: Point = rect.position;
    const closest: Point = { x: clamp(centre.x, x, x + rect.width), y: clamp(centre.y, y, y + rect.height) };
    return distanceBetween(centre, closest) < radius;
}
