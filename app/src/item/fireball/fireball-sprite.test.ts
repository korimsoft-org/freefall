import type { PlacedSprite } from '../../pixel-art/board-sprite';
import { createFireballSprite } from './fireball-sprite';
import { flamePixels } from './flame-pixels';
import { contextOf } from '../../canvas/canvas';
import { givenABoardCanvas, givenTheme, pixelsOf, pixelsUnder } from '../../test/fixtures/fixtures';
import type { Theme } from '../../theme/theme';

describe('createFireballSprite', () => {
    it('paints the flame pixel by pixel, transparent around it', () => {
        const theme: Theme = givenTheme();

        const sprite: PlacedSprite = createFireballSprite(theme);

        const expected: string[][] = flamePixels(theme).map(row => row.map(color => color ?? 'transparent'));
        expect(pixelsOf(sprite.canvas)).toEqual(expected);
    });
});

describe('the fireball sprite', () => {
    it('draws the flame with its top left corner at (141.4, 20.6), rounded to the whole art pixel (141, 21)', () => {
        const sprite: PlacedSprite = createFireballSprite(givenTheme());
        const board: HTMLCanvasElement = givenABoardCanvas();

        sprite.draw(contextOf(board), { position: { x: 141.4, y: 20.6 } });

        expect(pixelsUnder(board, sprite.canvas, { x: 141, y: 21 })).toEqual(pixelsOf(sprite.canvas));
    });
});
