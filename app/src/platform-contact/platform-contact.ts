import { LEFT, RIGHT, type Corner, type Platform } from '../platform/platform';
import type { Path, Point } from '../geometry/geometry';

export type Contact = {
    position: Point,
    corner?: Corner,
};

type Touch = {
    at: number,
    corner?: Corner,
};

// The path is measured against the platform, which moved too: y is the ball centre's offset from the platform top.
export function firstContact(ballPath: Path, radius: number, platform: Platform): Contact | undefined {
    const path: Path = {
        from: { x: ballPath.from.x, y: ballPath.from.y - platform.previousPosition.y },
        to: { x: ballPath.to.x, y: ballPath.to.y - platform.position.y },
    };
    const leftEdge = platform.position.x;
    const rightEdge = leftEdge + platform.width;
    const touches = [
        topTouch(path, radius, leftEdge, rightEdge),
        cornerTouch(path, radius, { x: leftEdge, side: LEFT }),
        cornerTouch(path, radius, { x: rightEdge, side: RIGHT }),
    ].filter((touch): touch is Touch => touch !== undefined);
    if (touches.length === 0) {
        return undefined;
    }
    const first = touches.reduce((earliest, touch) => touch.at < earliest.at ? touch : earliest);
    const point = pointAt(path, first.at);
    const contact: Contact = { position: { x: point.x, y: platform.position.y + point.y } };
    return first.corner ? { ...contact, corner: first.corner } : contact;
}

function topTouch(path: Path, radius: number, leftEdge: number, rightEdge: number): Touch | undefined {
    const { from, to } = path;
    if (from.y > -radius || to.y < -radius || to.y === from.y) {
        return undefined;
    }
    const at = (-radius - from.y) / (to.y - from.y);
    const x = pointAt(path, at).x;
    return leftEdge < x && x < rightEdge ? { at } : undefined;
}

function cornerTouch(path: Path, radius: number, corner: Corner): Touch | undefined {
    const at = entersCircle(path, { x: corner.x, y: 0 }, radius);
    if (at === undefined) {
        return undefined;
    }
    const point = pointAt(path, at);
    const besideEdge = corner.side === LEFT ? point.x <= corner.x : point.x >= corner.x;
    return besideEdge && point.y <= 0 ? { at, corner } : undefined;
}

function entersCircle(path: Path, centre: Point, radius: number): number | undefined {
    const start = { x: path.from.x - centre.x, y: path.from.y - centre.y };
    const step = { x: path.to.x - path.from.x, y: path.to.y - path.from.y };
    const startOutside = start.x ** 2 + start.y ** 2 - radius ** 2;
    const a = step.x ** 2 + step.y ** 2;
    const b = 2 * (start.x * step.x + start.y * step.y);
    // A bounce leaves the ball one radius from the corner; moving away from there is no new touch.
    if (startOutside <= 0) {
        return b < 0 ? 0 : undefined;
    }
    const discriminant = b ** 2 - 4 * a * startOutside;
    if (a === 0 || discriminant < 0) {
        return undefined;
    }
    const at = (-b - Math.sqrt(discriminant)) / (2 * a);
    return 0 <= at && at <= 1 ? at : undefined;
}

function pointAt(path: Path, at: number): Point {
    return {
        x: path.from.x + at * (path.to.x - path.from.x),
        y: path.from.y + at * (path.to.y - path.from.y),
    };
}
