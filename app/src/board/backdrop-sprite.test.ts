import { createBackdrop } from './backdrop-sprite';
import { givenTheme, paintedOver, pixelAt } from '../test/fixtures/fixtures';

describe('createBackdrop', () => {
    it('is one pixel per art pixel of the board it is given', () => {
        const backdrop = createBackdrop(givenTheme(), { width: 160, height: 240 });

        expect([backdrop.width, backdrop.height]).toEqual([160, 240]);
    });

    it('lays the board shade over the bands, lightest at the top', () => {
        const theme = givenTheme();

        const backdrop = createBackdrop(theme, { width: 150, height: 250 });

        expect(pixelAt(backdrop, { x: 0, y: 0 })).toBe(paintedOver(theme.backgroundBands[7], theme.boardShade));
        expect(pixelAt(backdrop, { x: 0, y: 249 })).toBe(paintedOver(theme.backgroundBands[0], theme.boardShade));
    });
});
