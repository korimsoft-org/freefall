import {aPoint} from 'korimsoft-korimath';
import {contextOf} from '../canvas/canvas';
import {
  givenABoardCanvas,
  givenACanvasPainted,
  pixelAt,
  pixelsOf,
} from '../test/fixtures/fixtures';
import {createDebrisSprite, DebrisSprite} from './debris-sprite';

const RED: string = '#ff0000';

describe('createDebrisSprite', () => {
  it('paints each shape in the colours of its pixels, a missing pixel see-through', () => {
    const colors: Record<'hot' | 'cold', string> = {
      hot: '#ff0000',
      cold: '#0000ff',
    };

    const variants: HTMLCanvasElement[] = createDebrisSprite(
      [[['hot', null]], [['cold'], ['hot']]],
      colors,
    ).variants;

    expect(variants.map(variant => pixelsOf(variant))).toEqual([
      [['#ff0000', 'transparent']],
      [['#0000ff'], ['#ff0000']],
    ]);
  });
});

describe('DebrisSprite', () => {
  function givenOneRedVariant(): DebrisSprite {
    return new DebrisSprite([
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

  it("draws the pieces at the debris' alpha, half see-through for 0.5, and leaves the alpha at 1 for what is drawn next", () => {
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
