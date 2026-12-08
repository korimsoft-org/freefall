import { aPoint } from './point';
import type { Point } from './geometry';

describe('aPoint', () => {
    it.each([
        ['the origin', 0, 0, { x: 0, y: 0 }],
        ['right and down', 20, 40, { x: 20, y: 40 }],
        ['left and up', -6, -3, { x: -6, y: -3 }],
    ])('is %s from %d and %d: %j', (_case: string, x: number, y: number, point: Point) => {
        expect(aPoint(x, y)).toEqual(point);
    });
});
