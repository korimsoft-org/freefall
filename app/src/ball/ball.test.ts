import { Ball, HARD_BOUNCE_SPEED } from './ball';
import type { BoardVisitor } from '../renderer/board-visitor';
import type { Collider, Pickup } from '../collision/collision-visitor';
import { BoardEdges } from '../board/board-edges';
import { SpikeTrap } from '../spikes/spike-trap';
import { givenABall, givenAPlatform, BasicPlatform } from '../test/fixtures/fixtures';
import { givenAGlassPlatform, givenAStickyPlatform } from '../test/fixtures/platforms';
import type { StickyPlatform } from '../platform/sticky-platform/sticky-platform';
import type { GlassMaterial, GlassPlatform } from '../platform/glass-platform/glass-platform';
import type { Platform } from '../platform/platform';
import type { Point } from '../geometry/geometry';

const BOARD_300_BY_500 = { width: 300, height: 500 };

function onTheBoard(...platforms: Platform[]): Collider[] {
    return [new BoardEdges(BOARD_300_BY_500), ...platforms, new SpikeTrap(BOARD_300_BY_500)];
}

function moveTimes(ball: Ball, times: number, ...platforms: Platform[]): void {
    for (let move = 0; move < times; move++) {
        ball.move(onTheBoard(...platforms));
    }
}

