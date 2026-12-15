import {createExplosionSprite, ExplosionSprite} from './explosion-sprite';
import {contextOf} from '../canvas/canvas';
import type {Theme} from '../theme/theme';
import {
  givenABoardCanvas,
  givenACanvasPainted,
  givenTheme,
  pixelAt,
  pixelsOf,
} from '../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';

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

describe('ExplosionSprite', () => {
  const RED = '#ff0000';

  function givenOneRedVariant(): ExplosionSprite {
    return new ExplosionSprite([
      givenACanvasPainted(1, 1, [
        {position: aPoint(0, 0), w: 1, h: 1, color: RED},
      ]),
    ]);
  }

  it('draws each chunk at its position, rounded to whole art pixels: (10.4, 20.6) to (10, 21)', () => {
    const board: HTMLCanvasElement = givenABoardCanvas();

    givenOneRedVariant().draw(contextOf(board), {
      chunks: [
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

  it("draws the chunks at the explosion's alpha, half see-through for 0.5, and leaves the alpha at 1 for what is drawn next", () => {
    const board: HTMLCanvasElement = givenABoardCanvas();
    const ctx: CanvasRenderingContext2D = contextOf(board);

    givenOneRedVariant().draw(ctx, {
      chunks: [{position: aPoint(10, 20), variant: 0}],
      alpha: 0.5,
    });

    expect(pixelAt(board, aPoint(10, 20))).toBe('rgba(255, 0, 0, 0.5)');
    expect(ctx.globalAlpha).toBe(1);
  });
});
