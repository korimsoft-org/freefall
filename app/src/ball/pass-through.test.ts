import { PassThrough } from './pass-through';
import { givenA100By10Rect, givenACollisionCircle } from '../test/fixtures/collision';
import type { CollisionCircle, CollisionRect, HasCollisionZone } from '../collision/collision-zones';
import { aPoint } from '../geometry/point';

const PLATFORM: HasCollisionZone<CollisionRect> = { getCollisionZone: () => givenA100By10Rect({ at: aPoint(100, 100) }) };
const BALL_INSIDE_THE_PLATFORM: CollisionCircle = givenACollisionCircle({ at: aPoint(150, 105), radius: 10 });
const BALL_CLEAR_OF_THE_PLATFORM: CollisionCircle = givenACollisionCircle({ at: aPoint(150, 150), radius: 10 });

function ticks(passThrough: PassThrough, count: number, ball: CollisionCircle = BALL_CLEAR_OF_THE_PLATFORM): void {
    for (let tick = 0; tick < count; tick++) {
        passThrough.tick(ball, [PLATFORM]);
    }
}

describe('PassThrough', () => {
    it('is off until it is started', () => {
        const passThrough: PassThrough = new PassThrough();

        ticks(passThrough, 1);

        expect(passThrough.active).toBe(false);
    });

    it('started for 3 ticks, stays on for 3 ticks and ends on the 4th with the ball clear of every platform', () => {
        const passThrough: PassThrough = new PassThrough();
        passThrough.start(3);

        ticks(passThrough, 3);
        expect(passThrough.active).toBe(true);

        ticks(passThrough, 1);
        expect(passThrough.active).toBe(false);
    });

    it('counts its age in ticks from the start, from 0', () => {
        const passThrough: PassThrough = new PassThrough();
        passThrough.start(3);
        expect(passThrough.age).toBe(0);

        ticks(passThrough, 2);

        expect(passThrough.age).toBe(2);
    });

    it('stays on past its 3 ticks while the ball is inside a platform, and ends once it is clear', () => {
        const passThrough: PassThrough = new PassThrough();
        passThrough.start(3);

        ticks(passThrough, 6, BALL_INSIDE_THE_PLATFORM);
        expect(passThrough.active).toBe(true);
        expect(passThrough.age).toBe(6);

        ticks(passThrough, 1);
        expect(passThrough.active).toBe(false);
    });

    it('stays off once ended, also when the ball is inside a platform again', () => {
        const passThrough: PassThrough = new PassThrough();
        passThrough.start(1);
        ticks(passThrough, 2);

        ticks(passThrough, 1, BALL_INSIDE_THE_PLATFORM);

        expect(passThrough.active).toBe(false);
    });

    it('starts again from age 0 for its new ticks', () => {
        const passThrough: PassThrough = new PassThrough();
        passThrough.start(1);
        ticks(passThrough, 2);

        passThrough.start(2);
        ticks(passThrough, 1);

        expect(passThrough.active).toBe(true);
        expect(passThrough.age).toBe(1);
    });
});
