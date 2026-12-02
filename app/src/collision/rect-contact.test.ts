import { rectContact } from './rect-contact';
import { givenA100By10Rect, givenACollisionCircle } from '../test/fixtures/collision';

const RECT = givenA100By10Rect({ at: { x: 100, y: 100 } });

describe('rectContact, for a 100 × 10 px rectangle at (100, 100) and a circle of radius 10', () => {
    it('is where the circle ended up, when that overlaps the rectangle', () => {
        const circle = givenACollisionCircle({ from: { x: 120, y: 60 }, at: { x: 150, y: 95 }, radius: 10 });

        expect(rectContact(circle, RECT)).toEqual({ side: 'top', position: { x: 150, y: 90 } });
    });

    it('follows the path of a circle that passed the rectangle in one move', () => {
        const circle = givenACollisionCircle({ from: { x: 150, y: 80 }, at: { x: 150, y: 110 }, radius: 10 });

        expect(rectContact(circle, RECT)).toEqual({ side: 'top', position: { x: 150, y: 90 } });
    });

    it('is none for a circle that never comes near the rectangle', () => {
        const circle = givenACollisionCircle({ from: { x: 150, y: 20 }, at: { x: 150, y: 30 }, radius: 10 });

        expect(rectContact(circle, RECT)).toBeUndefined();
    });
});
