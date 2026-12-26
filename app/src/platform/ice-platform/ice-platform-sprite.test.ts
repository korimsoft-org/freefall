import {
  createIcePlatformSprite,
  ICE_DEPTH,
  ICE_GLINTS,
  ICICLES,
} from './ice-platform-sprite';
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

describe('createIcePlatformSprite', () => {
  const theme: Theme = givenTheme();
  const pixels: string[][] = pixelsOf(createIcePlatformSprite(theme).canvas);
  const {ice, platform}: Theme = theme;

  it('covers the top of the platform with ice: a frosty top row, and a shaded rim under the ice wherever no icicle hangs', () => {
    const icicleColumns: number[] = ICICLES.flatMap(({x}) => [x, x + 1, x + 2]);

    expect(new Set(pixels[0])).toEqual(new Set([ice.frost]));
    expect(
      new Set(pixels[ICE_DEPTH].filter((_, x) => !icicleColumns.includes(x))),
    ).toEqual(new Set([ice.shade]));
  });

  it('puts a frosty glint on the ice at each of its glint spots, and plain ice everywhere else', () => {
    const iceRows: string[] = pixels.slice(1, ICE_DEPTH).flat();

    expect(ICE_GLINTS.map(({x, y}) => pixels[y][x])).toEqual(
      Array(ICE_GLINTS.length).fill(ice.frost),
    );
    expect(iceRows.filter(color => color === ice.face)).toHaveLength(
      iceRows.length - ICE_GLINTS.length,
    );
  });

  it.each(ICICLES)(
    "hangs an icicle of $length px at x $x, 3 px wide at the ice and 1 px at its tip, with the platform's face under it",
    ({x, length}) => {
      const tip: number = ICE_DEPTH + length - 1;

      expect(pixels[ICE_DEPTH].slice(x, x + 3)).toEqual([
        ice.face,
        ice.face,
        ice.shade,
      ]);
      expect(pixels[tip].slice(x, x + 3)).toEqual([
        platform.face,
        ice.face,
        platform.face,
      ]);
      expect(pixels[tip + 1][x + 1]).toBe(platform.face);
    },
  );

  it('shows the platform under the ice: its face, its lit left edge and its dark bottom and right edges', () => {
    expect(pixels[8][50]).toBe(platform.face);
    expect(pixels[8][0]).toBe(platform.top);
    expect(new Set(pixels[9])).toEqual(new Set([platform.shadow]));
    expect(pixels[6][99]).toBe(platform.shadow);
  });
});

describe('the ice platform sprite', () => {
  it('draws the platform with its top left corner at its position, rounded to whole art pixels: (51.4, 200.6) to (51, 201)', () => {
    const sprite: PlatformSprite = createIcePlatformSprite(givenTheme());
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
