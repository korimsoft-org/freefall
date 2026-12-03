import { heartPixels } from './heart-pixels';
import { givenTheme } from '../../test/fixtures/fixtures';
import type { Theme } from '../../theme/theme';

describe('heartPixels', () => {
    it('is a heart 18 art pixels wide and 16 high, outlined, with a shine at the upper left and a shade at the lower right', () => {
        const theme: Theme = givenTheme();
        const { outline: O, face: F, shade: D, shine: S } = theme.life;
        const _ = null;

        expect(heartPixels(theme)).toEqual([
            [_, _, _, O, O, O, O, _, _, _, _, O, O, O, O, _, _, _],
            [_, _, O, S, S, F, F, O, _, _, O, F, F, F, F, O, _, _],
            [_, O, S, S, S, F, F, F, O, O, F, F, F, F, F, D, O, _],
            [O, S, S, F, F, F, F, F, F, F, F, F, F, F, F, F, D, O],
            [O, S, F, F, F, F, F, F, F, F, F, F, F, F, F, F, D, O],
            [O, S, F, F, F, F, F, F, F, F, F, F, F, F, F, F, D, O],
            [O, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, D, O],
            [O, F, F, F, F, F, F, F, F, F, F, F, F, F, F, D, D, O],
            [_, O, F, F, F, F, F, F, F, F, F, F, F, F, F, D, O, _],
            [_, _, O, F, F, F, F, F, F, F, F, F, F, F, D, O, _, _],
            [_, _, _, O, F, F, F, F, F, F, F, F, F, D, O, _, _, _],
            [_, _, _, _, O, F, F, F, F, F, F, F, D, O, _, _, _, _],
            [_, _, _, _, _, O, F, F, F, F, F, D, O, _, _, _, _, _],
            [_, _, _, _, _, _, O, F, F, F, D, O, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, O, F, D, O, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _, O, O, _, _, _, _, _, _, _, _],
        ]);
    });
});
