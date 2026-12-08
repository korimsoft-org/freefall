import type { Point, Vector } from './geometry';

export function aVector(start: Point, end: Point): Vector {
    return { x: end.x - start.x, y: end.y - start.y };
}

export function offset(point: Point, vector: Vector): Point {
    return { x: point.x + vector.x, y: point.y + vector.y };
}
