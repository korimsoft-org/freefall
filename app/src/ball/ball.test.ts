import { Ball } from './ball';
import { Renderer } from '../renderer/renderer';
import { Starfield } from '../starfield/starfield';
import { givenABall, givenABoardCanvas, givenAPlatform, givenSprites, Platform, pixelsOf, pixelsUnder } from '../test/fixtures/fixtures';

const BOARD_300_BY_500 = { width: 300, height: 500 };

function moveTimes(ball: Ball, times: number, platforms: Platform[]): void {
    for (let move = 0; move < times; move++) {
        ball.move(platforms);
    }
}

describe('Ball', () => {
    it('starts where it is put', () => {
        const ball = givenABall({ position: { x: 150, y: 30 }, radius: 10, board: BOARD_300_BY_500 });

        expect(ball).toMatchObject({ position: { x: 150, y: 30 }, radius: 10 });
    });

    it('starts at rest: its first move only drops it by gravity, 0.1 px', () => {
        const ball = givenABall({ position: { x: 150, y: 30 }, radius: 10, board: BOARD_300_BY_500 });

        ball.move([]);

        expect(ball.position.x).toBe(150);
        expect(ball.position.y).toBeCloseTo(30.1);
    });

    it('goes back to where it started, at rest, when asked', () => {
        const ball = givenABall({ position: { x: 150, y: 30 }, radius: 10, board: BOARD_300_BY_500 });
        ball.goRight();
        moveTimes(ball, 5, []);

        ball.toInitialPosition();
        expect(ball).toMatchObject({ position: { x: 150, y: 30 } });

        ball.move([]);
        expect(ball.position.x).toBe(150);
        expect(ball.position.y).toBeCloseTo(30.1);
    });

    it('moves 5 px sideways per move while going left or right, and stops when told', () => {
        const ball = givenABall({ position: { x: 150, y: 100 }, radius: 10, board: BOARD_300_BY_500 });

        ball.goRight();
        ball.move([]);
        expect(ball.position.x).toBe(155);

        ball.goLeft();
        moveTimes(ball, 2, []);
        expect(ball.position.x).toBe(145);

        ball.stopHorizontal();
        ball.move([]);
        expect(ball.position.x).toBe(145);
    });

    it('falls 0.1 px further on each move than on the move before', () => {
        const ball = givenABall({ position: { x: 150, y: 100 }, radius: 10, board: BOARD_300_BY_500 });

        ball.move([]);
        expect(ball.position.y).toBeCloseTo(100.1);
        ball.move([]);
        expect(ball.position.y).toBeCloseTo(100.3);
        ball.move([]);
        expect(ball.position.y).toBeCloseTo(100.6);
    });

    it('hits a trap when its top edge reaches the tips of the top spikes, 8 px below the top', () => {
        // top edge at 17.1 − 10 = 7.1 after one move
        const ball = givenABall({ position: { x: 150, y: 17 }, radius: 10, board: BOARD_300_BY_500 });
        ball.hitsTrap = jest.fn();

        ball.move([]);

        expect(ball.hitsTrap).toHaveBeenCalledTimes(1);
        expect(ball.position.y).toBeCloseTo(17.1);
    });

    it('hits no trap while its top edge is still below the top spikes', () => {
        // top edge at 18.1 − 10 = 8.1 after one move
        const ball = givenABall({ position: { x: 150, y: 18 }, radius: 10, board: BOARD_300_BY_500 });
        ball.hitsTrap = jest.fn();

        ball.move([]);

        expect(ball.hitsTrap).not.toHaveBeenCalled();
    });

    it('stops with its bottom edge on the tips of the bottom spikes, 8 px above the bottom, and hits a trap there', () => {
        // bottom edge at 482.1 + 10 after one move, past 500 − 8
        const ball = givenABall({ position: { x: 150, y: 482 }, radius: 10, board: BOARD_300_BY_500 });
        ball.hitsTrap = jest.fn();

        ball.move([]);

        expect(ball.position.y).toBe(500 - 8 - 10);
        expect(ball.hitsTrap).toHaveBeenCalledTimes(1);
    });

    it('hits no trap in the middle of the board', () => {
        const ball = givenABall({ position: { x: 150, y: 250 }, radius: 10, board: BOARD_300_BY_500 });
        ball.hitsTrap = jest.fn();

        ball.move([]);

        expect(ball.hitsTrap).not.toHaveBeenCalled();
    });

    it('cannot leave the board through its sides', () => {
        const leftBall = givenABall({ position: { x: 12, y: 100 }, radius: 10, board: BOARD_300_BY_500 });
        leftBall.goLeft();
        leftBall.move([]);

        const rightBall = givenABall({ position: { x: 288, y: 100 }, radius: 10, board: BOARD_300_BY_500 });
        rightBall.goRight();
        rightBall.move([]);

        expect(leftBall.position.x).toBe(10);
        expect(rightBall.position.x).toBe(300 - 10);
    });

    it('lands on a platform and bounces up with the platform speed and a quarter of its own', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: -3 });
        const ball = givenABall({ position: { x: 150, y: 80 }, radius: 10, board: BOARD_300_BY_500 });

        // From rest it falls 0.1·n(n+1)/2 px in n moves: 9.1 px after 13 moves
        // (bottom edge at 99.1, above the platform), 10.5 px after 14 (on it).
        moveTimes(ball, 13, [platform]);
        expect(ball.position.y).toBeCloseTo(89.1);
        ball.move([platform]);
        expect(ball.position.y).toBe(90);

        // It was falling 1.4 px a move; it now rises 3 + 1.4 / 4 = 3.35 px,
        // less 0.1 of gravity.
        ball.move([]);
        expect(ball.position.y).toBeCloseTo(90 - 3.25);
    });

    it('bounces off the left corner of a platform when its centre is past the edge, and falls past it', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball = givenABall({ position: { x: 98, y: 91 }, radius: 10, board: BOARD_300_BY_500 });

        ball.move([platform]);
        const afterHit = { x: ball.position.x, y: ball.position.y };
        expect(Math.hypot(afterHit.x - 100, afterHit.y - 100)).toBeCloseTo(10);
        expect(afterHit.x).toBeLessThan(98);

        ball.move([platform]);
        expect(ball.position.x).toBeCloseTo(afterHit.x - .5);

        moveTimes(ball, 30, [platform]);
        expect(ball.position.x).toBeLessThan(90);
        expect(ball.position.y).toBeGreaterThan(100);
    });

    it('bounces off the right corner of a platform to the right', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball = givenABall({ position: { x: 202, y: 91 }, radius: 10, board: BOARD_300_BY_500 });

        ball.move([platform]);
        const afterHit = ball.position.x;
        ball.move([platform]);
        expect(ball.position.x).toBeCloseTo(afterHit + .5);

        moveTimes(ball, 30, [platform]);
        expect(ball.position.x).toBeGreaterThan(210);
        expect(ball.position.y).toBeGreaterThan(100);
    });

    it('keeps the kick from a corner after the player lets go of the keys, and it fades', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball = givenABall({ position: { x: 98, y: 91 }, radius: 10, board: BOARD_300_BY_500 });
        ball.move([platform]);
        ball.stopHorizontal();

        const before = ball.position.x;
        ball.move([]);
        const firstStep = before - ball.position.x;
        const afterFirst = ball.position.x;
        ball.move([]);
        const secondStep = afterFirst - ball.position.x;

        expect(firstStep).toBeCloseTo(.5);
        expect(secondStep).toBeCloseTo(.45);
    });

    it('climbs back onto the platform from a corner when steered toward it', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball = givenABall({ position: { x: 98, y: 91 }, radius: 10, board: BOARD_300_BY_500 });
        ball.goRight();

        ball.move([platform]);

        expect(ball).toMatchObject({ position: { x: 103, y: 90 } });
    });

    it('is stopped by the left side of a platform while going right', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball = givenABall({ position: { x: 90, y: 105 }, radius: 10, board: BOARD_300_BY_500 });
        ball.goRight();

        ball.move([platform]);

        expect(ball.position.x).toBe(100 - 10);
    });

    it('is stopped by the right side of a platform while going left', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball = givenABall({ position: { x: 210, y: 105 }, radius: 10, board: BOARD_300_BY_500 });
        ball.goLeft();

        ball.move([platform]);

        // right edge of the 100 px wide platform, plus the radius
        expect(ball.position.x).toBe(200 + 10);
    });

    it('lands on a platform it would pass in one move, falling 13 px a move against the rising platform', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 103 }, speed: -3 });
        const ball = givenABall({ position: { x: 150, y: 91 }, radius: 10, board: BOARD_300_BY_500 });
        ball.speedY = 9.9;

        platform.move();
        ball.move([platform]);

        // 10 px of fall plus 3 px of rise: its centre would end 1 px below the platform top.
        expect(ball.position.y).toBe(90);
        expect(ball.speedY).toBeCloseTo(-3 - 10 / 4);
    });

    it('bounces off a corner it would pass in one move', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
        const ball = givenABall({ position: { x: 95, y: 88 }, radius: 10, board: BOARD_300_BY_500 });
        ball.speedY = 12.9;

        ball.move([platform]);

        expect(Math.hypot(ball.position.x - 100, ball.position.y - 100)).toBeCloseTo(10);
        expect(ball.position.y).toBeLessThan(100);
        expect(ball.speedY).toBeCloseTo(-13 / 4);
    });

    it('lands on a platform rising from the bottom, whenever that platform sets off while it falls', () => {
        const fellThrough: number[] = [];
        for (let setOff = 0; setOff <= 60; setOff++) {
            const platform = givenAPlatform({ position: { x: 100, y: 500 }, speed: -3 });
            const ball = givenABall({ position: { x: 150, y: 30 }, radius: 10, board: BOARD_300_BY_500 });
            for (let move = 0; move < 200 && ball.speedY >= 0 && ball.position.y <= platform.position.y; move++) {
                if (move >= setOff) {
                    platform.move();
                }
                ball.move([platform]);
            }
            if (ball.position.y > platform.position.y) {
                fellThrough.push(setOff);
            }
        }

        expect(fellThrough).toEqual([]);
    });

    it('draws itself with the renderer', () => {
        const sprites = givenSprites();
        const board = givenABoardCanvas();
        const ball = givenABall({ position: { x: 150, y: 30 }, radius: 10, board: BOARD_300_BY_500 });
        const starfield = new Starfield(500);
        const renderer = new Renderer(board, starfield, sprites);

        ball.render(renderer);

        // the sprite's top left corner, one radius up and left of the centre (140, 20), is art pixel (70, 10)
        expect(pixelsUnder(board, sprites.ball, { x: 70, y: 10 })).toEqual(pixelsOf(sprites.ball));
    });
});
