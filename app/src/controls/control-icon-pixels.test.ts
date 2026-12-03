import { ControlIcon, controlIconPixels, controlIconSvg } from './control-icon-pixels';
import { givenTheme } from '../test/fixtures/fixtures';
import { gridRects, rectsSvg } from '../pixel-art/pixel-art';
import type { Theme } from '../theme/theme';

describe('controlIconPixels', () => {
    it('draws Left as an arrow 10 art pixels wide and 9 high, with its shadow one pixel down and to the right', () => {
        const theme: Theme = givenTheme();
        const { face: F, shadow: S } = theme.touchIcon;
        const _ = null;

        expect(controlIconPixels(ControlIcon.left, theme)).toEqual([
            [_, _, _, _, F, _, _, _, _, _, _],
            [_, _, _, F, F, S, _, _, _, _, _],
            [_, _, F, F, F, S, _, _, _, _, _],
            [_, F, F, F, F, F, F, F, F, F, _],
            [F, F, F, F, F, F, F, F, F, F, S],
            [_, F, F, F, F, F, F, F, F, F, S],
            [_, _, F, F, F, S, S, S, S, S, S],
            [_, _, _, F, F, S, _, _, _, _, _],
            [_, _, _, _, F, S, _, _, _, _, _],
            [_, _, _, _, _, S, _, _, _, _, _],
        ]);
    });

    it('draws Right as the mirror of Left, with its shadow still down and to the right', () => {
        const theme: Theme = givenTheme();
        const { face: F, shadow: S } = theme.touchIcon;
        const _ = null;

        expect(controlIconPixels(ControlIcon.right, theme)).toEqual([
            [_, _, _, _, _, F, _, _, _, _, _],
            [_, _, _, _, _, F, F, _, _, _, _],
            [_, _, _, _, _, F, F, F, _, _, _],
            [F, F, F, F, F, F, F, F, F, _, _],
            [F, F, F, F, F, F, F, F, F, F, _],
            [F, F, F, F, F, F, F, F, F, S, S],
            [_, S, S, S, S, F, F, F, S, S, _],
            [_, _, _, _, _, F, F, S, S, _, _],
            [_, _, _, _, _, F, S, S, _, _, _],
            [_, _, _, _, _, _, S, _, _, _, _],
        ]);
    });

    it('draws Pause as two bars 3 art pixels wide and 9 high, 4 apart, as wide as the arrows, each with its shadow', () => {
        const theme: Theme = givenTheme();
        const { face: F, shadow: S } = theme.touchIcon;
        const _ = null;
        const bars: (string | null)[] = [F, F, F, S, _, _, _, F, F, F, S];

        expect(controlIconPixels(ControlIcon.pause, theme)).toEqual([
            [F, F, F, _, _, _, _, F, F, F, _],
            ...Array.from({ length: 8 }, () => bars),
            [_, S, S, S, _, _, _, _, S, S, S],
        ]);
    });
});

describe('controlIconSvg', () => {
    it('is the markup of the icon\'s pixels', () => {
        const theme: Theme = givenTheme();

        expect(controlIconSvg(ControlIcon.left, theme)).toBe(rectsSvg(11, 10, gridRects(controlIconPixels(ControlIcon.left, theme))));
    });
});
