import {
  createFloatingTextSprite,
  FloatingTextSprite,
  outlinedTextGrid,
  type FloatingTextColors,
} from './floating-text-sprite';
import {contextOf} from '../canvas/canvas';
import type {Theme} from '../theme/theme';
import {
  givenABoardCanvas,
  givenTheme,
  pixelAt,
  pixelsOf,
} from '../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';

const COLORS: FloatingTextColors = {face: '#f107e1', outline: '#f107e2'};
const F: string = COLORS.face;
const O: string = COLORS.outline;
const _: string = 'transparent';

describe('outlinedTextGrid', () => {
  it('paints the text in the face colour inside a 1 px outline that also covers the corners', () => {
    const grid: (string | null)[][] = outlinedTextGrid('.', COLORS);

    expect(grid).toEqual([
      ...Array(6).fill([null, null, null]),
      [O, O, O],
      [O, F, O],
      [O, O, O],
    ]);
  });
});

describe('FloatingTextSprite', () => {
  it('draws a text once and keeps it: "+500" is 23 × 7 art pixels, 25 × 9 with its outline', () => {
    const sprite: FloatingTextSprite = new FloatingTextSprite(COLORS);

    const image: HTMLCanvasElement = sprite.imageOf('+500');

    expect([image.width, image.height]).toEqual([25, 9]);
    expect(sprite.imageOf('+500')).toBe(image);
  });

  it('draws the text centred over its position and resting on it: "." (3 × 3 with outline) at (10.4, 20.6) covers (9..11, 18..20)', () => {
    const board: HTMLCanvasElement = givenABoardCanvas();

    new FloatingTextSprite(COLORS).draw(contextOf(board), {
      text: '.',
      position: aPoint(10.4, 20.6),
      alpha: 1,
    });

    expect(
      pixelsOf(board)
        .slice(17, 22)
        .map(row => row.slice(8, 13)),
    ).toEqual([
      [_, _, _, _, _],
      [_, O, O, O, _],
      [_, O, F, O, _],
      [_, O, O, O, _],
      [_, _, _, _, _],
    ]);
  });

  it("draws at the text's alpha, half see-through for 0.5, and leaves the alpha at 1 for what is drawn next", () => {
    const board: HTMLCanvasElement = givenABoardCanvas();
    const ctx: CanvasRenderingContext2D = contextOf(board);

    new FloatingTextSprite({face: '#ff0000', outline: '#ff0000'}).draw(ctx, {
      text: '.',
      position: aPoint(10, 20),
      alpha: 0.5,
    });

    expect(pixelAt(board, aPoint(10, 19))).toBe('rgba(255, 0, 0, 0.5)');
    expect(ctx.globalAlpha).toBe(1);
  });
});

describe('createFloatingTextSprite', () => {
  it("paints the text in the theme's floating text colours", () => {
    const theme: Theme = givenTheme();

    const image: HTMLCanvasElement =
      createFloatingTextSprite(theme).imageOf('.');

    expect(pixelsOf(image).slice(6)).toEqual([
      [
        theme.floatingText.outline,
        theme.floatingText.outline,
        theme.floatingText.outline,
      ],
      [
        theme.floatingText.outline,
        theme.floatingText.face,
        theme.floatingText.outline,
      ],
      [
        theme.floatingText.outline,
        theme.floatingText.outline,
        theme.floatingText.outline,
      ],
    ]);
  });
});
