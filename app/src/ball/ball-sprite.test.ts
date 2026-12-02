import { BALL_DIAMETER, createBallSprite } from './ball-sprite';
import { ballPixels } from './ball-pixels';
import { contextOf } from '../canvas/canvas';
import { givenABoardCanvas, givenTheme, pixelsOf, pixelsUnder } from '../test/fixtures/fixtures';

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

        sprite.draw(contextOf(board), { position: { x: 151, y: 30 }, radius: 10 });

        // (141, 20) is art pixel (70.5, 10), which rounds to (71, 10)
        expect(pixelsUnder(board, sprite.canvas, { x: 71, y: 10 })).toEqual(pixelsOf(sprite.canvas));
    });
});
