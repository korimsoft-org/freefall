import { BALL_BLINK_TICKS, BALL_DIAMETER, BallSprite, createBallSprite } from './ball-sprite';
import { ballPixels } from './ball-pixels';
import { contextOf } from '../canvas/canvas';
import { givenABoardCanvas, givenTheme, pixelsOf, pixelsUnder } from '../test/fixtures/fixtures';
import type { BallPassThroughShape } from '../renderer/board-visitor';

const NOT_PASSING_THROUGH: BallPassThroughShape = { active: false, age: 0 };

describe('createBallSprite', () => {
    it('paints the ball pixel by pixel from the shaded ball, transparent around it', () => {
        const theme = givenTheme();

        const sprite = createBallSprite(theme);

        const expected = ballPixels(BALL_DIAMETER, theme).map(row => row.map(color => color ?? 'transparent'));
        expect(pixelsOf(sprite.canvas)).toEqual(expected);
    });
});

describe('BallSprite', () => {
    it('draws the ball one radius up and left of its centre, at whole art pixels of 2 board units', () => {
        const sprite = createBallSprite(givenTheme());
        const board = givenABoardCanvas();

        sprite.draw(contextOf(board), { position: { x: 151, y: 30 }, radius: 10, passThrough: NOT_PASSING_THROUGH });

        // (141, 20) is art pixel (70.5, 10), which rounds to (71, 10)
        expect(pixelsUnder(board, sprite.canvas, { x: 71, y: 10 })).toEqual(pixelsOf(sprite.canvas));
    });

    it.each([
        ['drawn at the start', 0, true],
        [`drawn for its first ${BALL_BLINK_TICKS} ticks`, BALL_BLINK_TICKS - 1, true],
        [`hidden for the next ${BALL_BLINK_TICKS} ticks`, BALL_BLINK_TICKS, false],
        ['hidden at the end of those', 2 * BALL_BLINK_TICKS - 1, false],
        ['drawn again after them', 2 * BALL_BLINK_TICKS, true],
    ])('blinks while passing through platforms: %s (age %d) → %s, at (150, 30), so its corner is at (140, 20), art pixel (70, 10)', (_case, age, drawn) => {
        const sprite: BallSprite = createBallSprite(givenTheme());
        const board: HTMLCanvasElement = givenABoardCanvas();
        const empty: string[][] = pixelsUnder(board, sprite.canvas, { x: 70, y: 10 });

        sprite.draw(contextOf(board), { position: { x: 150, y: 30 }, radius: 10, passThrough: { active: true, age } });

        expect(pixelsUnder(board, sprite.canvas, { x: 70, y: 10 })).toEqual(drawn ? pixelsOf(sprite.canvas) : empty);
    });

    it('is drawn steadily once it no longer passes through, whatever its age, at (150, 30), so its corner is at (140, 20), art pixel (70, 10)', () => {
        const sprite: BallSprite = createBallSprite(givenTheme());
        const board: HTMLCanvasElement = givenABoardCanvas();

        sprite.draw(contextOf(board), { position: { x: 150, y: 30 }, radius: 10, passThrough: { active: false, age: BALL_BLINK_TICKS } });

        expect(pixelsUnder(board, sprite.canvas, { x: 70, y: 10 })).toEqual(pixelsOf(sprite.canvas));
    });
});
