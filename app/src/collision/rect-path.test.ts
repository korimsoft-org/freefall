import { rectPath } from './rect-path';
import { givenA100By10Rect, givenACollisionCircle } from '../test/fixtures/collision';
import type { Point } from '../geometry/geometry';

const RECT = givenA100By10Rect({ at: { x: 100, y: 100 } });

function circleFrom(from: Point, to: Point) {
    return givenACollisionCircle({ from, at: to, radius: 10 });
}

describe('rectPath, for a 100 × 10 px rectangle at (100, 100) and a circle of radius 10', () => {
    it('is where the circle\'s bottom edge crossed the rectangle top, over the rectangle', () => {
        const contact = rectPath(circleFrom({ x: 140, y: 80 }, { x: 160, y: 100.5 }), RECT);

        expect(contact?.side).toBe('top');
        expect(contact?.corner).toBeUndefined();
        expect(contact?.position.y).toBe(90);
        expect(contact?.position.x).toBeCloseTo(140 + 20 * (10 / 20.5));
    });

    it('returns no contact (undefined) while the circle stays above the rectangle', () => {
        expect(rectPath(circleFrom({ x: 150, y: 70 }, { x: 150, y: 85 }), RECT)).toBeUndefined();
    });

    it('returns no contact (undefined) for a circle resting right on the rectangle top at (197, 90), that rolls past the right corner to (203.5, 90.1), clear of it', () => {
        expect(rectPath(circleFrom({ x: 197, y: 90 }, { x: 203.5, y: 90.1 }), RECT)).toBeUndefined();
    });

    it('returns no contact (undefined) for a circle that started with its bottom edge already below the rectangle top', () => {
        expect(rectPath(circleFrom({ x: 150, y: 95 }, { x: 150, y: 115 }), RECT)).toBeUndefined();
    });

    it.each([
        ['left', 85],
        ['right', 215],
    ])('returns no contact (undefined) for a circle falling more than a radius beside the rectangle, on its %s at x %d', (_side: string, x: number) => {
        expect(rectPath(circleFrom({ x, y: 80 }, { x, y: 110 }), RECT)).toBeUndefined();
    });

    it.each([
        ['left', 95, { x: 100, y: 100 }],
        ['right', 205, { x: 200, y: 100 }],
    ])('is on the %s corner, one radius from it, for a circle falling 5 px past that edge: √(10² − 5²) above the corner', (side, x, corner) => {
        const contact = rectPath(circleFrom({ x, y: 80 }, { x, y: 101 }), RECT);

        expect(contact?.side).toBe(side);
        expect(contact?.corner).toEqual(corner);
        expect(contact?.position.x).toBeCloseTo(x);
        expect(contact?.position.y).toBeCloseTo(100 - Math.sqrt(75));
    });

    it('returns no contact (undefined) for a circle moving away from the corner it touches, from (94, 92), 6 px left of and 8 px above the left corner', () => {
        expect(rectPath(circleFrom({ x: 94, y: 92 }, { x: 93.5, y: 92.2 }), RECT)).toBeUndefined();
    });

    it('counts how far the rectangle rose during the move, as against one that stayed at 100 the circle would have started below its top', () => {
        const rising = givenA100By10Rect({ from: { x: 100, y: 103 }, at: { x: 100, y: 100 } });

        const contact = rectPath(circleFrom({ x: 150, y: 90.5 }, { x: 150, y: 91 }), rising);

        expect(contact?.position.y).toBe(90);
    });
});
