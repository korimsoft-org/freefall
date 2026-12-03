import type { Point } from '../geometry/geometry';
import type { CollisionCircle, CollisionRect } from './collision-zones';

export function circleOverlapsRect({ path: { to: centre }, radius }: CollisionCircle, rect: CollisionRect): boolean {
    const { x, y }: Point = rect.position;
    const closestX: number = Math.min(Math.max(centre.x, x), x + rect.width);
    const closestY: number = Math.min(Math.max(centre.y, y), y + rect.height);
    return Math.hypot(centre.x - closestX, centre.y - closestY) < radius;
}
