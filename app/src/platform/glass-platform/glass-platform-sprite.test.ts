import {
  createGlassPlatformSprite,
  GlassPlatformSprite,
} from './glass-platform-sprite';
import {GLASS_CRACKS} from './glass-cracks';
import {contextOf} from '../../canvas/canvas';
import type {Theme} from '../../theme/theme';
import {
  givenABoardCanvas,
  givenTheme,
  pixelAt,
  pixelsOf,
  pixelsUnder,
} from '../../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';

function colorCount(canvas: HTMLCanvasElement, color: string): number {
  return pixelsOf(canvas)
    .flat()
    .filter(pixel => pixel === color).length;
}

describe('createGlassPlatformSprite', () => {
  it('paints the intact pane see-through, framed by its edge colour, with diagonal shine streaks and no cracks', () => {
    const theme: Theme = givenTheme();

    const intact: HTMLCanvasElement =
      createGlassPlatformSprite(theme).frames[0];

    const pixels: string[][] = pixelsOf(intact);
    expect(pixels[0]).toEqual(Array(100).fill(theme.glass.edge));
    expect(pixels[9]).toEqual(Array(100).fill(theme.glass.edge));
    expect(pixels.map(row => row[0])).toEqual(Array(10).fill(theme.glass.edge));
    expect(pixels.map(row => row[99])).toEqual(
      Array(10).fill(theme.glass.edge),
    );
    expect(pixels[5][50]).toBe(theme.glass.face);
    expect([pixels[8][9], pixels[2][15]]).toEqual([
      theme.glass.shine,
      theme.glass.shine,
    ]);
    expect(colorCount(intact, theme.glass.crack)).toBe(0);
  });

  it('draws one frame per crack stage, each with more crack pixels than the one before, spreading from the middle', () => {
    const theme: Theme = givenTheme();

    const frames: HTMLCanvasElement[] = createGlassPlatformSprite(theme).frames;

    const cracks: number[] = frames.map(frame =>
      colorCount(frame, theme.glass.crack),
    );
    expect(frames).toHaveLength(GLASS_CRACKS.length + 1);
    expect(
      cracks.slice(1).map((count, stage) => count > cracks[stage]),
    ).toEqual(Array(GLASS_CRACKS.length).fill(true));
    expect(pixelAt(frames[1], aPoint(50, 5))).toBe(theme.glass.crack);
    expect(pixelAt(frames[2], aPoint(8, 2))).toBe(theme.glass.face);
    expect(pixelAt(frames[3], aPoint(8, 2))).toBe(theme.glass.crack);
  });
});

describe('GlassPlatformSprite', () => {
  it("draws the frame of the platform's crack stage with its top left corner at its position, rounded to whole art pixels: (100.4, 199.6) to (100, 200)", () => {
    const sprite: GlassPlatformSprite = createGlassPlatformSprite(givenTheme());
    const board: HTMLCanvasElement = givenABoardCanvas();

    sprite.draw(contextOf(board), {
      position: aPoint(100.4, 199.6),
      crackStage: 2,
    });

    expect(pixelsUnder(board, sprite.frames[2], aPoint(100, 200))).toEqual(
      pixelsOf(sprite.frames[2]),
    );
    expect([
      pixelAt(board, aPoint(99, 200)),
      pixelAt(board, aPoint(200, 200)),
    ]).toEqual(['transparent', 'transparent']);
  });

  it("dissolves the frame of the platform's crack stage as it leaves the top: 10 px tall at -5, its 5 lower rows with every other pixel gone", () => {
    const sprite: GlassPlatformSprite = createGlassPlatformSprite(givenTheme());
    const board: HTMLCanvasElement = givenABoardCanvas();

    sprite.draw(contextOf(board), {position: aPoint(0, -5), crackStage: 2});

    expect(
      pixelsOf(board)
        .slice(0, 5)
        .map(row => row.slice(0, 100)),
    ).toEqual(
      pixelsOf(sprite.frames[2])
        .slice(5)
        .map((row, rowOnBoard) =>
          row.map((color, x) =>
            (x + rowOnBoard + 5) % 2 === 1 ? color : 'transparent',
          ),
        ),
    );
  });
});
