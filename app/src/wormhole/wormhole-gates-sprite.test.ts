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
import {
  createWormholeGatesSprite,
  PULSE_TICKS,
  type WormholeGatesSprite,
} from './wormhole-gates-sprite';

const BOARD_WIDTH = 300;
const BOARD_HEIGHT = 500;

function givenASprite(theme: Theme): WormholeGatesSprite {
  return createWormholeGatesSprite(theme, aSize(BOARD_WIDTH, BOARD_HEIGHT));
}

describe('createWormholeGatesSprite', () => {
  it('paints two frames of the line across the 300 px board, 5 rows each: faint, glow, core, glow, faint; then glow, core, flare, core, glow', () => {
    const theme: Theme = givenTheme();
    const {faint: F, glow: G, core: C, flare: W} = theme.wormholeGate;

    const sprite: WormholeGatesSprite = givenASprite(theme);

    expect(
      sprite.lineFrames.map(frame => pixelsOf(frame).map(row => row[0])),
    ).toEqual([
      [F, G, C, G, F],
      [G, C, W, C, G],
    ]);
    expect(
      sprite.lineFrames.map(frame => [
        frame.width,
        new Set(pixelsOf(frame)[2]).size,
      ]),
    ).toEqual([
      [BOARD_WIDTH, 1],
      [BOARD_WIDTH, 1],
    ]);
  });

  it('paints the particles: a spark of the core colour with glowing arms, see-through in its corners, and a 2 × 2 speck of the core colour', () => {
    const theme: Theme = givenTheme();
    const {core: C, glow: G} = theme.wormholeGate;
    const _ = 'transparent';

    const sprite: WormholeGatesSprite = givenASprite(theme);

    expect(sprite.particles.map(particle => pixelsOf(particle))).toEqual([
      [
        [_, G, _],
        [G, C, G],
        [_, G, _],
      ],
      [
        [C, C],
        [C, C],
      ],
    ]);
  });
});

describe('the wormhole gates sprite', () => {
  it.each([
    {age: 0, frame: 0},
    {age: PULSE_TICKS - 1, frame: 0},
    {age: PULSE_TICKS, frame: 1},
    {age: 2 * PULSE_TICKS, frame: 0},
  ])(
    'draws line frame $frame at age $age along the top and the bottom edge of the 500 px board',
    ({age, frame}) => {
      const theme: Theme = givenTheme();
      const sprite: WormholeGatesSprite = givenASprite(theme);
      const board: HTMLCanvasElement = givenABoardCanvas();
      const middleRow: string = pixelsOf(sprite.lineFrames[frame])[2][0];

      sprite.draw(contextOf(board), {age, particles: []});

      expect([
        pixelAt(board, aPoint(150, 2)),
        pixelAt(board, aPoint(150, BOARD_HEIGHT - 3)),
        pixelAt(board, aPoint(150, 5)),
        pixelAt(board, aPoint(150, BOARD_HEIGHT - 6)),
      ]).toEqual([middleRow, middleRow, 'transparent', 'transparent']);
    },
  );

  it('draws each particle with its top left corner at its position rounded to whole art pixels, (39.4, 199.6) at (39, 200), so its middle is at (40, 201), and at its alpha, leaving the alpha at 1', () => {
    const theme: Theme = givenTheme();
    const sprite: WormholeGatesSprite = givenASprite(theme);
    const board: HTMLCanvasElement = givenABoardCanvas();
    const ctx: CanvasRenderingContext2D = contextOf(board);

    sprite.draw(ctx, {
      age: 0,
      particles: [
        {position: aPoint(39.4, 199.6), variant: 0, alpha: 1},
        {position: aPoint(79, 199), variant: 0, alpha: 0},
      ],
    });

    expect([
      pixelAt(board, aPoint(40, 201)),
      pixelAt(board, aPoint(80, 200)),
      ctx.globalAlpha,
    ]).toEqual([theme.wormholeGate.core, 'transparent', 1]);
  });
});
