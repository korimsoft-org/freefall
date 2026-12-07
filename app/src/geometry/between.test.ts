import { getPointBetween } from './between';
import type { Point } from './geometry';

describe('getPointBetween', () => {
    it('is the start at a fraction of 0', () => {
        const point: Point = getPointBetween({ x: 10, y: 20 }, { x: 30, y: 60 }, 0);

        expect(point).toEqual({ x: 10, y: 20 });
    });

    it('is halfway, (20, 40), at a fraction of 0.5 from (10, 20) to (30, 60)', () => {
        const point: Point = getPointBetween({ x: 10, y: 20 }, { x: 30, y: 60 }, 0.5);

        expect(point).toEqual({ x: 20, y: 40 });
    });

    it('goes up as well as down: a quarter of the way from y 100 to y 92 is y 98', () => {
        const point: Point = getPointBetween({ x: 0, y: 100 }, { x: 0, y: 92 }, 0.25);

        expect(point).toEqual({ x: 0, y: 98 });
    });
});
