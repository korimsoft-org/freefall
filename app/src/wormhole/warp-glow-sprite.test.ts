import {aPoint} from 'korimsoft-korimath';
import {contextOf} from '../canvas/canvas';
import {
  givenABoardCanvas,
  givenTheme,
  pixelAt,
  pixelsOf,
} from '../test/fixtures/fixtures';
import type {Theme} from '../theme/theme';
import {aSize} from '../geometry/size';
import {createWarpGlowSprite, type WarpGlowSprite} from './warp-glow-sprite';

describe('WarpGlowSprite', () => {
  it('paints a 3 × 2 area with a 2 px halo around it: faint and glow rings outside, a core ring and the flare inside', () => {
    const theme: Theme = givenTheme();
    const {faint: F, glow: G, core: C, flare: W} = theme.wormholeGate;
    const sprite: WarpGlowSprite = createWarpGlowSprite(theme);

    const image: HTMLCanvasElement = sprite.imageOf(aSize(5, 4));

    expect(pixelsOf(image)).toEqual([
      [F, F, F, F, F, F, F, F, F],
      [F, G, G, G, G, G, G, G, F],
      [F, G, C, C, C, C, C, G, F],
      [F, G, C, W, W, W, C, G, F],
      [F, G, C, W, W, W, C, G, F],
      [F, G, C, C, C, C, C, G, F],
      [F, G, G, G, G, G, G, G, F],
      [F, F, F, F, F, F, F, F, F],
    ]);
  });

  it('keeps the image of a size it painted before', () => {
    const sprite: WarpGlowSprite = createWarpGlowSprite(givenTheme());

    const first: HTMLCanvasElement = sprite.imageOf(aSize(100, 10));

    expect(sprite.imageOf(aSize(100, 10))).toBe(first);
  });

  it('draws the halo 2 px out from the area at (40, 20) at alpha 1, nothing of one at (40, 100) at alpha 0, and leaves the alpha at 1', () => {
    const theme: Theme = givenTheme();
    const sprite: WarpGlowSprite = createWarpGlowSprite(theme);
    const canvas: HTMLCanvasElement = givenABoardCanvas();
    const ctx: CanvasRenderingContext2D = contextOf(canvas);

    sprite.draw(ctx, {position: aPoint(40, 20), size: aSize(5, 4), alpha: 1});
    sprite.draw(ctx, {position: aPoint(40, 100), size: aSize(5, 4), alpha: 0});

    expect([
      pixelAt(canvas, aPoint(38, 18)),
      pixelAt(canvas, aPoint(40, 20)),
      pixelAt(canvas, aPoint(41, 21)),
      pixelAt(canvas, aPoint(37, 18)),
      pixelAt(canvas, aPoint(40, 100)),
    ]).toEqual([
      theme.wormholeGate.faint,
      theme.wormholeGate.core,
      theme.wormholeGate.flare,
      'transparent',
      'transparent',
    ]);
    expect(ctx.globalAlpha).toBe(1);
  });
});
