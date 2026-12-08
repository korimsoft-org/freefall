import type { Point, Vector } from './geometry';

type VectorComponents = [x: number, y: number];
type VectorEnds = [start: Point, end: Point];

export function aVector(...args: VectorComponents | VectorEnds): Vector {
    if (isComponents(args)) {
        const [x, y]: VectorComponents = args;
        return { x, y };
    }
    const [start, end]: VectorEnds = args;
    return { x: end.x - start.x, y: end.y - start.y };
}

function isComponents(args: VectorComponents | VectorEnds): args is VectorComponents {
    return typeof args[0] === 'number';
}

export function offset(point: Point, vector: Vector): Point {
    return { x: point.x + vector.x, y: point.y + vector.y };
}

export function scale(vector: Vector, factor: number): Vector {
    return { x: vector.x * factor, y: vector.y * factor };
}

export function lengthOf(vector: Vector): number {
    return Math.hypot(vector.x, vector.y);
}

export function distanceBetween(from: Point, to: Point): number {
    return lengthOf(aVector(from, to));
}
