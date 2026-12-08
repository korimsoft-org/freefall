import type { Path, Point } from '../geometry/geometry';
import type { CollisionCircle } from './collision-zones';
import { aContact, type Contact, type Side } from './contact';
import { getPointBetween } from '../geometry/between';
import { aVector, lengthOf, offset, scale } from '../geometry/vector';
import { entersCircle } from './path-touch';
import { aPath } from '../geometry/path';
import { aPoint } from '../geometry/point';

// The target may move too, so the ball's path is measured from the target's centre, before and after its move.
export function circleContact(ball: CollisionCircle, target: CollisionCircle): Contact | undefined {
    const path: Path = aPath(aVector(target.path.from, ball.path.from), aVector(target.path.to, ball.path.to));
    const reach: number = ball.radius + target.radius;
    const at: number | undefined = entersCircle(path, aPoint(0, 0), reach);
    const touchPoint: Point | undefined = at === undefined ? outOfOverlap(path.to, reach) : getPointBetween(path.from, path.to, at);
    if (touchPoint === undefined) {
        return undefined;
    }
    const centre: Point = target.path.to;
    return aContact(sideOf(touchPoint), offset(centre, touchPoint));
}

function outOfOverlap(end: Point, reach: number): Point | undefined {
    const distance: number = lengthOf(end);
    if (distance >= reach) {
        return undefined;
    }
    return distance > 0 ? scale(end, reach / distance) : aVector(0, -reach);
}

function sideOf(touchPoint: Point): Side {
    if (Math.abs(touchPoint.x) > Math.abs(touchPoint.y)) {
        return touchPoint.x < 0 ? 'left' : 'right';
    }
    return touchPoint.y < 0 ? 'top' : 'bottom';
}
