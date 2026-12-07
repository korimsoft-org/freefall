import type { Point } from './geometry';

export function getPointBetween(start: Point, end: Point, fraction: number): Point {
    return { x: start.x + (end.x - start.x) * fraction, y: start.y + (end.y - start.y) * fraction };
}
