import type { Path, Point } from '../geometry/geometry';

export function entersCircle(path: Path, centre: Point, radius: number): number | undefined {
    const start = { x: path.from.x - centre.x, y: path.from.y - centre.y };
    const step = { x: path.to.x - path.from.x, y: path.to.y - path.from.y };
    const startOutside = start.x ** 2 + start.y ** 2 - radius ** 2;
    const a = step.x ** 2 + step.y ** 2;
    const b = 2 * (start.x * step.x + start.y * step.y);
    // A bounce leaves the ball touching; moving away from there is no new touch.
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

export function pointAt(path: Path, at: number): Point {
    return {
        x: path.from.x + at * (path.to.x - path.from.x),
        y: path.from.y + at * (path.to.y - path.from.y),
    };
}
