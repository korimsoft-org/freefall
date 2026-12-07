import type { Point } from './geometry';

export function getPointBetween(start: Point, end: Point, share: number): Point {
    return { x: start.x + (end.x - start.x) * share, y: start.y + (end.y - start.y) * share };
}
