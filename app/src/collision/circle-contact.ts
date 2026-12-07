import type { Path, Point } from '../geometry/geometry';
import type { CollisionCircle } from './collision-zones';
import type { Contact, Side } from './contact';
import { getPointBetween } from '../geometry/between';
import { entersCircle } from './path-touch';

// The target may move too, so the ball's path is measured from the target's centre, before and after its move.
export function circleContact(ball: CollisionCircle, target: CollisionCircle): Contact | undefined {
    const path: Path = {
        from: offset(ball.path.from, target.path.from),
        to: offset(ball.path.to, target.path.to),
    };
    const reach: number = ball.radius + target.radius;
    const at: number | undefined = entersCircle(path, { x: 0, y: 0 }, reach);
    const touchPoint: Point | undefined = at === undefined ? outOfOverlap(path.to, reach) : getPointBetween(path.from, path.to, at);
    if (touchPoint === undefined) {
        return undefined;
    }
    const centre: Point = target.path.to;
    return { side: sideOf(touchPoint), position: { x: centre.x + touchPoint.x, y: centre.y + touchPoint.y } };
}

function offset(point: Point, centre: Point): Point {
    return { x: point.x - centre.x, y: point.y - centre.y };
}

function outOfOverlap(end: Point, reach: number): Point | undefined {
    const distance: number = Math.hypot(end.x, end.y);
    if (distance >= reach) {
        return undefined;
    }
    return distance > 0 ? { x: end.x / distance * reach, y: end.y / distance * reach } : { x: 0, y: -reach };
}

function sideOf(touchPoint: Point): Side {
    if (Math.abs(touchPoint.x) > Math.abs(touchPoint.y)) {
        return touchPoint.x < 0 ? 'left' : 'right';
    }
    return touchPoint.y < 0 ? 'top' : 'bottom';
}
