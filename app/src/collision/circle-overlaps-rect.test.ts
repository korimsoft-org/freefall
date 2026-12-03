import { circleOverlapsRect } from './circle-overlaps-rect';
import { givenA100By10Rect, givenACollisionCircle } from '../test/fixtures/collision';
import type { CollisionCircle, CollisionRect } from './collision-zones';

const RECT: CollisionRect = givenA100By10Rect({ at: { x: 100, y: 100 } });

describe('circleOverlapsRect, for a 100 × 10 px rectangle at (100, 100) and a circle of radius 10', () => {
    it.each([
        ['centre inside the rectangle', 150, 105, true],
        ['centre 9 px above the top', 150, 91, true],
        ['centre 9 px below the bottom', 150, 119, true],
        ['centre 9 px left of the left edge', 91, 105, true],
        ['centre 6 px left of and 6 px above the top left corner, 8.5 px from it', 94, 94, true],
        ['resting on the top, centre exactly 10 px above it', 150, 90, false],
        ['centre 11 px below the bottom', 150, 121, false],
        ['centre 8 px left of and 8 px above the top left corner, 11.3 px from it', 92, 92, false],
    ])('%s (x %d, y %d) → %s', (_case, x, y, overlaps) => {
        expect(circleOverlapsRect(givenACollisionCircle({ at: { x, y }, radius: 10 }), RECT)).toBe(overlaps);
    });

    it('looks only at where the circle is now, not where it came from', () => {
        const circle: CollisionCircle = givenACollisionCircle({ from: { x: 150, y: 105 }, at: { x: 150, y: 150 }, radius: 10 });

        expect(circleOverlapsRect(circle, RECT)).toBe(false);
    });
});