describe('Ball', () => {
    it('starts where it is put', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 30 }, radius: 10 });

        expect(ball).toMatchObject({ position: { x: 150, y: 30 }, radius: 10 });
    });

    it('starts at rest: its first move only drops it by gravity, 0.1 px', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 30 }, radius: 10, gravity: 0.1 });

        ball.move(onTheBoard());

        expect(ball.position.x).toBe(150);
        expect(ball.position.y).toBeCloseTo(30.1);
    });

    it('falls and steers by its own gravity and sideways acceleration: 0.3 px and 2 px in its first move for 0.3 and 2', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 30 }, radius: 10, gravity: 0.3, sideways: { topSpeed: 5, acceleration: 2, airFriction: 1, minimalUserControlShare: 0.15 } });

        ball.goLeft();
        ball.move(onTheBoard());

        expect(ball.position.x).toBe(148);
        expect(ball.position.y).toBeCloseTo(30.3);
    });

    it('goes back to where it started, at rest, when asked', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 30 }, radius: 10, gravity: 0.1 });
        ball.goRight();
        moveTimes(ball, 5);

        ball.toInitialPosition();
        expect(ball).toMatchObject({ position: { x: 150, y: 30 } });

        ball.move(onTheBoard());
        expect(ball.position.x).toBe(150);
        expect(ball.position.y).toBeCloseTo(30.1);
    });

    it('speeds up by 1.3 px a move while steered, to 6.5 px a move, then slides to a stop by 1.3 px a move when let go', () => {
        const ball: Ball = givenABall({ position: { x: 100, y: 100 }, radius: 10, sideways: { topSpeed: 6.5, acceleration: 1.3, airFriction: 1.3, minimalUserControlShare: 0.15 } });

        ball.goRight();
        moveTimes(ball, 6);
        expect(ball.position.x).toBeCloseTo(100 + 1.3 + 2.6 + 3.9 + 5.2 + 6.5 + 6.5);

        ball.stopHorizontal();
        moveTimes(ball, 5);
        expect(ball.position.x).toBeCloseTo(126 + 5.2 + 3.9 + 2.6 + 1.3);
    });

    it('turns when steered the other way, braking by 1.3 + 1.3 px a move', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 100 }, radius: 10, sideways: { topSpeed: 6.5, acceleration: 1.3, airFriction: 1.3, minimalUserControlShare: 0.15 } });
        ball.velocity.x = 6.5;

        ball.goLeft();
        moveTimes(ball, 3);

        expect(ball.velocity.x).toBeCloseTo(-1.3);
        expect(ball.position.x).toBeCloseTo(150 + 3.9 + 1.3 - 1.3);
    });

    it('brakes by the friction of the platform it rests on as well as the air friction: 1.3 + 0.5 px a move on a sticky platform of friction 0.5', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0, friction: 0.5 });
        const ball: Ball = givenABall({ position: { x: 150, y: 89.5 }, radius: 10, sideways: { topSpeed: 6.5, acceleration: 1.3, airFriction: 1.3, minimalUserControlShare: 0.15 } });
        ball.velocity.y = 1;
        ball.move(onTheBoard(platform));
        ball.velocity.x = 5;

        ball.move(onTheBoard(platform));

        expect(ball.velocity.x).toBeCloseTo(3.2);
    });

    it('brakes only by the air friction, 1.3 px a move, on a basic platform, whose friction is 0', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball: Ball = givenABall({ position: { x: 150, y: 89.5 }, radius: 10, sideways: { topSpeed: 6.5, acceleration: 1.3, airFriction: 1.3, minimalUserControlShare: 0.15 } });
        ball.velocity.y = 1;
        ball.move(onTheBoard(platform));
        ball.velocity.x = 5;

        ball.move(onTheBoard(platform));

        expect(ball.velocity.x).toBeCloseTo(3.7);
    });

    it('keeps the friction of the platform it bounced off for 3 moves, then brakes by the air friction alone: 0.7 px a move on a slippery platform of friction −0.6, then 1.3', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0, friction: -0.6 });
        const ball: Ball = givenABall({ position: { x: 150, y: 89.5 }, radius: 10, sideways: { topSpeed: 6.5, acceleration: 1.3, airFriction: 1.3, minimalUserControlShare: 0.15 } });
        ball.velocity.y = 1;
        ball.move(onTheBoard(platform));
        ball.velocity.x = 6.5;

        moveTimes(ball, 4);

        expect(ball.velocity.x).toBeCloseTo(6.5 - 3 * .7 - 1.3);
    });

    it('falls 0.1 px further on each move than on the move before', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 100 }, radius: 10, gravity: 0.1 });

        ball.move(onTheBoard());
        expect(ball.position.y).toBeCloseTo(100.1);
        ball.move(onTheBoard());
        expect(ball.position.y).toBeCloseTo(100.3);
        ball.move(onTheBoard());
        expect(ball.position.y).toBeCloseTo(100.6);
    });

    it('hits a trap when its top edge reaches the tips of the top spikes, 8 px below the top: at 17.1 − 10 = 7.1 px after one move of 0.1 px of gravity', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 17 }, radius: 10, gravity: 0.1 });
        ball.hitsTrap = jest.fn();

        ball.move(onTheBoard());

        expect(ball.hitsTrap).toHaveBeenCalledTimes(1);
        expect(ball.position.y).toBeCloseTo(17.1);
    });

    it('hits no trap while its top edge is still below the top spikes: at 18.1 − 10 = 8.1 px after one move of 0.1 px of gravity', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 18 }, radius: 10, gravity: 0.1 });
        ball.hitsTrap = jest.fn();

        ball.move(onTheBoard());

        expect(ball.hitsTrap).not.toHaveBeenCalled();
    });

    it('stops with its bottom edge on the tips of the bottom spikes, 8 px above the bottom, and hits a trap there, when one move of 0.1 px of gravity takes its bottom edge to 482.1 + 10, past 500 − 8', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 482 }, radius: 10, gravity: 0.1 });
        ball.hitsTrap = jest.fn();

        ball.move(onTheBoard());

        expect(ball.position.y).toBe(500 - 8 - 10);
        expect(ball.hitsTrap).toHaveBeenCalledTimes(1);
    });

    it('hits no trap in the middle of the board', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 250 }, radius: 10 });
        ball.hitsTrap = jest.fn();

        ball.move(onTheBoard());

        expect(ball.hitsTrap).not.toHaveBeenCalled();
    });

    it('cannot leave the board through its sides', () => {
        const leftBall: Ball = givenABall({ position: { x: 12, y: 100 }, radius: 10 });
        leftBall.velocity.x = -5;
        leftBall.goLeft();
        leftBall.move(onTheBoard());

        const rightBall: Ball = givenABall({ position: { x: 288, y: 100 }, radius: 10 });
        rightBall.velocity.x = 5;
        rightBall.goRight();
        rightBall.move(onTheBoard());

        expect(leftBall.position.x).toBe(10);
        expect(rightBall.position.x).toBe(300 - 10);
    });

    it('loses its sideways speed against a board edge, so it leaves it as soon as it is steered away', () => {
        const ball: Ball = givenABall({ position: { x: 12, y: 100 }, radius: 10, sideways: { topSpeed: 6.5, acceleration: 1.3, airFriction: 1.3, minimalUserControlShare: 0.15 } });
        ball.velocity.x = -6.5;
        ball.goLeft();
        ball.move(onTheBoard());

        ball.goRight();
        ball.move(onTheBoard());

        expect(ball.position.x).toBeCloseTo(10 + 1.3);
    });

    it('loses its sideways speed against the side of a platform', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball: Ball = givenABall({ position: { x: 85, y: 105 }, radius: 10 });
        ball.velocity.x = 6.5;
        ball.goRight();

        ball.move(onTheBoard(platform));

        expect(ball.position.x).toBe(100 - 10);
        expect(ball.velocity.x).toBe(0);
    });

    it('falls 0.1 × n(n + 1) / 2 px in n moves from rest at a gravity of 0.1, so 9.1 px in 13 moves, above a platform rising 3 px a move, lands on it in the 14th at 1.4 px a move and bounces up with the platform speed and a quarter of its own: 3 + 1.4 × 0.25 px, less 0.1 of gravity', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: -3, bounce: 0.25 });
        const ball: Ball = givenABall({ position: { x: 150, y: 80 }, radius: 10, gravity: 0.1 });

        moveTimes(ball, 13, platform);
        expect(ball.position.y).toBeCloseTo(89.1);
        ball.move(onTheBoard(platform));
        expect(ball.position.y).toBe(90);

        ball.move(onTheBoard());
        expect(ball.position.y).toBeCloseTo(90 - (3 + 1.4 * 0.25 - 0.1));
    });

    it('bounces off the left corner of a platform when its centre is past the edge, and falls past it', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0, cornerKick: 0.5 });
        const ball: Ball = givenABall({ position: { x: 98, y: 91 }, radius: 10 });

        ball.move(onTheBoard(platform));
        const afterHit: Point = { x: ball.position.x, y: ball.position.y };
        expect(Math.hypot(afterHit.x - 100, afterHit.y - 100)).toBeCloseTo(10);
        expect(afterHit.x).toBeLessThan(98);

        ball.move(onTheBoard(platform));
        expect(ball.position.x).toBeCloseTo(afterHit.x - .5);

        moveTimes(ball, 30, platform);
        expect(ball.position.x).toBeLessThan(90);
        expect(ball.position.y).toBeGreaterThan(100);
    });

    it('bounces off the right corner of a platform to the right', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0, cornerKick: 0.5 });
        const ball: Ball = givenABall({ position: { x: 202, y: 91 }, radius: 10 });

        ball.move(onTheBoard(platform));
        const afterHit: number = ball.position.x;
        ball.move(onTheBoard(platform));
        expect(ball.position.x).toBeCloseTo(afterHit + .5);

        moveTimes(ball, 30, platform);
        expect(ball.position.x).toBeGreaterThan(210);
        expect(ball.position.y).toBeGreaterThan(100);
    });

    it('keeps the kick from a corner after the player lets go of the keys, and it fades', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0, cornerKick: 0.5 });
        const ball: Ball = givenABall({ position: { x: 98, y: 91 }, radius: 10 });
        ball.move(onTheBoard(platform));
        ball.stopHorizontal();

        const before: number = ball.position.x;
        ball.move(onTheBoard());
        const firstStep: number = before - ball.position.x;
        const afterFirst: number = ball.position.x;
        ball.move(onTheBoard());
        const secondStep: number = afterFirst - ball.position.x;

        expect(firstStep).toBeCloseTo(.5);
        expect(secondStep).toBeCloseTo(.45);
    });

    it('climbs back onto the platform from a corner when steered toward it, already going 3.7 px a move, so 5 px in this move', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball: Ball = givenABall({ position: { x: 98, y: 91 }, radius: 10, sideways: { topSpeed: 6.5, acceleration: 1.3, airFriction: 1.3, minimalUserControlShare: 0.15 } });
        ball.velocity.x = 3.7;
        ball.goRight();

        ball.move(onTheBoard(platform));

        expect(ball.position.x).toBeCloseTo(103);
        expect(ball.position.y).toBe(90);
    });

    it('is stopped by the left side of a platform while going right', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball: Ball = givenABall({ position: { x: 90, y: 105 }, radius: 10 });
        ball.goRight();

        ball.move(onTheBoard(platform));

        expect(ball.position.x).toBe(100 - 10);
    });

    it('lands hard once, telling the platform, when it falls from 100 px above onto a platform rising 3 px a move, not again on the small rebounds while it rests there', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 400 }, speed: -3 });
        const ball: Ball = givenABall({ position: { x: 150, y: 300 }, radius: 10 });
        platform.landed = jest.fn();

        for (let move = 0; move < 60; move++) {
            platform.move();
            ball.move(onTheBoard(platform));
        }

        expect(platform.landed).toHaveBeenCalledTimes(1);
    });

    it(`tells the platform it landed hard when it lands at 2.05 px a move (1.95 plus a move of gravity), ${HARD_BOUNCE_SPEED} or faster, measured against the platform`, () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball: Ball = givenABall({ position: { x: 150, y: 89 }, radius: 10, gravity: 0.1 });
        ball.velocity.y = 1.95;
        platform.landed = jest.fn();

        ball.move(onTheBoard(platform));

        expect(platform.landed).toHaveBeenCalledTimes(1);
    });

    it(`does not tell the platform it landed hard when it lands at 1.9 px a move (1.8 plus a move of gravity), under ${HARD_BOUNCE_SPEED}`, () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball: Ball = givenABall({ position: { x: 150, y: 89 }, radius: 10, gravity: 0.1 });
        ball.velocity.y = 1.8;
        platform.landed = jest.fn();

        ball.move(onTheBoard(platform));

        expect(ball.position.y).toBe(90);
        expect(platform.landed).not.toHaveBeenCalled();
    });

    it('does not tell the platform it landed hard when it hits the side of a platform, however fast it falls', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball: Ball = givenABall({ position: { x: 90, y: 102 }, radius: 10 });
        ball.velocity.y = 3;
        ball.goRight();
        platform.landed = jest.fn();

        ball.move(onTheBoard(platform));

        expect(ball.position.x).toBe(100 - 10);
        expect(platform.landed).not.toHaveBeenCalled();
    });

    it('is stopped by the right side of a platform while going left', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball: Ball = givenABall({ position: { x: 210, y: 105 }, radius: 10 });
        ball.goLeft();

        ball.move(onTheBoard(platform));

        // right edge of the 100 px wide platform, plus the radius
        expect(ball.position.x).toBe(200 + 10);
    });

    it('lands on a platform it would pass in one move, falling 10 px a move (9.9 plus 0.1 of gravity) against a platform rising 3 px a move, which would take its centre 1 px below the platform top, and bounces back by a quarter', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 103 }, speed: -3, bounce: 0.25 });
        const ball: Ball = givenABall({ position: { x: 150, y: 91 }, radius: 10, gravity: 0.1 });
        ball.velocity.y = 9.9;

        platform.move();
        ball.move(onTheBoard(platform));

        expect(ball.position.y).toBe(90);
        expect(ball.velocity.y).toBeCloseTo(-3 - 10 * 0.25);
    });

    it('bounces off a corner it would pass in one move, falling 13 px a move (12.9 plus 0.1 of gravity), back by a quarter', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0, bounce: 0.25 });
        const ball: Ball = givenABall({ position: { x: 95, y: 88 }, radius: 10, gravity: 0.1 });
        ball.velocity.y = 12.9;

        ball.move(onTheBoard(platform));

        expect(Math.hypot(ball.position.x - 100, ball.position.y - 100)).toBeCloseTo(10);
        expect(ball.position.y).toBeLessThan(100);
        expect(ball.velocity.y).toBeCloseTo(-13 * 0.25);
    });

    it('bounces back by the bounce of the platform it lands on: 0.5 of 10 px a move, against a platform at rest', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0, bounce: 0.5 });
        const ball: Ball = givenABall({ position: { x: 150, y: 85 }, radius: 10, gravity: 0.1 });
        ball.velocity.y = 9.9;

        ball.move(onTheBoard(platform));

        expect(ball.position.y).toBe(90);
        expect(ball.velocity.y).toBeCloseTo(-5);
    });

    it('does not bounce off a sticky platform of bounce 0: it lands at 10 px a move and goes on at the platform\'s speed, rising 3 px a move', () => {
        const platform: StickyPlatform = givenAStickyPlatform({ position: { x: 100, y: 103 }, speed: -3, bounce: 0 });
        const ball: Ball = givenABall({ position: { x: 150, y: 85 }, radius: 10, gravity: 0.1 });
        ball.velocity.y = 9.9;

        platform.move();
        ball.move(onTheBoard(platform));

        expect(ball.position.y).toBe(90);
        expect(ball.velocity.y).toBeCloseTo(-3);
    });

    it('rolls off the edge of a sticky platform it rides while steered towards it, at the platform\'s top speed of 2.6 px a move, without stopping there', () => {
        const platform: StickyPlatform = givenAStickyPlatform({ position: { x: 100, y: 300 }, speed: -3, topSpeedShare: 0.4 });
        const ball: Ball = givenABall({ position: { x: 185, y: 289.9 }, radius: 10, sideways: { topSpeed: 6.5, acceleration: 1.3, airFriction: 1.3, minimalUserControlShare: 0.15 } });
        ball.velocity.x = 2.6;
        ball.goRight();
        const steps: number[] = [];

        for (let move = 0; move < 12; move++) {
            const before: number = ball.position.x;
            platform.move();
            ball.move(onTheBoard(platform));
            steps.push(ball.position.x - before);
        }

        expect(ball.position.x).toBeGreaterThan(200 + ball.radius);
        expect(steps.every(step => step > 2)).toBe(true);
    });

    it('is braked on a sticky platform with a top speed share of 0.4 down to 2.6 px a move, by 1.3 + 0.6 a move, though steered on the same way at 6.5', () => {
        const platform: StickyPlatform = givenAStickyPlatform({ position: { x: 0, y: 300 }, speed: 0, friction: 0.6, topSpeedShare: 0.4 });
        platform.width = 300;
        const ball: Ball = givenABall({ position: { x: 20, y: 289.9 }, radius: 10, sideways: { topSpeed: 6.5, acceleration: 1.3, airFriction: 1.3, minimalUserControlShare: 0.15 } });
        ball.velocity.x = 6.5;
        ball.goRight();
        const speeds: number[] = [];

        for (let move = 0; move < 5; move++) {
            ball.move(onTheBoard(platform));
            speeds.push(ball.velocity.x);
        }

        expect(speeds).toEqual([6.5, 4.6, 2.7, 2.6, 2.6].map(speed => expect.closeTo(speed)));
    });

    it('gets only the sticky platform\'s corner kick of 0.1 px a move from its corner', () => {
        const platform: StickyPlatform = givenAStickyPlatform({ position: { x: 100, y: 100 }, speed: 0, cornerKick: 0.1 });
        const ball: Ball = givenABall({ position: { x: 202, y: 91 }, radius: 10 });

        ball.move(onTheBoard(platform));

        expect(ball.kickX).toBeCloseTo(0.1);
    });

    it('rides a sticky platform rising 3 px a move, its bottom on the platform\'s top after every move', () => {
        const platform: StickyPlatform = givenAStickyPlatform({ position: { x: 100, y: 400 }, speed: -3, bounce: 0 });
        const ball: Ball = givenABall({ position: { x: 150, y: 389.9 }, radius: 10 });
        const gaps: number[] = [];

        for (let move = 0; move < 20; move++) {
            platform.move();
            ball.move(onTheBoard(platform));
            gaps.push(Math.round(platform.position.y - (ball.position.y + ball.radius)));
        }

        expect(gaps).toEqual(Array(20).fill(0));
    });

    it('lands on a platform rising from the bottom, whenever that platform sets off while it falls', () => {
        const fellThrough: number[] = [];
        for (let setOff = 0; setOff <= 60; setOff++) {
            const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 500 }, speed: -3 });
            const ball: Ball = givenABall({ position: { x: 150, y: 30 }, radius: 10 });
            for (let move = 0; move < 200 && ball.velocity.y >= 0 && ball.position.y <= platform.position.y; move++) {
                if (move >= setOff) {
                    platform.move();
                }
                ball.move(onTheBoard(platform));
            }
            if (ball.position.y > platform.position.y) {
                fellThrough.push(setOff);
            }
        }

        expect(fellThrough).toEqual([]);
    });

    describe('on glass that breaks at 5 px a move, slowing the ball by 0.2', () => {
        function givenGlassAt100(material: Partial<GlassMaterial> = {}): GlassPlatform {
            const glass: GlassPlatform = givenAGlassPlatform({ position: { x: 100, y: 100 }, speed: 0, breakSpeed: 5, breakSlowdown: 0.2, ...material });
            glass.broken = jest.fn();
            return glass;
        }

        it('shatters the glass when it lands at 5 px a move (4.9 plus a move of gravity), and goes on through it, 20 % slower: 4 px a move', () => {
            const glass: GlassPlatform = givenGlassAt100();
            const ball: Ball = givenABall({ position: { x: 150, y: 88 }, radius: 10, gravity: 0.1 });
            ball.velocity.y = 4.9;
            glass.landed = jest.fn();

            ball.move(onTheBoard(glass));

            expect(glass.broken).toHaveBeenCalledWith(glass);
            expect(ball.position.y).toBeCloseTo(93);
            expect(ball.velocity.y).toBeCloseTo(4);
            expect(glass.landed).not.toHaveBeenCalled();
        });

        it('measures the landing against the glass: 3.9 px a move onto glass rising 1.1 px a move is 5 px a move with 0.1 of gravity, enough to shatter it', () => {
            const glass: GlassPlatform = givenAGlassPlatform({ position: { x: 100, y: 101.1 }, speed: -1.1, breakSpeed: 5 });
            glass.broken = jest.fn();
            const ball: Ball = givenABall({ position: { x: 150, y: 88 }, radius: 10, gravity: 0.1 });
            ball.velocity.y = 3.9;

            glass.move();
            ball.move(onTheBoard(glass));

            expect(glass.broken).toHaveBeenCalled();
        });

        it('lands and bounces on the glass when it lands slower, at 4.9 px a move (4.8 plus 0.1 of gravity), back by its bounce of 0.25, and starts it cracking', () => {
            const glass: GlassPlatform = givenGlassAt100({ bounce: 0.25 });
            const ball: Ball = givenABall({ position: { x: 150, y: 88 }, radius: 10, gravity: 0.1 });
            ball.velocity.y = 4.8;
            glass.landed = jest.fn();

            ball.move(onTheBoard(glass));

            expect(glass.broken).not.toHaveBeenCalled();
            expect(glass.crackStage).toBe(1);
            expect(ball.position.y).toBe(90);
            expect(ball.velocity.y).toBeCloseTo(-4.9 * 0.25);
            expect(glass.landed).toHaveBeenCalledTimes(1);
        });

        it('takes the friction of the glass it lands on, like a solid: 1.3 + 0.5 px a move of braking for a friction of 0.5', () => {
            const glass: GlassPlatform = givenAGlassPlatform({ position: { x: 100, y: 100 }, speed: 0, friction: 0.5 });
            const ball: Ball = givenABall({ position: { x: 150, y: 89.9 }, radius: 10, sideways: { topSpeed: 6.5, acceleration: 1.3, airFriction: 1.3, minimalUserControlShare: 0.15 } });
            ball.velocity.x = 6.5;

            moveTimes(ball, 1, glass);
            moveTimes(ball, 1, glass);

            expect(ball.velocity.x).toBeCloseTo(6.5 - 1.3 - (1.3 + 0.5));
        });

        it('is stopped by the side of the glass, however fast it falls, and neither breaks nor cracks it', () => {
            const glass: GlassPlatform = givenGlassAt100();
            const ball: Ball = givenABall({ position: { x: 90, y: 102 }, radius: 10 });
            ball.velocity.y = 8;
            ball.goRight();

            ball.move(onTheBoard(glass));

            expect(ball.position.x).toBe(100 - 10);
            expect(glass.broken).not.toHaveBeenCalled();
            expect(glass.crackStage).toBe(0);
        });
    });

    it('picks up a pickup it touches and goes on through it, its position and speed unchanged', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 100 }, radius: 10 });
        ball.velocity.y = 2;
        const pickup: Pickup = { pickUp: jest.fn() };

        ball.onPickup(pickup);

        expect(pickup.pickUp).toHaveBeenCalledTimes(1);
        expect(ball).toMatchObject({ position: { x: 150, y: 100 }, velocity: { y: 2 } });
    });

    it('accepts a visitor as a ball', () => {
        const ball: Ball = givenABall({ position: { x: 150, y: 30 }, radius: 10 });
        const visited: unknown[] = [];
        const visitor: BoardVisitor = {
            visitBall: visitedBall => visited.push(['ball', visitedBall]),
            visitPlatform: visitedPlatform => visited.push(['platform', visitedPlatform]),
            visitGlassPlatform: visitedPlatform => visited.push(['glass platform', visitedPlatform]),
            visitStickyPlatform: visitedPlatform => visited.push(['sticky platform', visitedPlatform]),
            visitGlassShards: visitedShards => visited.push(['glass shards', visitedShards]),
            visitLife: visitedLife => visited.push(['life', visitedLife]),
            visitFloatingText: visitedText => visited.push(['floating text', visitedText]),
        };

        ball.accept(visitor);

        expect(visited).toEqual([['ball', ball]]);
    });
});
