import {
  BALL_BLINK_TICKS,
  BALL_DIAMETER,
  BallSprite,
  createBallSprite,
  FIRE_FLICKER_TICKS,
} from './ball-sprite';
import {bandColors, rollingBallFrames} from './rolling-ball-pixels';
import {contextOf} from '../canvas/canvas';
import {
  givenABoardCanvas,
  givenTheme,
  pixelAt,
  pixelsOf,
  pixelsUnder,
} from '../test/fixtures/fixtures';
import type {
  BallFireShape,
  BallPassThroughShape,
} from '../renderer/board-visitor';
import type {Theme} from '../theme/theme';
import type {PixelGrid} from '../pixel-art/pixel-art';
import {aPoint, aVector} from 'korimsoft-korimath';
import type {Vector} from 'korimsoft-korimath';
import {FLAME_TRACE_PUFFS} from './flame-trace';
import {flameTraceFrames} from './flame-trace-pixels';

const NOT_PASSING_THROUGH: BallPassThroughShape = {active: false, age: 0};
const NOT_BURNING: BallFireShape = {active: false, age: 0};
const BURNING: BallFireShape = {active: true, age: 0};
const STILL: Vector = aVector(0, 0);

// Radius 10 and 16 frames per half turn: x / 10 / π × 16, rounded, is 76 at x 150 and 77 at x 151.4, so 12 and 13 past four half turns.
const ROLL_FRAME_AT_X_150 = 12;
const ROLL_FRAME_AT_X_151_4 = 13;

function transparentAround(grid: PixelGrid): string[][] {
  return grid.map(row => row.map(color => color ?? 'transparent'));
}

describe('createBallSprite', () => {
  it("paints the ball's roll frames pixel by pixel from the shaded ball and its darker band, transparent around it", () => {
    const theme: Theme = givenTheme();

    const sprite: BallSprite = createBallSprite(theme);

    expect(sprite.rolling.map(pixelsOf)).toEqual(
      rollingBallFrames(BALL_DIAMETER, {
        ball: theme.ball,
        band: bandColors(theme.ball),
      }).map(transparentAround),
    );
  });

  it("paints two burning balls' roll frames from the fireball colours, the second with the lit and dark rim colours swapped and the band unchanged", () => {
    const theme: Theme = givenTheme();
    const {rimLit, rimDark}: Theme['fireball'] = theme.fireball;
    const band: Theme['fireball'] = bandColors(theme.fireball);

    const sprite: BallSprite = createBallSprite(theme);

    expect(sprite.burning.map(frames => frames.map(pixelsOf))).toEqual(
      [
        {ball: theme.fireball, band},
        {
          ball: {...theme.fireball, rimLit: rimDark, rimDark: rimLit},
          band: {...band, rimLit: rimDark, rimDark: rimLit},
        },
      ].map(colors =>
        rollingBallFrames(BALL_DIAMETER, colors).map(transparentAround),
      ),
    );
  });

  it("paints the flame trace's puffs for each flicker frame from the flame colours", () => {
    const theme: Theme = givenTheme();

    const sprite: BallSprite = createBallSprite(theme);

    expect(sprite.trace.map(frame => frame.map(pixelsOf))).toEqual(
      flameTraceFrames(theme.flame).map(frame =>
        frame.map(grid =>
          grid.map(row => row.map(color => color ?? 'transparent')),
        ),
      ),
    );
  });
});

