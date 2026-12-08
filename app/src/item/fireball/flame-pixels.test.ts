import { flamePixels } from './flame-pixels';
import { givenTheme } from '../../test/fixtures/fixtures';
import type { Theme } from '../../theme/theme';

describe('flamePixels', () => {
    it('is a flame 11 art pixels wide and 15 high, outlined, red at its edge, orange inside and a yellow core', () => {
        const theme: Theme = givenTheme();
        const { outline: O, red: R, orange: A, yellow: Y } = theme.flame;
        const _ = null;

        expect(flamePixels(theme)).toEqual([
            [_, _, _, _, _, O, _, _, _, _, _],
            [_, _, _, _, O, R, O, _, _, _, _],
            [_, _, _, _, O, R, O, _, _, _, _],
            [_, _, _, O, R, A, R, O, _, _, _],
            [_, _, _, O, R, A, R, O, _, _, _],
            [_, _, O, R, A, A, A, R, O, _, _],
            [_, _, O, R, A, Y, A, R, O, _, _],
            [_, O, R, A, A, Y, A, A, R, O, _],
            [_, O, R, A, Y, Y, Y, A, R, O, _],
            [O, R, A, A, Y, Y, Y, A, A, R, O],
            [O, R, A, Y, Y, Y, Y, Y, A, R, O],
            [O, R, A, Y, Y, Y, Y, Y, A, R, O],
            [_, O, R, A, Y, Y, Y, A, R, O, _],
            [_, _, O, R, A, A, A, R, O, _, _],
            [_, _, _, O, O, O, O, O, _, _, _],
        ]);
    });
});
