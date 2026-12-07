import { entersCircle } from './path-touch';
import type { Point } from '../geometry/geometry';

const CENTRE: Point = { x: 100, y: 100 };

describe('entersCircle, for a circle of radius 10 around (100, 100)', () => {
    it.each([
        ['how far along the path it first comes within the radius, 0.5', { x: 100, y: 70 }, { x: 100, y: 110 }, expect.closeTo(0.5)],
        ['none for a path that passes beside the circle', { x: 120, y: 70 }, { x: 120, y: 130 }, undefined],
        ['none for a path that ends before the circle', { x: 100, y: 50 }, { x: 100, y: 80 }, undefined],
        ['at the start, 0, for a path that starts touching and goes in', { x: 100, y: 90 }, { x: 100, y: 95 }, 0],
        ['none for a path that starts touching and goes away', { x: 100, y: 90 }, { x: 100, y: 80 }, undefined],
    ])('is %s: from %j to %j', (_case: string, from: Point, to: Point, share: unknown) => {
        expect(entersCircle({ from, to }, CENTRE, 10)).toEqual(share);
    });
});
