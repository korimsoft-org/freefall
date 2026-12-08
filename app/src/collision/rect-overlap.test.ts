import { rectOverlap } from './rect-overlap';
import { givenA100By10Rect, givenACollisionCircle } from '../test/fixtures/collision';
import { distanceBetween } from '../geometry/vector';

const RECT = givenA100By10Rect({ at: { x: 100, y: 100 } });
const GOING_RIGHT = 5;
const GOING_LEFT = -5;

describe('rectOverlap, for a 100 × 10 px rectangle at (100, 100) and a circle of radius 10', () => {
    describe('top', () => {
        it.each([
            ['circle above the middle, touching it', 150, 95, true],
            ['circle bottom exactly on the rectangle', 150, 90, true],
            ['circle centre exactly on the rectangle', 150, 100, true],
            ['circle just above', 150, 89, false],
            ['circle centre below the rectangle top', 150, 101, false],
            ['circle centre on the left edge', 100, 95, false],
            ['circle centre on the right edge', 200, 95, false],
        ])('%s (x %d, y %d) → %s', (_case, x, y, hits) => {
            const contact = rectOverlap(givenACollisionCircle({ at: { x, y }, radius: 10 }), RECT);

            expect(contact?.side === 'top').toBe(hits);
        });

        it('puts the circle on the top, where it is across', () => {
            expect(rectOverlap(givenACollisionCircle({ at: { x: 150, y: 95 }, radius: 10 }), RECT))
                .toEqual({ side: 'top', position: { x: 150, y: 90 } });
        });
    });

    describe('corner', () => {
        it.each([
            ['centre 2 px left of the left edge, outline over the corner', 98, 91, { side: 'left', corner: { x: 100, y: 100 } }],
            ['centre 2 px right of the right edge, outline over the corner', 202, 91, { side: 'right', corner: { x: 200, y: 100 } }],
            ['centre exactly on the left edge', 100, 90, { side: 'left', corner: { x: 100, y: 100 } }],
            ['centre exactly on the right edge', 200, 90, { side: 'right', corner: { x: 200, y: 100 } }],
        ])('%s (x %d, y %d) → %o', (_case, x, y, corner) => {
            expect(rectOverlap(givenACollisionCircle({ at: { x, y }, radius: 10 }), RECT)).toMatchObject(corner);
        });

        it.each([
            ['centre a whole radius past the edge', 90, 95],
            ['centre below the rectangle top', 98, 101],
            ['outline still above the corner', 98, 90],
        ])('%s (x %d, y %d) → none', (_case, x, y) => {
            expect(rectOverlap(givenACollisionCircle({ at: { x, y }, radius: 10 }), RECT)).toBeUndefined();
        });

        it('puts the circle one radius from the corner', () => {
            const contact = rectOverlap(givenACollisionCircle({ at: { x: 98, y: 91 }, radius: 10 }), RECT);

            expect(distanceBetween(contact!.position, { x: 100, y: 100 })).toBeCloseTo(10);
            expect(contact!.position.x).toBeLessThan(98);
        });
    });

    describe('left side', () => {
        it('is hit by a circle going right whose width covers the left edge, and pushes it aside', () => {
            const contact = rectOverlap(givenACollisionCircle({ at: { x: 95, y: 105 }, radius: 10, velocityX: GOING_RIGHT }), RECT);

            expect(contact).toEqual({ side: 'left', position: { x: 90, y: 105 } });
        });

        it('is not hit by a circle that is not going right', () => {
            expect(rectOverlap(givenACollisionCircle({ at: { x: 95, y: 105 }, radius: 10 }), RECT)).toBeUndefined();
        });

        it('is not hit by a circle still left of the edge', () => {
            expect(rectOverlap(givenACollisionCircle({ at: { x: 89, y: 105 }, radius: 10, velocityX: GOING_RIGHT }), RECT)).toBeUndefined();
        });

        it.each([
            ['covering the top edge', 100, true],
            ['covering the bottom edge', 115, true],
            ['above the rectangle', 80, false],
            ['below the rectangle', 125, false],
        ])('with the circle %s (y %d) → %s', (_case, y, hits) => {
            const contact = rectOverlap(givenACollisionCircle({ at: { x: 95, y }, radius: 10, velocityX: GOING_RIGHT }), RECT);

            expect(contact?.side === 'left').toBe(hits);
        });
    });

    describe('right side', () => {
        it('is hit by a circle going left whose width covers the right edge, and pushes it aside', () => {
            const contact = rectOverlap(givenACollisionCircle({ at: { x: 205, y: 105 }, radius: 10, velocityX: GOING_LEFT }), RECT);

            expect(contact).toEqual({ side: 'right', position: { x: 210, y: 105 } });
        });

        it('is not hit by a circle going right', () => {
            expect(rectOverlap(givenACollisionCircle({ at: { x: 205, y: 105 }, radius: 10, velocityX: GOING_RIGHT }), RECT)).toBeUndefined();
        });

        it('is not hit by a circle above the rectangle', () => {
            expect(rectOverlap(givenACollisionCircle({ at: { x: 205, y: 80 }, radius: 10, velocityX: GOING_LEFT }), RECT)).toBeUndefined();
        });
    });
});
