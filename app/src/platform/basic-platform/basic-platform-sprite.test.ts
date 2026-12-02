import { createBasicPlatformSprite } from './basic-platform-sprite';
import { contextOf } from '../../canvas/canvas';
import { givenABoardCanvas, givenTheme, pixelAt, pixelsOf, pixelsUnder } from '../../test/fixtures/fixtures';

describe('createBasicPlatformSprite', () => {
    it('paints the platform as a block lit at its top left edge and dark at its bottom right edge, with a glint', () => {
        const { platform: colors } = givenTheme();

        const sprite = createBasicPlatformSprite(givenTheme());

        const pixels = pixelsOf(sprite.canvas);
        expect(pixels[0].slice(0, 49)).toEqual(Array(49).fill(colors.top));
        expect(pixels.slice(0, 4).map(row => row[0])).toEqual(Array(4).fill(colors.top));
        expect(pixels[4]).toEqual(Array(50).fill(colors.shadow));
        expect(pixels.map(row => row[49])).toEqual(Array(5).fill(colors.shadow));
        expect(pixels[1].slice(1, 9)).toEqual(Array(8).fill(colors.glint));
        expect(pixels[1][9]).toBe(colors.face);
        expect(pixels[3].slice(1, 49)).toEqual(Array(48).fill(colors.face));
    });
});

describe('BasicPlatformSprite', () => {
    it('draws the platform with its top left corner at its position, in whole art pixels of 2 board units', () => {
        const sprite = createBasicPlatformSprite(givenTheme());
        const board = givenABoardCanvas();

        sprite.draw(contextOf(board), { position: { x: 100, y: 200 } });
        sprite.draw(contextOf(board), { position: { x: 51, y: 497 } });

        expect(pixelsUnder(board, sprite.canvas, { x: 50, y: 100 })).toEqual(pixelsOf(sprite.canvas));
        // 51 / 2 and 497 / 2, rounded: the platform's top row is the board's last
        expect(pixelsOf(board)[249].slice(26, 76)).toEqual(pixelsOf(sprite.canvas)[0]);
        expect([pixelAt(board, { x: 25, y: 249 }), pixelAt(board, { x: 76, y: 249 })]).toEqual(['transparent', 'transparent']);
    });
});
