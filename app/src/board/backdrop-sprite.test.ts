import { createBackdrop } from './backdrop-sprite';
import { givenTheme, paintedOver, pixelAt } from '../test/fixtures/fixtures';
import { aSize } from '../geometry/size';
import { aPoint } from '../geometry/point';

describe('createBackdrop', () => {
    it('is one pixel per art pixel of the board it is given', () => {
        const backdrop = createBackdrop(givenTheme(), aSize(160, 240));

        expect([backdrop.width, backdrop.height]).toEqual([160, 240]);
    });

    it('lays the board shade over the bands, lightest at the top', () => {
        const theme = givenTheme();

        const backdrop = createBackdrop(theme, aSize(150, 250));

        expect(pixelAt(backdrop, aPoint(0, 0))).toBe(paintedOver(theme.backgroundBands[7], theme.boardShade));
        expect(pixelAt(backdrop, aPoint(0, 249))).toBe(paintedOver(theme.backgroundBands[0], theme.boardShade));
    });
});
