import type { Point } from '../geometry/geometry';
import { aPoint } from '../geometry/point';

export function pixelCentre(x: number, y: number): Point {
    return aPoint(x + 0.5, y + 0.5);
}
