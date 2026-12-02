import type { Point } from '../geometry/geometry';
import type { CollisionCircle } from './collision-zones';
import type { Contact, Side } from './contact';
import { entersCircle, pointAt } from './path-touch';

// The target may move too, so the ball's path is measured from the target's centre, before and after its move.
export function circleContact(ball: CollisionCircle, target: CollisionCircle): Contact | undefined {
    const path = {
        from: offset(ball.path.from, target.path.from),
        to: offset(ball.path.to, target.path.to),
    };
    const reach = ball.radius + target.radius;
    const at = entersCircle(path, { x: 0, y: 0 }, reach);
    const touch = at === undefined ? outOfOverlap(path.to, reach) : pointAt(path, at);
    if (touch === undefined) {
        return undefined;
    }
    const centre = target.path.to;
    return { side: sideOf(touch), position: { x: centre.x + touch.x, y: centre.y + touch.y } };
}

function offset(point: Point, centre: Point): Point {
    return { x: point.x - centre.x, y: point.y - centre.y };
}

function outOfOverlap(end: Point, reach: number): Point | undefined {
    const distance = Math.hypot(end.x, end.y);
    if (distance >= reach) {
        return undefined;
    }
    return distance > 0 ? { x: end.x / distance * reach, y: end.y / distance * reach } : { x: 0, y: -reach };
}

function sideOf(touch: Point): Side {
    if (Math.abs(touch.x) > Math.abs(touch.y)) {
        return touch.x < 0 ? 'left' : 'right';
    }
    return touch.y < 0 ? 'top' : 'bottom';
}
