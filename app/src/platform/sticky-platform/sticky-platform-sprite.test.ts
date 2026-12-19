import {
  createStickyPlatformSprite,
  GOO_DEPTH,
  GOO_DRIPS,
  GOO_SHINES,
} from './sticky-platform-sprite';
import type {PlatformSprite} from '../platform-sprite';
import type {Theme} from '../../theme/theme';
import {contextOf} from '../../canvas/canvas';
import {
  givenABoardCanvas,
  givenTheme,
  pixelAt,
  pixelsOf,
  pixelsUnder,
} from '../../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';

describe('createStickyPlatformSprite', () => {
  const theme: Theme = givenTheme();
  const pixels: string[][] = pixelsOf(createStickyPlatformSprite(theme).canvas);
  const {goo, platform}: Theme = theme;

  it('covers the top of the platform with goo: a light top row, mid goo below it and a dark rim under it', () => {
    expect(pixels[0].slice(1, 99).filter(color => color !== goo.shine)).toEqual(
      Array(98 - GOO_SHINES.filter(({y}) => y === 0).length).fill(goo.light),
    );
    expect(pixels[2].slice(1, 99).filter(color => color !== goo.shine)).toEqual(
      Array(98 - GOO_SHINES.filter(({y}) => y === 2).length).fill(goo.mid),
    );
    expect(pixels[GOO_DEPTH][1]).toBe(goo.dark);
    expect([pixels[1][0], pixels[1][99]]).toEqual([goo.dark, goo.dark]);
  });

  it('puts a shine pixel on the goo at each of its shine spots', () => {
    expect(GOO_SHINES.map(({x, y}) => pixels[y][x])).toEqual(
      Array(GOO_SHINES.length).fill(goo.shine),
    );
  });

  it.each(GOO_DRIPS)(
    "lets the drip at x $x run $length px down the front from the goo, mid goo ending in a dark drop, with the platform's face under it",
    ({x, length}) => {
      expect(pixels[GOO_DEPTH][x]).toBe(goo.mid);
      expect(pixels[GOO_DEPTH + length][x + 1]).toBe(goo.dark);
      expect(pixels[GOO_DEPTH + length + 1][x]).toBe(platform.face);
    },
  );

  it('shows the platform under the goo: its face, its lit left edge and its dark bottom and right edges', () => {
    expect(pixels[8][50]).toBe(platform.face);
    expect(pixels[8][0]).toBe(platform.top);
    expect(
      pixels[9].slice(0, 99).every(color => color === platform.shadow),
    ).toBe(true);
    expect(pixels[6][99]).toBe(platform.shadow);
  });
});

describe('the sticky platform sprite', () => {
  it('draws the platform with its top left corner at its position, rounded to whole art pixels: (51.4, 200.6) to (51, 201)', () => {
    const sprite: PlatformSprite = createStickyPlatformSprite(givenTheme());
    const board: HTMLCanvasElement = givenABoardCanvas();

    sprite.draw(contextOf(board), {position: aPoint(51.4, 200.6)});

    expect(pixelsUnder(board, sprite.canvas, aPoint(51, 201))).toEqual(
      pixelsOf(sprite.canvas),
    );
    expect([
      pixelAt(board, aPoint(50, 201)),
      pixelAt(board, aPoint(151, 201)),
    ]).toEqual(['transparent', 'transparent']);
  });
});
