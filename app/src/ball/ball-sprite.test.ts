import {
  BALL_BLINK_TICKS,
  BALL_DIAMETER,
  BallSprite,
  createBallSprite,
  FIRE_FLICKER_TICKS,
} from './ball-sprite';
import {ballPixels} from './ball-pixels';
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
import type {Vector} from '../geometry/geometry';
import {FLAME_TRACE_PUFFS} from './flame-trace';
import {flameTraceFrames} from './flame-trace-pixels';
import {aVector} from '../geometry/vector';
import {aPoint} from '../geometry/point';

const NOT_PASSING_THROUGH: BallPassThroughShape = {active: false, age: 0};
const NOT_BURNING: BallFireShape = {active: false, age: 0};
const BURNING: BallFireShape = {active: true, age: 0};
const STILL: Vector = aVector(0, 0);

describe('createBallSprite', () => {
  it('paints the ball pixel by pixel from the shaded ball, transparent around it', () => {
    const theme = givenTheme();

    const sprite = createBallSprite(theme);

    const expected = ballPixels(BALL_DIAMETER, theme.ball).map(row =>
      row.map(color => color ?? 'transparent'),
    );
    expect(pixelsOf(sprite.canvas)).toEqual(expected);
  });

  it('paints two burning balls from the fireball colours, the second with the lit and dark rim colours swapped', () => {
    const theme: Theme = givenTheme();
    const swapped: Theme['fireball'] = {
      ...theme.fireball,
      rimLit: theme.fireball.rimDark,
      rimDark: theme.fireball.rimLit,
    };

    const sprite: BallSprite = createBallSprite(theme);

    expect(sprite.burning.map(pixelsOf)).toEqual(
      [theme.fireball, swapped].map(colors =>
        ballPixels(BALL_DIAMETER, colors).map(row =>
          row.map(color => color ?? 'transparent'),
        ),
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
      },
      aVector(0, 4),
    );

    expect(pixelAt(board, aPoint(150, 8))).toBe('transparent');
  });
});

describe('BallSprite', () => {
  it('draws the ball one radius up and left of its centre (151.4, 30.6), at the whole art pixel (141, 21)', () => {
    const sprite = createBallSprite(givenTheme());
    const board = givenABoardCanvas();

    sprite.draw(
      contextOf(board),
      {
        position: aPoint(151.4, 30.6),
        radius: 10,
        passThrough: NOT_PASSING_THROUGH,
        fire: NOT_BURNING,
      },
      STILL,
    );

    expect(pixelsUnder(board, sprite.canvas, aPoint(141, 21))).toEqual(
      pixelsOf(sprite.canvas),
    );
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
        sprite.canvas,
        aPoint(140, 20),
      );

      sprite.draw(
        contextOf(board),
        {
          position: aPoint(150, 30),
          radius: 10,
          passThrough: {active: true, age},
          fire: NOT_BURNING,
        },
        STILL,
      );

      expect(pixelsUnder(board, sprite.canvas, aPoint(140, 20))).toEqual(
        drawn ? pixelsOf(sprite.canvas) : empty,
      );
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
        },
        STILL,
      );

      expect(pixelsUnder(board, sprite.canvas, aPoint(140, 20))).toEqual(
        pixelsOf(sprite.canvas),
      );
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
        },
        STILL,
      );

      expect(
        pixelsUnder(board, sprite.burning[flame], aPoint(140, 20)),
      ).toEqual(pixelsOf(sprite.burning[flame]));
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
        sprite.canvas,
        aPoint(140, 20),
      );

      sprite.draw(
        contextOf(board),
        {
          position: aPoint(150, 30),
          radius: 10,
          passThrough: {active: true, age: BALL_BLINK_TICKS},
          fire: {active: true, age: 0},
        },
        STILL,
      );

      expect(pixelsUnder(board, sprite.canvas, aPoint(140, 20))).toEqual(empty);
    },
  );
});
