import { spikeStrip } from './spike-strip';
import { givenTheme, rectsColorAt } from '../test/fixtures/fixtures';
import { aPoint } from '../geometry/point';

describe('spikeStrip', () => {
    it('is a saw of spikes 12 pixels wide and 8 tall pointing down from a base row, lit on the left and shaded on the right', () => {
        const theme = givenTheme();
        const { base: b, light: l, shade: s, tip: t } = theme.spike;
        const rects = spikeStrip(24, theme);

        const rows = Array.from({ length: 8 }, (_, y) => Array.from({ length: 24 }, (_, x) => rectsColorAt(rects, aPoint(x, y))));

        const _ = undefined;
        expect(rows).toEqual([
            [b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b],
            [l, l, l, l, l, l, s, s, s, s, s, s, l, l, l, l, l, l, s, s, s, s, s, s],
            [_, l, l, l, l, l, s, s, s, s, s, _, _, l, l, l, l, l, s, s, s, s, s, _],
            [_, _, l, l, l, l, s, s, s, s, _, _, _, _, l, l, l, l, s, s, s, s, _, _],
            [_, _, _, l, l, l, s, s, s, _, _, _, _, _, _, l, l, l, s, s, s, _, _, _],
            [_, _, _, _, l, l, s, s, _, _, _, _, _, _, _, _, l, l, s, s, _, _, _, _],
            [_, _, _, _, _, t, s, _, _, _, _, _, _, _, _, _, _, t, s, _, _, _, _, _],
            [_, _, _, _, _, t, t, _, _, _, _, _, _, _, _, _, _, t, t, _, _, _, _, _],
        ]);
    });

    it('fills the whole width it is given, and nothing below the 8 rows', () => {
        const rects = spikeStrip(300, givenTheme());

        expect(Math.max(...rects.map(r => r.position.x + r.w))).toBe(300);
        expect(Math.max(...rects.map(r => r.position.y + r.h))).toBe(8);
    });
});
