import type { CollisionCircle, CollisionRect } from './collision-boxes';
import type { Contact } from './contact';
import { cornerContact } from './corner-contact';

export function rectOverlap(circle: CollisionCircle, rect: CollisionRect): Contact | undefined {
    return onTop(circle, rect)
        ?? onCorner(circle, rect)
        ?? againstLeft(circle, rect)
        ?? againstRight(circle, rect);
}

function onTop({ path: { to: centre }, radius }: CollisionCircle, rect: CollisionRect): Contact | undefined {
    const { x, y } = rect.position;
    const over = x < centre.x && centre.x < x + rect.width;
    const touches = y <= centre.y + radius && centre.y <= y;
    return over && touches ? { side: 'top', position: { x: centre.x, y: y - radius } } : undefined;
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
    const corner = { x: side === 'left' ? x : rightEdge, y };
    const dx = Math.abs(centre.x - corner.x);
    const touches = dx < radius
        && centre.y <= y
        && centre.y + Math.sqrt(radius ** 2 - dx ** 2) >= y;
    return touches ? cornerContact(side, corner, centre, radius) : undefined;
}

function againstLeft(circle: CollisionCircle, rect: CollisionRect): Contact | undefined {
    const { path: { to: centre }, radius, velocity } = circle;
    const leftEdge = rect.position.x;
    const covers = centre.x - radius < leftEdge && leftEdge < centre.x + radius;
    return velocity.x > 0 && covers && overlapsVertically(circle, rect)
        ? { side: 'left', position: { x: leftEdge - radius, y: centre.y } }
        : undefined;
}

function againstRight(circle: CollisionCircle, rect: CollisionRect): Contact | undefined {
    const { path: { to: centre }, radius, velocity } = circle;
    const rightEdge = rect.position.x + rect.width;
    const covers = centre.x - radius < rightEdge && rightEdge < centre.x + radius;
    return velocity.x < 0 && covers && overlapsVertically(circle, rect)
        ? { side: 'right', position: { x: rect.position.x + rect.width + radius, y: centre.y } }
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
