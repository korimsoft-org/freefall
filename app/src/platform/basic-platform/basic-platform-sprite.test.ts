import {
  basicPlatformRects,
  createBasicPlatformSprite,
} from './basic-platform-sprite';
import {aSize} from '../../geometry/size';
import type {PlatformSprite} from '../platform-sprite';
import type {Theme} from '../../theme/theme';
import {contextOf} from '../../canvas/canvas';
import {
  givenABoardCanvas,
  givenTheme,
  pixelAt,
  pixelsOf,
  pixelsUnder,
  givenACanvasPainted,
} from '../../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';

describe('createBasicPlatformSprite', () => {
  it('paints the platform as a block lit at its top left edge and dark at its bottom right edge, with a glint', () => {
    const {platform: colors}: Theme = givenTheme();

    const sprite: PlatformSprite = createBasicPlatformSprite(givenTheme());

    const pixels: string[][] = pixelsOf(sprite.canvas);
    expect(pixels[0].slice(0, 99)).toEqual(Array(99).fill(colors.top));
    expect(pixels.slice(0, 9).map(row => row[0])).toEqual(
      Array(9).fill(colors.top),
    );
    expect(pixels[9]).toEqual(Array(100).fill(colors.shadow));
    expect(pixels.map(row => row[99])).toEqual(Array(10).fill(colors.shadow));
    expect(pixels[1].slice(1, 17)).toEqual(Array(16).fill(colors.glint));
    expect(pixels[1][17]).toBe(colors.face);
    expect(pixels[8].slice(1, 99)).toEqual(Array(98).fill(colors.face));
  });
});

describe('the basic platform sprite', () => {
  it('draws the platform with its top left corner at its position, rounded to whole art pixels: (51.4, 498.6) to (51, 499), which makes its top row the last row of the board', () => {
    const sprite: PlatformSprite = createBasicPlatformSprite(givenTheme());
    const board: HTMLCanvasElement = givenABoardCanvas();

    sprite.draw(contextOf(board), {position: aPoint(100, 200)});
    sprite.draw(contextOf(board), {position: aPoint(51.4, 498.6)});

    expect(pixelsUnder(board, sprite.canvas, aPoint(100, 200))).toEqual(
      pixelsOf(sprite.canvas),
    );
    expect(pixelsOf(board)[499].slice(51, 151)).toEqual(
      pixelsOf(sprite.canvas)[0],
    );
    expect([
      pixelAt(board, aPoint(50, 499)),
      pixelAt(board, aPoint(151, 499)),
    ]).toEqual(['transparent', 'transparent']);
  });
});

describe('basicPlatformRects', () => {
  it('paints the platform at the size it is given, its glint a sixth of its width but at least a pixel: 5 × 3', () => {
    const {platform: colors}: Theme = givenTheme();

    const pixels: string[][] = pixelsOf(
      givenACanvasPainted(5, 3, basicPlatformRects(colors, aSize(5, 3))),
    );

    expect(pixels).toEqual([
      [colors.top, colors.top, colors.top, colors.top, colors.shadow],
      [colors.top, colors.glint, colors.face, colors.face, colors.shadow],
      Array(5).fill(colors.shadow),
    ]);
  });
});
