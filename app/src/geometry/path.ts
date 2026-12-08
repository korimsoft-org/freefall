import type { Path, Point } from './geometry';

export function aPath(from: Point, to: Point): Path {
    return { from, to };
}
