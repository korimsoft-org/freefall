import { circleContact } from './circle-contact';
import type { CollisionCircle } from './collision-zones';
import { givenACollisionCircle } from '../test/fixtures/collision';

const TARGET: CollisionCircle = givenACollisionCircle({ at: { x: 150, y: 200 }, radius: 6 });

describe('circleContact, for a ball of radius 10 and a circle of radius 6 at (150, 200)', () => {
    it('is on the circle\'s top where the ball first came within both radii of its centre', () => {
        const ball: CollisionCircle = givenACollisionCircle({ from: { x: 150, y: 150 }, at: { x: 150, y: 230 }, radius: 10 });

        expect(circleContact(ball, TARGET)).toEqual({ side: 'top', position: { x: 150, y: 184 } });
    });

    it('is none for a ball passing farther away than both radii', () => {
        const ball: CollisionCircle = givenACollisionCircle({ from: { x: 170, y: 150 }, at: { x: 170, y: 250 }, radius: 10 });

        expect(circleContact(ball, TARGET)).toBeUndefined();
    });

    it.each([
        ['left', { x: 100, y: 200 }, { x: 180, y: 200 }, { x: 134, y: 200 }],
        ['right', { x: 200, y: 200 }, { x: 120, y: 200 }, { x: 166, y: 200 }],
        ['bottom', { x: 150, y: 250 }, { x: 150, y: 170 }, { x: 150, y: 216 }],
    ])('is on the circle\'s %s for a ball coming from there', (side, from, to, position) => {
        const ball: CollisionCircle = givenACollisionCircle({ from, at: to, radius: 10 });

        expect(circleContact(ball, TARGET)).toEqual({ side, position });
    });

    it('pushes a ball that ends overlapping the circle out to its surface, also when it did not move', () => {
        const ball: CollisionCircle = givenACollisionCircle({ at: { x: 162, y: 200 }, radius: 10 });

        expect(circleContact(ball, TARGET)).toEqual({ side: 'right', position: { x: 166, y: 200 } });
    });

    it('is none for a ball that touches the circle exactly and moves away', () => {
        const ball: CollisionCircle = givenACollisionCircle({ from: { x: 150, y: 184 }, at: { x: 150, y: 180 }, radius: 10 });

        expect(circleContact(ball, TARGET)).toBeUndefined();
    });

    it('follows a circle that moved too, measuring the ball from where the circle was and is', () => {
        const ball: CollisionCircle = givenACollisionCircle({ from: { x: 150, y: 150 }, at: { x: 150, y: 160 }, radius: 10 });
        const rising: CollisionCircle = givenACollisionCircle({ from: { x: 150, y: 200 }, at: { x: 150, y: 170 }, radius: 6 });

        expect(circleContact(ball, rising)).toEqual({ side: 'top', position: { x: 150, y: 154 } });
    });
});
