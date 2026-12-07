import { createStickyPlatformSprite, GOO_DEPTH, GOO_DRIPS, GOO_SHINES } from './sticky-platform-sprite';
import { contextOf } from '../../canvas/canvas';
import { givenABoardCanvas, givenTheme, pixelAt, pixelsOf, pixelsUnder } from '../../test/fixtures/fixtures';

describe('createStickyPlatformSprite', () => {
    const theme = givenTheme();
    const pixels: string[][] = pixelsOf(createStickyPlatformSprite(theme).canvas);
    const { goo, platform } = theme;

    it('covers the top of the platform with goo: a light top row, mid goo below it and a dark rim under it', () => {
        expect(pixels[0].slice(1, 99).filter(color => color !== goo.shine)).toEqual(Array(98 - GOO_SHINES.filter(({ y }) => y === 0).length).fill(goo.light));
        expect(pixels[2].slice(1, 99).filter(color => color !== goo.shine)).toEqual(Array(98 - GOO_SHINES.filter(({ y }) => y === 2).length).fill(goo.mid));
        expect(pixels[GOO_DEPTH][1]).toBe(goo.dark);
        expect([pixels[1][0], pixels[1][99]]).toEqual([goo.dark, goo.dark]);
    });

    it('puts a shine pixel on the goo at each of its shine spots', () => {
        expect(GOO_SHINES.map(({ x, y }) => pixels[y][x])).toEqual(Array(GOO_SHINES.length).fill(goo.shine));
    });

    it('lets each drip run down the front from the goo, mid goo ending in a dark drop, with the platform\'s face under it', () => {
        for (const { x, length } of GOO_DRIPS) {
            expect(pixels[GOO_DEPTH][x]).toBe(goo.mid);
            expect(pixels[GOO_DEPTH + length][x + 1]).toBe(goo.dark);
            expect(pixels[GOO_DEPTH + length + 1][x]).toBe(platform.face);
        }
    });

    it('shows the platform under the goo: its face, its lit left edge and its dark bottom and right edges', () => {
        expect(pixels[8][50]).toBe(platform.face);
        expect(pixels[8][0]).toBe(platform.top);
        expect(pixels[9].slice(0, 99).every(color => color === platform.shadow)).toBe(true);
        expect(pixels[6][99]).toBe(platform.shadow);
    });
});

describe('the sticky platform sprite', () => {
    it('draws the platform with its top left corner at its position, rounded to whole art pixels: (51.4, 200.6) to (51, 201)', () => {
        const sprite = createStickyPlatformSprite(givenTheme());
        const board = givenABoardCanvas();

        sprite.draw(contextOf(board), { position: { x: 51.4, y: 200.6 } });

        expect(pixelsUnder(board, sprite.canvas, { x: 51, y: 201 })).toEqual(pixelsOf(sprite.canvas));
        expect([pixelAt(board, { x: 50, y: 201 }), pixelAt(board, { x: 151, y: 201 })]).toEqual(['transparent', 'transparent']);
    });
});
