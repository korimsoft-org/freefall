import {createExplosionSprite} from './explosion-sprite';
import type {Theme} from '../theme/theme';
import {givenTheme, pixelsOf} from '../test/fixtures/fixtures';

describe('createExplosionSprite', () => {
  it('paints 4 small fiery chunks in the explosion colours', () => {
    const theme: Theme = givenTheme();
    const {dark: D, red: R, orange: O, yellow: Y} = theme.explosion;
    const _ = 'transparent';

    const variants: HTMLCanvasElement[] = createExplosionSprite(theme).variants;

    expect(variants.map(variant => pixelsOf(variant))).toEqual([
      [
        [Y, O],
        [O, R],
      ],
      [[O, R, D]],
      [
        [_, Y, _],
        [Y, O, R],
        [_, R, _],
      ],
      [
        [R, D],
        [D, _],
      ],
    ]);
  });
});
