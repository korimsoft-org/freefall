import type { Path } from '../geometry/geometry';
import type { CollisionCircle, CollisionRect } from './collision-zones';
import type { Contact } from './contact';
import { cornerContact } from './corner-contact';
import { entersCircle, pointAt } from './path-touch';

type CornerSpot = {
    x: number,
    side: 'left' | 'right',
};

type Touch = {
    at: number,
    corner?: CornerSpot,
};

// A fast ball can pass the rectangle's top within one move, so where it ended up shows no overlap.
// The path is measured against the rectangle, which moved too: y is the centre's offset from the rectangle top.
export function rectPath(circle: CollisionCircle, rect: CollisionRect): Contact | undefined {
    const { radius } = circle;
    const path: Path = {
        from: { x: circle.path.from.x, y: circle.path.from.y - rect.previousPosition.y },
        to: { x: circle.path.to.x, y: circle.path.to.y - rect.position.y },
    };
    const leftEdge = rect.position.x;
    const rightEdge = leftEdge + rect.width;
    const touches = [
        topTouch(path, radius, leftEdge, rightEdge),
        cornerTouch(path, radius, { x: leftEdge, side: 'left' }),
        cornerTouch(path, radius, { x: rightEdge, side: 'right' }),
    ].filter((touch): touch is Touch => touch !== undefined);
    if (touches.length === 0) {
        return undefined;
    }
    const first = touches.reduce((earliest, touch) => touch.at < earliest.at ? touch : earliest);
    const point = pointAt(path, first.at);
    const top = rect.position.y;
    if (first.corner) {
        const centre = { x: point.x, y: top + point.y };
        return cornerContact(first.corner.side, { x: first.corner.x, y: top }, centre, radius);
    }
    return { side: 'top', position: { x: point.x, y: top - radius } };
}

function topTouch(path: Path, radius: number, leftEdge: number, rightEdge: number): Touch | undefined {
    const { from, to } = path;
    // A ball resting right on the top, as on a platform that does not bounce it, is no new touch; else it would be held where it started.
    if (from.y >= -radius || to.y < -radius || to.y === from.y) {
        return undefined;
    }
    const at = (-radius - from.y) / (to.y - from.y);
    const x = pointAt(path, at).x;
    return leftEdge < x && x < rightEdge ? { at } : undefined;
}

function cornerTouch(path: Path, radius: number, corner: CornerSpot): Touch | undefined {
    const at = entersCircle(path, { x: corner.x, y: 0 }, radius);
    if (at === undefined) {
        return undefined;
    }
    const point = pointAt(path, at);
    const besideEdge = corner.side === 'left' ? point.x <= corner.x : point.x >= corner.x;
    return besideEdge && point.y <= 0 ? { at, corner } : undefined;
}
