import { spikeStrip } from './spike-strip';
import { givenTheme, rectsColorAt } from '../test/fixtures/fixtures';

describe('spikeStrip', () => {
    it('is a saw of spikes 6 pixels wide and 4 tall pointing down from a base row, lit on the left and shaded on the right', () => {
        const theme = givenTheme();
        const { base: b, light: l, shade: s, tip: t } = theme.spike;
        const rects = spikeStrip(12, theme);

        const rows = Array.from({ length: 4 }, (_, y) => Array.from({ length: 12 }, (_, x) => rectsColorAt(rects, { x, y })));

        const _ = undefined;
        expect(rows).toEqual([
            [b, b, b, b, b, b, b, b, b, b, b, b],
            [l, l, l, s, s, s, l, l, l, s, s, s],
            [_, l, l, s, s, _, _, l, l, s, s, _],
            [_, _, t, s, _, _, _, _, t, s, _, _],
        ]);
    });

    it('fills the whole width it is given, and nothing below the 4 rows', () => {
        const rects = spikeStrip(150, givenTheme());

        expect(Math.max(...rects.map(r => r.position.x + r.w))).toBe(150);
        expect(Math.max(...rects.map(r => r.position.y + r.h))).toBe(4);
    });
});
