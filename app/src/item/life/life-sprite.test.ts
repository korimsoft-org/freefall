import { createLifeSprite, LifeSprite } from './life-sprite';
import { heartPixels } from './heart-pixels';
import { contextOf } from '../../canvas/canvas';
import { givenABoardCanvas, givenTheme, pixelsOf, pixelsUnder } from '../../test/fixtures/fixtures';
import type { Theme } from '../../theme/theme';

describe('createLifeSprite', () => {
    it('paints the heart pixel by pixel, transparent around it', () => {
        const theme: Theme = givenTheme();

        const sprite: LifeSprite = createLifeSprite(theme);

        const expected: string[][] = heartPixels(theme).map(row => row.map(color => color ?? 'transparent'));
        expect(pixelsOf(sprite.canvas)).toEqual(expected);
    });
});

describe('LifeSprite', () => {
    it('draws the heart with its top left corner at (141, 20), which is art pixel (70.5, 10) and rounds to (71, 10)', () => {
        const sprite: LifeSprite = createLifeSprite(givenTheme());
        const board: HTMLCanvasElement = givenABoardCanvas();

        sprite.draw(contextOf(board), { position: { x: 141, y: 20 } });

        expect(pixelsUnder(board, sprite.canvas, { x: 71, y: 10 })).toEqual(pixelsOf(sprite.canvas));
    });
});
