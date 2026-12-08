import type { CollisionCircle, CollisionRect } from './collision-zones';
import { aContact, type Contact } from './contact';
import { cornerContact } from './corner-contact';
import { aPoint } from '../geometry/point';

export function rectOverlap(circle: CollisionCircle, rect: CollisionRect): Contact | undefined {
    return onTop(circle, rect)
        ?? onCorner(circle, rect)
        ?? againstSide('left', circle, rect)
        ?? againstSide('right', circle, rect);
}

function onTop({ path: { to: centre }, radius }: CollisionCircle, rect: CollisionRect): Contact | undefined {
    const { x, y } = rect.position;
    const over = x < centre.x && centre.x < x + rect.width;
    const touches = y <= centre.y + radius && centre.y <= y;
    return over && touches ? aContact('top', aPoint(centre.x, y - radius)) : undefined;
}

// A ball whose centre is past an edge still hits the top corner while its outline reaches it.
function onCorner({ path: { to: centre }, radius }: CollisionCircle, rect: CollisionRect): Contact | undefined {
    const { x, y } = rect.position;
    const rightEdge = x + rect.width;
    let side: 'left' | 'right';
    if (centre.x <= x) {
        side = 'left';
    } else if (centre.x >= rightEdge) {
        side = 'right';
    } else {
        return undefined;
    }
    const corner = aPoint(side === 'left' ? x : rightEdge, y);
    const dx = Math.abs(centre.x - corner.x);
    const touches = dx < radius
        && centre.y <= y
        && centre.y + Math.sqrt(radius ** 2 - dx ** 2) >= y;
    return touches ? cornerContact(side, corner, centre, radius) : undefined;
}

function againstSide(side: 'left' | 'right', circle: CollisionCircle, rect: CollisionRect): Contact | undefined {
    const { path: { to: centre }, radius, velocity } = circle;
    const towardsRect: number = side === 'left' ? 1 : -1;
    const edge: number = side === 'left' ? rect.position.x : rect.position.x + rect.width;
    const covers: boolean = Math.abs(centre.x - edge) < radius;
    return velocity.x * towardsRect > 0 && covers && overlapsVertically(circle, rect)
        ? aContact(side, aPoint(edge - towardsRect * radius, centre.y))
        : undefined;
}

function overlapsVertically({ path: { to: centre }, radius }: CollisionCircle, rect: CollisionRect): boolean {
    const top = rect.position.y;
    const bottom = top + rect.height;
    const circleTop = centre.y - radius;
    const circleBottom = centre.y + radius;
    const topInside = circleTop < top && top < circleBottom;
    const bottomInside = circleTop < bottom && bottom < circleBottom;
    return topInside || bottomInside;
}