describe('BallSprite flame trace', () => {
  const lastPuff: number = FLAME_TRACE_PUFFS.length - 1;

  it("trails no flame behind a ball that does not burn, moving 4 down a tick from (150, 30): where a burning ball's far puff would be, at art pixel (150, 8), the board stays empty", () => {
    const sprite: BallSprite = createBallSprite(givenTheme());
    const board: HTMLCanvasElement = givenABoardCanvas();

    sprite.draw(
      contextOf(board),
      {
        position: aPoint(150, 30),
        radius: 10,
        passThrough: NOT_PASSING_THROUGH,
        fire: NOT_BURNING,
        fast: false,
      },
      aVector(0, 4),
    );

    expect(pixelAt(board, aPoint(150, 8))).toBe('transparent');
  });

  it("trails its far puff 10 + 12 above a burning ball at (150, 30) that moves 4 down a tick, at (150, 8), past the ball's top edge at 20", () => {
    const sprite: BallSprite = createBallSprite(givenTheme());
    const board: HTMLCanvasElement = givenABoardCanvas();
    const puff: HTMLCanvasElement = sprite.trace[0][lastPuff];

    sprite.draw(
      contextOf(board),
      {
        position: aPoint(150, 30),
        radius: 10,
        passThrough: NOT_PASSING_THROUGH,
        fire: BURNING,
        fast: false,
      },
      aVector(0, 4),
    );

    expect(
      pixelsUnder(
        board,
        puff,
        aPoint(150 - puff.width / 2, 8 - puff.height / 2),
      ),
    ).toEqual(pixelsOf(puff));
  });

  it('trails no flame behind a burning ball that stands still at (150, 30): the board right above its sprite, at art pixel (150, 19), stays empty', () => {
    const sprite: BallSprite = createBallSprite(givenTheme());
    const board: HTMLCanvasElement = givenABoardCanvas();

    sprite.draw(
      contextOf(board),
      {
        position: aPoint(150, 30),
        radius: 10,
        passThrough: NOT_PASSING_THROUGH,
        fire: BURNING,
        fast: false,
      },
      STILL,
    );

    expect(pixelAt(board, aPoint(150, 19))).toBe('transparent');
  });

  it(`draws the second flicker frame's puffs at fire age ${FIRE_FLICKER_TICKS}, for a ball at (150, 30) moving 4 down a tick`, () => {
    const sprite: BallSprite = createBallSprite(givenTheme());
    const board: HTMLCanvasElement = givenABoardCanvas();
    const puff: HTMLCanvasElement = sprite.trace[1][lastPuff];

    sprite.draw(
      contextOf(board),
      {
        position: aPoint(150, 30),
        radius: 10,
        passThrough: NOT_PASSING_THROUGH,
        fire: {active: true, age: FIRE_FLICKER_TICKS},
        fast: false,
      },
      aVector(0, 4),
    );

    expect(
      pixelsUnder(
        board,
        puff,
        aPoint(150 - puff.width / 2, 8 - puff.height / 2),
      ),
    ).toEqual(pixelsOf(puff));
  });

  it(`hides the trace with the ball while it blinks at pass-through age ${BALL_BLINK_TICKS}, moving 4 down a tick from (150, 30)`, () => {
    const sprite: BallSprite = createBallSprite(givenTheme());
    const board: HTMLCanvasElement = givenABoardCanvas();

    sprite.draw(
      contextOf(board),
      {
        position: aPoint(150, 30),
        radius: 10,
        passThrough: {active: true, age: BALL_BLINK_TICKS},
        fire: BURNING,
        fast: false,
      },
      aVector(0, 4),
    );

    expect(pixelAt(board, aPoint(150, 8))).toBe('transparent');
  });
});

