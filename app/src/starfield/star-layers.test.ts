import {createStarLayers, StarLayers} from './star-layers';
import {Starfield} from './starfield';
import {contextOf} from '../canvas/canvas';
import {
  givenABoardCanvas,
  givenACanvasPainted,
  givenTheme,
  pixelAt,
  pixelsOf,
  PLATFORM_SPEED_3_PER_TICK_UP,
} from '../test/fixtures/fixtures';
import {aSize} from '../geometry/size';
import {aPoint} from 'korimsoft-korimath';

const BOARD_ART = aSize(300, 500);
const FAR_STAR = '#fa0001';
const NEAR_STAR = '#ea0001';

function colorsIn(canvas: HTMLCanvasElement): Set<string> {
  return new Set(pixelsOf(canvas).flat());
}

function paintedPixels(canvas: HTMLCanvasElement): number {
  return pixelsOf(canvas)
    .flat()
    .filter(color => color !== 'transparent').length;
}

describe('createStarLayers', () => {
  it('makes both layers one pixel per art pixel of the board it is given', () => {
    const {far, near} = createStarLayers(givenTheme(), aSize(160, 240));

    expect([
      [far.width, far.height],
      [near.width, near.height],
    ]).toEqual([
      [160, 240],
      [160, 240],
    ]);
  });

  it('puts the stars on the same spots every time, the far and the near ones in their own colours', () => {
    const theme = givenTheme();

    const {far, near} = createStarLayers(theme, BOARD_ART);
    const again = createStarLayers(theme, BOARD_ART);

    expect([pixelsOf(again.far), pixelsOf(again.near)]).toEqual([
      pixelsOf(far),
      pixelsOf(near),
    ]);
    expect(paintedPixels(far)).toBeGreaterThan(paintedPixels(near));
    expect(colorsIn(far)).toEqual(
      new Set(['transparent', theme.star.far, theme.star.near]),
    );
    expect(colorsIn(near)).toEqual(
      new Set([
        'transparent',
        theme.star.near,
        theme.star.bright,
        theme.star.glow,
      ]),
    );
  });
});

describe('StarLayers', () => {
  it("draws each layer twice, one copy right below the other, at the layer's scroll offset, the near one over the far one", () => {
    const layers = new StarLayers(
      givenACanvasPainted(300, 500, [
        {position: aPoint(72, 12), w: 1, h: 1, color: FAR_STAR},
        {position: aPoint(5, 100), w: 1, h: 1, color: FAR_STAR},
      ]),
      givenACanvasPainted(300, 500, [
        {position: aPoint(5, 200), w: 1, h: 1, color: NEAR_STAR},
      ]),
    );
    const starfield = new Starfield(500, PLATFORM_SPEED_3_PER_TICK_UP);
    starfield.far = -100;
    starfield.near = -200;
    const board = givenABoardCanvas();

    layers.draw(contextOf(board), starfield);

    // the far star (72, 12) 100 art pixels up and again 500 below that
    expect(pixelAt(board, aPoint(72, 12 - 100 + 500))).toBe(FAR_STAR);
    expect(pixelAt(board, aPoint(72, 12))).toBe('transparent');
    // the near star (5, 200) 200 up and the far star (5, 100) 100 up both reach the top row
    expect(pixelAt(board, aPoint(5, 0))).toBe(NEAR_STAR);
  });
});
