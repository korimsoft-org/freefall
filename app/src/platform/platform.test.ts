import { LEFT, RIGHT } from './platform';
import type { BoardVisitor } from '../renderer/board-visitor';
import { givenABall, givenAPlatform } from '../test/fixtures/fixtures';

const BOARD_300_BY_500 = { width: 300, height: 500 };

describe('Platform', () => {
    it('moves by its speed', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 200 }, speed: -3 });

        platform.move();

        expect(platform.position.y).toBe(197);
    });

    it('remembers where it was before its last move', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 200 }, speed: -3 });
        expect(platform.previousPosition.y).toBe(200);

        platform.move();

        expect(platform.previousPosition.y).toBe(200);
        expect(platform.position.y).toBe(197);
    });

    it('reports itself once it is over the top of the board', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 2 }, speed: -3 });
        platform.overTop = jest.fn();

        platform.move();

        expect(platform.overTop).toHaveBeenCalledWith(platform);
    });

    it('is not over the top while it is still at 0', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 3 }, speed: -3 });
        platform.overTop = jest.fn();

        platform.move();

        expect(platform.overTop).not.toHaveBeenCalled();
    });

    describe('top, for a 100 × 10 px platform at (100, 100) and a ball of radius 10', () => {
        it.each([
            ['ball above the middle, touching it', 150, 95, true],
            ['ball bottom exactly on the platform', 150, 90, true],
            ['ball centre exactly on the platform', 150, 100, true],
            ['ball just above', 150, 89, false],
            ['ball centre below the platform top', 150, 101, false],
            ['ball centre on the left edge', 100, 95, false],
            ['ball centre on the right edge', 200, 95, false],
        ])('%s (x %d, y %d) → %s', (_case, x, y, hits) => {
            const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
            const ball = givenABall({ position: { x, y }, radius: 10, board: BOARD_300_BY_500 });

            expect(platform.ballHitsTop(ball)).toBe(hits);
        });
    });

    describe('corner, for a 100 × 10 px platform at (100, 100) and a ball of radius 10', () => {
        it.each([
            ['centre 2 px left of the left edge, outline over the corner', 98, 91, { x: 100, side: LEFT }],
            ['centre 2 px right of the right edge, outline over the corner', 202, 91, { x: 200, side: RIGHT }],
            ['centre exactly on the left edge', 100, 90, { x: 100, side: LEFT }],
            ['centre exactly on the right edge', 200, 90, { x: 200, side: RIGHT }],
            ['centre a whole radius past the edge', 90, 95, undefined],
            ['centre over the platform', 150, 95, undefined],
            ['centre below the platform top', 98, 101, undefined],
            ['outline still above the corner', 98, 90, undefined],
        ])('%s (x %d, y %d) → %o', (_case, x, y, corner) => {
            const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
            const ball = givenABall({ position: { x, y }, radius: 10, board: BOARD_300_BY_500 });

            expect(platform.ballOnCorner(ball)).toEqual(corner);
        });
    });

    describe('left side, for a 100 × 10 px platform at (100, 100) and a ball of radius 10', () => {
        it('is hit by a ball going right whose width covers the left edge', () => {
            const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
            const ball = givenABall({ position: { x: 95, y: 105 }, radius: 10, board: BOARD_300_BY_500 });
            ball.goRight();

            expect(platform.ballHitsLeft(ball)).toBe(true);
        });

        it('is not hit by a ball that is not going right', () => {
            const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
            const ball = givenABall({ position: { x: 95, y: 105 }, radius: 10, board: BOARD_300_BY_500 });

            expect(platform.ballHitsLeft(ball)).toBe(false);
        });

        it('is not hit by a ball still left of the edge', () => {
            const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
            const ball = givenABall({ position: { x: 89, y: 105 }, radius: 10, board: BOARD_300_BY_500 });
            ball.goRight();

            expect(platform.ballHitsLeft(ball)).toBe(false);
        });

        it.each([
            ['covering the top edge', 100, true],
            ['covering the bottom edge', 115, true],
            ['above the platform', 80, false],
            ['below the platform', 125, false],
        ])('with the ball %s (y %d) → %s', (_case, y, hits) => {
            const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
            const ball = givenABall({ position: { x: 95, y }, radius: 10, board: BOARD_300_BY_500 });
            ball.goRight();

            expect(platform.ballHitsLeft(ball)).toBe(hits);
        });
    });

    describe('right side, for a 100 × 10 px platform at (100, 100) and a ball of radius 10', () => {
        it('is hit by a ball going left whose width covers the right edge', () => {
            const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
            const ball = givenABall({ position: { x: 205, y: 105 }, radius: 10, board: BOARD_300_BY_500 });
            ball.goLeft();

            expect(platform.ballHitsRight(ball)).toBe(true);
        });

        it('is not hit by a ball going right', () => {
            const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
            const ball = givenABall({ position: { x: 205, y: 105 }, radius: 10, board: BOARD_300_BY_500 });
            ball.goRight();

            expect(platform.ballHitsRight(ball)).toBe(false);
        });

        it('is not hit by a ball above the platform', () => {
            const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });
            const ball = givenABall({ position: { x: 205, y: 80 }, radius: 10, board: BOARD_300_BY_500 });
            ball.goLeft();

            expect(platform.ballHitsRight(ball)).toBe(false);
        });
    });

    it('accepts a visitor as a platform', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 200 }, speed: 0 });
        const visited: unknown[] = [];
        const visitor: BoardVisitor = {
            visitBall: visitedBall => visited.push(['ball', visitedBall]),
            visitPlatform: visitedPlatform => visited.push(['platform', visitedPlatform]),
        };

        platform.accept(visitor);

        expect(visited).toEqual([['platform', platform]]);
    });
});