describe('BallSprite', () => {
  it('draws the ball one radius up and left of its centre (151.4, 30.6), at the whole art pixel (141, 21), in the roll frame of its x', () => {
    const sprite = createBallSprite(givenTheme());
    const board = givenABoardCanvas();

    sprite.draw(
      contextOf(board),
      {
        position: aPoint(151.4, 30.6),
        radius: 10,
        passThrough: NOT_PASSING_THROUGH,
        fire: NOT_BURNING,
        fast: false,
      },
      STILL,
    );

    expect(
      pixelsUnder(
        board,
        sprite.rolling[ROLL_FRAME_AT_X_151_4],
        aPoint(141, 21),
      ),
    ).toEqual(pixelsOf(sprite.rolling[ROLL_FRAME_AT_X_151_4]));
  });

  it.each([
    ['drawn at the start', 0, true],
    [
      `drawn for its first ${BALL_BLINK_TICKS} ticks`,
      BALL_BLINK_TICKS - 1,
      true,
    ],
    [`hidden for the next ${BALL_BLINK_TICKS} ticks`, BALL_BLINK_TICKS, false],
    ['hidden at the end of those', 2 * BALL_BLINK_TICKS - 1, false],
    ['drawn again after them', 2 * BALL_BLINK_TICKS, true],
  ])(
    'blinks while passing through platforms: %s (age %d) → %s, at (150, 30), so its corner is at art pixel (140, 20)',
    (_case, age, drawn) => {
      const sprite: BallSprite = createBallSprite(givenTheme());
      const board: HTMLCanvasElement = givenABoardCanvas();
      const empty: string[][] = pixelsUnder(
        board,
        sprite.rolling[ROLL_FRAME_AT_X_150],
        aPoint(140, 20),
      );

      sprite.draw(
        contextOf(board),
        {
          position: aPoint(150, 30),
          radius: 10,
          passThrough: {active: true, age},
          fire: NOT_BURNING,
          fast: false,
        },
        STILL,
      );

      expect(
        pixelsUnder(
          board,
          sprite.rolling[ROLL_FRAME_AT_X_150],
          aPoint(140, 20),
        ),
      ).toEqual(drawn ? pixelsOf(sprite.rolling[ROLL_FRAME_AT_X_150]) : empty);
    },
  );

  it.each([0, BALL_BLINK_TICKS, 2 * BALL_BLINK_TICKS - 1])(
    'is drawn steadily once it no longer passes through, whatever its age: %d, at (150, 30), so its corner is at art pixel (140, 20)',
    (age: number) => {
      const sprite: BallSprite = createBallSprite(givenTheme());
      const board: HTMLCanvasElement = givenABoardCanvas();

      sprite.draw(
        contextOf(board),
        {
          position: aPoint(150, 30),
          radius: 10,
          passThrough: {active: false, age},
          fire: NOT_BURNING,
          fast: false,
        },
        STILL,
      );

      expect(
        pixelsUnder(
          board,
          sprite.rolling[ROLL_FRAME_AT_X_150],
          aPoint(140, 20),
        ),
      ).toEqual(pixelsOf(sprite.rolling[ROLL_FRAME_AT_X_150]));
    },
  );

  it.each([
    ['the first flame at the start', 0, 0],
    [
      `the first flame for its first ${FIRE_FLICKER_TICKS} ticks`,
      FIRE_FLICKER_TICKS - 1,
      0,
    ],
    [
      `the second flame for the next ${FIRE_FLICKER_TICKS}`,
      FIRE_FLICKER_TICKS,
      1,
    ],
    ['the first flame again after them', 2 * FIRE_FLICKER_TICKS, 0],
  ])(
    'draws a burning ball as %s (fire age %d → flame %d), at (150, 30), so its corner is at art pixel (140, 20)',
    (_case, age, flame) => {
      const sprite: BallSprite = createBallSprite(givenTheme());
      const board: HTMLCanvasElement = givenABoardCanvas();

      sprite.draw(
        contextOf(board),
        {
          position: aPoint(150, 30),
          radius: 10,
          passThrough: NOT_PASSING_THROUGH,
          fire: {active: true, age},
          fast: false,
        },
        STILL,
      );

      expect(
        pixelsUnder(
          board,
          sprite.burning[flame][ROLL_FRAME_AT_X_150],
          aPoint(140, 20),
        ),
      ).toEqual(pixelsOf(sprite.burning[flame][ROLL_FRAME_AT_X_150]));
    },
  );

  it(
    'still blinks while burning and passing through: hidden at pass-through age ' +
      BALL_BLINK_TICKS,
    () => {
      const sprite: BallSprite = createBallSprite(givenTheme());
      const board: HTMLCanvasElement = givenABoardCanvas();
      const empty: string[][] = pixelsUnder(
        board,
        sprite.rolling[ROLL_FRAME_AT_X_150],
        aPoint(140, 20),
      );

      sprite.draw(
        contextOf(board),
        {
          position: aPoint(150, 30),
          radius: 10,
          passThrough: {active: true, age: BALL_BLINK_TICKS},
          fire: {active: true, age: 0},
          fast: false,
        },
        STILL,
      );

      expect(
        pixelsUnder(
          board,
          sprite.rolling[ROLL_FRAME_AT_X_150],
          aPoint(140, 20),
        ),
      ).toEqual(empty);
    },
  );
});

