import type { CollisionCircle, CollisionEdges } from './collision-zones';
import type { Contact } from './contact';

export function edgesContact(circle: CollisionCircle, edges: CollisionEdges): Contact | undefined {
    const { x, y } = circle.path.to;
    const { radius } = circle;
    if (x < edges.left + radius) {
        return { side: 'left', position: { x: edges.left + radius, y } };
    }
    if (x > edges.right - radius) {
        return { side: 'right', position: { x: edges.right - radius, y } };
    }
    if (y - radius < edges.top) {
        return { side: 'top', position: { x, y: edges.top + radius } };
    }
    if (y > edges.bottom - radius) {
        return { side: 'bottom', position: { x, y: edges.bottom - radius } };
    }
    return undefined;
}
