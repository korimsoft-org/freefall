import {platformBlock} from './platform-block';
import {PLATFORM_HEIGHT, PLATFORM_WIDTH} from './platform';
import {aSize} from '../geometry/size';
import type {Theme} from '../theme/theme';
import {
  givenACanvasPainted,
  givenTheme,
  pixelsOf,
} from '../test/fixtures/fixtures';

describe('platformBlock', () => {
  it('paints the 100 × 10 block in its face colour, lit along its left edge and dark along its bottom and right edges, the dark edges over the lit one', () => {
    const {platform: colors}: Theme = givenTheme();

    const pixels: string[][] = pixelsOf(
      givenACanvasPainted(
        PLATFORM_WIDTH,
        PLATFORM_HEIGHT,
        platformBlock(colors),
      ),
    );

    expect(pixels.slice(0, 9).map(row => row[0])).toEqual(
      Array(9).fill(colors.top),
    );
    expect(pixels[9]).toEqual(Array(100).fill(colors.shadow));
    expect(pixels.map(row => row[99])).toEqual(Array(10).fill(colors.shadow));
    expect(pixels.slice(0, 9).map(row => row.slice(1, 99))).toEqual(
      Array(9).fill(Array(98).fill(colors.face)),
    );
  });

  it('paints a block of the size it is given, 3 × 2', () => {
    const {platform: colors}: Theme = givenTheme();

    const pixels: string[][] = pixelsOf(
      givenACanvasPainted(3, 2, platformBlock(colors, aSize(3, 2))),
    );

    expect(pixels).toEqual([
      [colors.top, colors.face, colors.shadow],
      [colors.shadow, colors.shadow, colors.shadow],
    ]);
  });
});
