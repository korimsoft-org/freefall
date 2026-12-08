import { ditheredBands } from './dithered-bands';
import { givenTheme, rectsColorAt } from '../test/fixtures/fixtures';
import { aPoint } from '../geometry/point';

describe('ditheredBands', () => {
    it('covers every pixel, with the lightest band at the top and the darkest at the bottom', () => {
        const theme = givenTheme();
        const rects = ditheredBands(150, 250, theme);

        for (let y = 0; y < 250; y++) {
            for (let x = 0; x < 150; x++) {
                expect(rectsColorAt(rects, aPoint(x, y))).toBeDefined();
            }
        }
        expect(rectsColorAt(rects, aPoint(10, 0))).toBe(theme.backgroundBands[7]);
        expect(rectsColorAt(rects, aPoint(10, 249))).toBe(theme.backgroundBands[0]);
    });

    it('blends two bands where they meet in rows that alternate their colours like a checkerboard', () => {
        const theme = givenTheme();
        const rects = ditheredBands(150, 250, theme);
        // 250 / 8 = 31.25 rows a band, so the top two bands meet at row 31, with 5 seam rows on each side
        const upper = theme.backgroundBands[7];
        const lower = theme.backgroundBands[6];

        const row = (y: number) => [0, 1, 2, 3].map(x => rectsColorAt(rects, aPoint(x, y)));
        expect(row(25)).toEqual([upper, upper, upper, upper]);
        expect(row(26)).toEqual([upper, lower, upper, lower]);
        expect(row(27)).toEqual([lower, upper, lower, upper]);
        expect(row(31)).toEqual([lower, upper, lower, upper]);
        expect(row(32)).toEqual([upper, lower, upper, lower]);
        expect(row(36)).toEqual([lower, lower, lower, lower]);
    });

    it('paints each band in one rect across the whole width', () => {
        const theme = givenTheme();

        const bandRects = ditheredBands(150, 250, theme).filter(r => r.w === 150);

        expect(bandRects).toHaveLength(8);
        expect(bandRects.reduce((sum, r) => sum + r.h, 0)).toBe(250);
    });
});
