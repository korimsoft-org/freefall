import {
  createGlassShardsSprite,
  GlassShardsSprite,
} from './glass-shards-sprite';
import {contextOf} from '../../canvas/canvas';
import type {Theme} from '../../theme/theme';
import {
  givenABoardCanvas,
  givenACanvasPainted,
  givenTheme,
  pixelAt,
  pixelsOf,
} from '../../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';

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

describe('GlassShardsSprite', () => {
  const RED: string = '#ff0000';

  function givenOneRedVariant(): GlassShardsSprite {
    return new GlassShardsSprite([
      givenACanvasPainted(1, 1, [
        {position: aPoint(0, 0), w: 1, h: 1, color: RED},
      ]),
    ]);
  }

  it('draws each piece at its position, rounded to whole art pixels: (10.4, 20.6) to (10, 21)', () => {
    const board: HTMLCanvasElement = givenABoardCanvas();

    givenOneRedVariant().draw(contextOf(board), {
      pieces: [
        {position: aPoint(10.4, 20.6), variant: 0},
        {position: aPoint(50, 60), variant: 0},
      ],
      alpha: 1,
    });

    expect([
      pixelAt(board, aPoint(10, 21)),
      pixelAt(board, aPoint(50, 60)),
    ]).toEqual([RED, RED]);
  });

  it("draws the pieces at the shards' alpha, half see-through for 0.5, and leaves the alpha at 1 for what is drawn next", () => {
    const board: HTMLCanvasElement = givenABoardCanvas();
    const ctx: CanvasRenderingContext2D = contextOf(board);

    givenOneRedVariant().draw(ctx, {
      pieces: [{position: aPoint(10, 20), variant: 0}],
      alpha: 0.5,
    });

    expect(pixelAt(board, aPoint(10, 20))).toBe('rgba(255, 0, 0, 0.5)');
    expect(ctx.globalAlpha).toBe(1);
  });
});
