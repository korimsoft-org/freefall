import type { CollisionCircle, CollisionEdges } from './collision-zones';
import { aContact, type Contact } from './contact';
import { aPoint } from '../geometry/point';

export function edgesContact(circle: CollisionCircle, edges: CollisionEdges): Contact | undefined {
    const { x, y } = circle.path.to;
    const { radius } = circle;
    if (x < edges.left + radius) {
        return aContact('left', aPoint(edges.left + radius, y));
    }
    if (x > edges.right - radius) {
        return aContact('right', aPoint(edges.right - radius, y));
    }
    if (y - radius < edges.top) {
        return aContact('top', aPoint(x, edges.top + radius));
    }
    if (y > edges.bottom - radius) {
        return aContact('bottom', aPoint(x, edges.bottom - radius));
    }
    return undefined;
}
