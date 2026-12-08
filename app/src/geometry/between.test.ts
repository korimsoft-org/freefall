import { getPointBetween } from './between';
import type { Point } from './geometry';

describe('getPointBetween', () => {
    it.each([
        ['the start', { x: 10, y: 20 }, { x: 30, y: 60 }, 0, { x: 10, y: 20 }],
        ['halfway', { x: 10, y: 20 }, { x: 30, y: 60 }, 0.5, { x: 20, y: 40 }],
        ['a quarter of the way up', { x: 0, y: 100 }, { x: 0, y: 92 }, 0.25, { x: 0, y: 98 }],
    ])('is %s from %j to %j at a share of %d: %j', (_case: string, from: Point, to: Point, share: number, between: Point) => {
        expect(getPointBetween(from, to, share)).toEqual(between);
    });
});