describe('BallSprite ghosts', () => {
  const FALLING_10_A_TICK: Vector = aVector(0, 10);

  function drawABallAt150And60(
    fast: boolean,
    fire: BallFireShape,
  ): HTMLCanvasElement {
    const sprite: BallSprite = createBallSprite(givenTheme());
    const board: HTMLCanvasElement = givenABoardCanvas();
    sprite.draw(
      contextOf(board),
      {
        position: aPoint(150, 60),
        radius: 10,
        passThrough: NOT_PASSING_THROUGH,
        fire,
        fast,
      },
      FALLING_10_A_TICK,
    );
    return board;
  }

  it("trails a fast ball at (150, 60), falling 10 a tick, with its faintest ghost 30 above it: at art pixel (150, 22), row 2 of the ghost's sprite, the ball's colour at a quarter of its opacity", () => {
    const theme: Theme = givenTheme();
    const ballColour: string = pixelAt(
      createBallSprite(theme).rolling[ROLL_FRAME_AT_X_150],
      aPoint(10, 2),
    );

    const board: HTMLCanvasElement = drawABallAt150And60(true, NOT_BURNING);

    expect(
      isTheBallQuarterOpaque(pixelAt(board, aPoint(150, 22)), ballColour),
    ).toBe(true);
  });

  it('leaves the board above a ball at (150, 60), falling 10 a tick, empty at art pixel (150, 22) while it is not fast', () => {
    const board: HTMLCanvasElement = drawABallAt150And60(false, NOT_BURNING);

    expect(pixelAt(board, aPoint(150, 22))).toBe('transparent');
  });

  it('trails no ghost behind a fast burning ball at (150, 60), falling 10 a tick: its flame trace ends 10 + 30 above it, at 20, so art pixel (150, 22) shows no ball colour, only flames or nothing', () => {
    const theme: Theme = givenTheme();
    const ballColour: string = pixelAt(
      createBallSprite(theme).rolling[ROLL_FRAME_AT_X_150],
      aPoint(10, 2),
    );

    const board: HTMLCanvasElement = drawABallAt150And60(true, BURNING);

    expect(
      isTheBallQuarterOpaque(pixelAt(board, aPoint(150, 22)), ballColour),
    ).toBe(false);
  });

  it('leaves the alpha at 1 for what is drawn after a fast ball', () => {
    const sprite: BallSprite = createBallSprite(givenTheme());
    const ctx: CanvasRenderingContext2D = contextOf(givenABoardCanvas());

    sprite.draw(
      ctx,
      {
        position: aPoint(150, 60),
        radius: 10,
        passThrough: NOT_PASSING_THROUGH,
        fire: NOT_BURNING,
        fast: true,
      },
      FALLING_10_A_TICK,
    );

    expect(ctx.globalAlpha).toBe(1);
  });
});

// A quarter-opaque pixel loses precision in its colour channels, so they count as the ball's within 2.
function isTheBallQuarterOpaque(pixel: string, ballColour: string): boolean {
  const [r, g, b, alpha]: number[] = (pixel.match(/[\d.]+/g) ?? []).map(Number);
  const ball: number[] = [1, 3, 5].map(i =>
    parseInt(ballColour.slice(i, i + 2), 16),
  );
  return (
    alpha === 0.25 &&
    [r, g, b].every((channel, i) => Math.abs(channel - ball[i]) <= 2)
  );
}
