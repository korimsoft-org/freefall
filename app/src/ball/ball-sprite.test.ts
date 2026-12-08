import { BALL_BLINK_TICKS, BALL_DIAMETER, BallSprite, createBallSprite, FIRE_FLICKER_TICKS } from './ball-sprite';
import { ballPixels } from './ball-pixels';
import { contextOf } from '../canvas/canvas';
import { givenABoardCanvas, givenTheme, pixelsOf, pixelsUnder } from '../test/fixtures/fixtures';
import type { BallFireShape, BallPassThroughShape } from '../renderer/board-visitor';
import type { Theme } from '../theme/theme';

const NOT_PASSING_THROUGH: BallPassThroughShape = { active: false, age: 0 };
const NOT_BURNING: BallFireShape = { active: false, age: 0 };

describe('createBallSprite', () => {
    it('paints the ball pixel by pixel from the shaded ball, transparent around it', () => {
        const theme = givenTheme();

        const sprite = createBallSprite(theme);

        const expected = ballPixels(BALL_DIAMETER, theme.ball).map(row => row.map(color => color ?? 'transparent'));
        expect(pixelsOf(sprite.canvas)).toEqual(expected);
    });

    it('paints two burning balls from the fireball colours, the second with the lit and dark rim colours swapped', () => {
        const theme: Theme = givenTheme();
        const swapped: Theme['fireball'] = { ...theme.fireball, rimLit: theme.fireball.rimDark, rimDark: theme.fireball.rimLit };

        const sprite: BallSprite = createBallSprite(theme);

        expect(sprite.burning.map(pixelsOf)).toEqual([theme.fireball, swapped]
            .map(colors => ballPixels(BALL_DIAMETER, colors).map(row => row.map(color => color ?? 'transparent'))));
    });
});

describe('BallSprite', () => {
    it('draws the ball one radius up and left of its centre (151.4, 30.6), at the whole art pixel (141, 21)', () => {
        const sprite = createBallSprite(givenTheme());
        const board = givenABoardCanvas();

        sprite.draw(contextOf(board), { position: { x: 151.4, y: 30.6 }, radius: 10, passThrough: NOT_PASSING_THROUGH, fire: NOT_BURNING });

        expect(pixelsUnder(board, sprite.canvas, { x: 141, y: 21 })).toEqual(pixelsOf(sprite.canvas));
    });

    it.each([
        ['drawn at the start', 0, true],
        [`drawn for its first ${BALL_BLINK_TICKS} ticks`, BALL_BLINK_TICKS - 1, true],
        [`hidden for the next ${BALL_BLINK_TICKS} ticks`, BALL_BLINK_TICKS, false],
        ['hidden at the end of those', 2 * BALL_BLINK_TICKS - 1, false],
        ['drawn again after them', 2 * BALL_BLINK_TICKS, true],
    ])('blinks while passing through platforms: %s (age %d) → %s, at (150, 30), so its corner is at art pixel (140, 20)', (_case, age, drawn) => {
        const sprite: BallSprite = createBallSprite(givenTheme());
        const board: HTMLCanvasElement = givenABoardCanvas();
        const empty: string[][] = pixelsUnder(board, sprite.canvas, { x: 140, y: 20 });

        sprite.draw(contextOf(board), { position: { x: 150, y: 30 }, radius: 10, passThrough: { active: true, age }, fire: NOT_BURNING });

        expect(pixelsUnder(board, sprite.canvas, { x: 140, y: 20 })).toEqual(drawn ? pixelsOf(sprite.canvas) : empty);
    });

    it.each([
        0,
        BALL_BLINK_TICKS,
        2 * BALL_BLINK_TICKS - 1,
    ])('is drawn steadily once it no longer passes through, whatever its age: %d, at (150, 30), so its corner is at art pixel (140, 20)', (age: number) => {
        const sprite: BallSprite = createBallSprite(givenTheme());
        const board: HTMLCanvasElement = givenABoardCanvas();

        sprite.draw(contextOf(board), { position: { x: 150, y: 30 }, radius: 10, passThrough: { active: false, age }, fire: NOT_BURNING });

        expect(pixelsUnder(board, sprite.canvas, { x: 140, y: 20 })).toEqual(pixelsOf(sprite.canvas));
    });

    it.each([
        ['the first flame at the start', 0, 0],
        [`the first flame for its first ${FIRE_FLICKER_TICKS} ticks`, FIRE_FLICKER_TICKS - 1, 0],
        [`the second flame for the next ${FIRE_FLICKER_TICKS}`, FIRE_FLICKER_TICKS, 1],
        ['the first flame again after them', 2 * FIRE_FLICKER_TICKS, 0],
    ])('draws a burning ball as %s (fire age %d → flame %d), at (150, 30), so its corner is at art pixel (140, 20)', (_case, age, flame) => {
        const sprite: BallSprite = createBallSprite(givenTheme());
        const board: HTMLCanvasElement = givenABoardCanvas();

        sprite.draw(contextOf(board), { position: { x: 150, y: 30 }, radius: 10, passThrough: NOT_PASSING_THROUGH, fire: { active: true, age } });

        expect(pixelsUnder(board, sprite.burning[flame], { x: 140, y: 20 })).toEqual(pixelsOf(sprite.burning[flame]));
    });

    it('still blinks while burning and passing through: hidden at pass-through age ' + BALL_BLINK_TICKS, () => {
        const sprite: BallSprite = createBallSprite(givenTheme());
        const board: HTMLCanvasElement = givenABoardCanvas();
        const empty: string[][] = pixelsUnder(board, sprite.canvas, { x: 140, y: 20 });

        sprite.draw(contextOf(board), { position: { x: 150, y: 30 }, radius: 10, passThrough: { active: true, age: BALL_BLINK_TICKS }, fire: { active: true, age: 0 } });

        expect(pixelsUnder(board, sprite.canvas, { x: 140, y: 20 })).toEqual(empty);
    });
});
