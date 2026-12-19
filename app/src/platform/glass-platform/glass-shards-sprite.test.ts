import {createGlassShardsSprite} from './glass-shards-sprite';
import type {Theme} from '../../theme/theme';
import {givenTheme, pixelsOf} from '../../test/fixtures/fixtures';

describe('createGlassShardsSprite', () => {
  it('paints 3 tiny shards in the glass edge colour, each lit in one corner by the shine colour', () => {
    const theme: Theme = givenTheme();

    const variants: HTMLCanvasElement[] =
      createGlassShardsSprite(theme).variants;

    expect(variants.map(variant => pixelsOf(variant))).toEqual([
      [
        [theme.glass.shine, theme.glass.edge],
        [theme.glass.edge, theme.glass.edge],
      ],
      [[theme.glass.shine, theme.glass.edge, theme.glass.edge]],
      [
        [theme.glass.shine, 'transparent'],
        [theme.glass.edge, theme.glass.edge],
        ['transparent', theme.glass.edge],
      ],
    ]);
  });
});
