import {Renderer, type ClockSharesBetweenFrames} from './renderer';
import {Starfield} from '../starfield/starfield';
import {
  givenABall,
  givenABoardCanvas,
  givenAPlatform,
  givenPlainSprites,
  pixelAt,
  pixelsOf,
  PLAIN_SPRITE_COLORS,
  PLATFORM_SPEED_3_PER_TICK_UP,
} from '../test/fixtures/fixtures';
import {contextOf} from '../canvas/canvas';
import type {Ball} from '../ball/ball';
import type {BasicPlatform} from '../platform/basic-platform/basic-platform';
import {aPoint} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import type {Rect} from '../geometry/geometry';
import {aRect} from '../geometry/rect';
import {aSize} from '../geometry/size';

const ON_A_TICK: ClockSharesBetweenFrames = {stars: 0, game: 0};
const AT_THE_NEXT_TICK: ClockSharesBetweenFrames = {stars: 0, game: 1};

const {
  backdrop: BACKDROP,
  farStar: FAR_STAR,
  nearStar: NEAR_STAR,
  ball: BALL,
  platform: PLATFORM,
  life: LIFE,
  glassPlatform: GLASS_FRAMES,
  glassShards: SHARD_VARIANTS,
  stickyPlatform: STICKY_PLATFORM,
  icePlatform: ICE_PLATFORM,
  floatingText: FLOATING_TEXT,
  fireball: FIREBALL,
  wormhole: WORMHOLE,
  wormholeGateLine: WORMHOLE_GATE_LINE,
  wormholeGateParticle: WORMHOLE_GATE_PARTICLE,
  warpGlow: WARP_GLOW,
  explosion: CHUNK_VARIANTS,
  burningBall: BURNING_BALL,
  flameTrace: FLAME_TRACE,
} = PLAIN_SPRITE_COLORS;

type Drawing = {
  board: HTMLCanvasElement;
  renderer: Renderer;
  ball: Ball;
  starfield: Starfield;
};

// The ball, radius 10, at (150, 30): its sprite covers art pixels 140 to 159 across and 20 to 39 down.
function givenARenderer(drawing: {
  stars: {far: Point; near: Point};
  platforms: BasicPlatform[];
}): Drawing {
  const sprites = givenPlainSprites(drawing.stars);
  const board = givenABoardCanvas();
  const ball = givenABall({position: aPoint(150, 30), radius: 10});
  const starfield = new Starfield(500, PLATFORM_SPEED_3_PER_TICK_UP);
  const renderer = new Renderer(board, starfield, sprites);
  renderer.show({elements: () => [ball, ...drawing.platforms]});
  return {board, renderer, ball, starfield};
}

function colorsIn(
  board: HTMLCanvasElement,
  {position: {x, y}, w, h}: Rect,
): Set<string> {
  return new Set(
    pixelsOf(board)
      .slice(y, y + h)
      .flatMap(row => row.slice(x, x + w)),
  );
}

describe('Renderer', () => {
  it('draws a frame from the back to the front: backdrop, stars, the ball, then the platforms', () => {
    // the platform's top left corner at art pixel (150, 30), over the ball's lower right quarter
    const {board, renderer} = givenARenderer({
      // the far star under the ball, the near star in the open
      stars: {far: aPoint(145, 25), near: aPoint(5, 100)},
      platforms: [givenAPlatform({position: aPoint(150, 30), speed: 0})],
    });

    renderer.draw(ON_A_TICK);

    expect(pixelAt(board, aPoint(0, 0))).toBe(BACKDROP);
    expect(pixelAt(board, aPoint(5, 100))).toBe(NEAR_STAR);
    expect(pixelAt(board, aPoint(145, 25))).toBe(BALL);
    expect(pixelAt(board, aPoint(150, 30))).toBe(PLATFORM);
    expect(pixelAt(board, aPoint(149, 30))).toBe(BALL);
  });

  it("draws at the canvas's whole number of pixels per art pixel: the ball, radius 10, at (150, 30) over canvas pixels 280 to 319 and 40 to 79 on a 600 × 1000 canvas", () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });
    board.width = 600;
    board.height = 1000;

    renderer.draw(ON_A_TICK);

    expect(colorsIn(board, aRect(aPoint(280, 40), 40, 40))).toEqual(
      new Set([BALL]),
    );
    expect([
      pixelAt(board, aPoint(279, 40)),
      pixelAt(board, aPoint(320, 79)),
    ]).toEqual([BACKDROP, BACKDROP]);
  });

  it('draws without smoothing', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });

    renderer.draw(ON_A_TICK);

    expect(contextOf(board).imageSmoothingEnabled).toBe(false);
  });

  it('draws the ball and the platforms at whole art pixels, the platform at (51.4, 498.6) from (51, 499), the last row of the board', () => {
    const {board, renderer, ball} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });

    renderer.visitBall(ball);
    renderer.visitPlatform(
      givenAPlatform({position: aPoint(100, 200), speed: 0}),
    );
    renderer.visitPlatform(
      givenAPlatform({position: aPoint(51.4, 498.6), speed: 0}),
    );

    // the ball's sprite starts one radius up and left of its centre (150, 30)
    expect(colorsIn(board, aRect(aPoint(140, 20), 20, 20))).toEqual(
      new Set([BALL]),
    );
    expect(colorsIn(board, aRect(aPoint(100, 200), 100, 10))).toEqual(
      new Set([PLATFORM]),
    );
    expect(colorsIn(board, aRect(aPoint(51, 499), 100, 1))).toEqual(
      new Set([PLATFORM]),
    );
    expect([
      pixelAt(board, aPoint(50, 499)),
      pixelAt(board, aPoint(151, 499)),
    ]).toEqual(['transparent', 'transparent']);
  });

  it('draws a heart with its top left corner at its position (41.4, 200.4), rounded to the whole art pixel (41, 200)', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });

    renderer.visitLife({
      position: aPoint(41.4, 200.4),
      previousPosition: aPoint(41.4, 200.4),
    });

    expect(colorsIn(board, aRect(aPoint(41, 200), 18, 16))).toEqual(
      new Set([LIFE]),
    );
    expect([
      pixelAt(board, aPoint(40, 200)),
      pixelAt(board, aPoint(59, 200)),
    ]).toEqual(['transparent', 'transparent']);
  });

  it('draws a floating text on its way between ticks, at its alpha: "." halfway from (10, 30) to (10, 20) rests on (10, 25)', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });
    renderer.draw({stars: 0, game: 0.5});

    renderer.visitFloatingText({
      text: '.',
      position: aPoint(10, 20),
      previousPosition: aPoint(10, 30),
      alpha: 1,
    });

    expect(pixelAt(board, aPoint(10, 23))).toBe(FLOATING_TEXT.face);
    expect(pixelAt(board, aPoint(10, 24))).toBe(FLOATING_TEXT.outline);
  });

  it('draws a glass platform in the frame of its crack stage, with its top left corner at its position (51.4, 200.4), rounded to (51, 200)', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });

    renderer.visitGlassPlatform({
      position: aPoint(51.4, 200.4),
      previousPosition: aPoint(51.4, 200.4),
      crackStage: 2,
    });

    expect(colorsIn(board, aRect(aPoint(51, 200), 100, 10))).toEqual(
      new Set([GLASS_FRAMES[2]]),
    );
    expect([
      pixelAt(board, aPoint(50, 200)),
      pixelAt(board, aPoint(151, 200)),
    ]).toEqual(['transparent', 'transparent']);
  });

  it('draws a sticky platform with its top left corner at its position (51.4, 200.4), rounded to (51, 200)', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });

    renderer.visitStickyPlatform({
      position: aPoint(51.4, 200.4),
      previousPosition: aPoint(51.4, 200.4),
    });

    expect(colorsIn(board, aRect(aPoint(51, 200), 100, 10))).toEqual(
      new Set([STICKY_PLATFORM]),
    );
    expect([
      pixelAt(board, aPoint(50, 200)),
      pixelAt(board, aPoint(151, 200)),
    ]).toEqual(['transparent', 'transparent']);
  });

  it('draws an ice platform with its top left corner at its position (51.4, 200.4), rounded to (51, 200)', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });

    renderer.visitIcePlatform({
      position: aPoint(51.4, 200.4),
      previousPosition: aPoint(51.4, 200.4),
    });

    expect(colorsIn(board, aRect(aPoint(51, 200), 100, 10))).toEqual(
      new Set([ICE_PLATFORM]),
    );
    expect([
      pixelAt(board, aPoint(50, 200)),
      pixelAt(board, aPoint(151, 200)),
    ]).toEqual(['transparent', 'transparent']);
  });

  it('draws each glass shard in its variant at its position', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });

    renderer.visitGlassShards({
      pieces: [
        {
          position: aPoint(10, 20),
          previousPosition: aPoint(10, 20),
          variant: 0,
        },
        {
          position: aPoint(30, 40),
          previousPosition: aPoint(30, 40),
          variant: 2,
        },
      ],
      alpha: 1,
    });

    expect([
      pixelAt(board, aPoint(10, 20)),
      pixelAt(board, aPoint(30, 40)),
    ]).toEqual([SHARD_VARIANTS[0], SHARD_VARIANTS[2]]);
  });

  it('draws a fireball with its top left corner at its position (41.4, 200.4), rounded to the whole art pixel (41, 200)', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });

    renderer.visitFireball({
      position: aPoint(41.4, 200.4),
      previousPosition: aPoint(41.4, 200.4),
    });

    expect(colorsIn(board, aRect(aPoint(41, 200), 11, 15))).toEqual(
      new Set([FIREBALL]),
    );
    expect([
      pixelAt(board, aPoint(40, 200)),
      pixelAt(board, aPoint(52, 200)),
    ]).toEqual(['transparent', 'transparent']);
  });

  it('draws the wormhole gates along the top and the bottom edge, and a particle a quarter of the way from (100, 200) to (100, 204) at the next frame a quarter between ticks: at (100, 201)', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });
    renderer.draw({stars: 0, game: 0.25});

    renderer.visitWormholeGates({
      age: 0,
      particles: [
        {
          position: aPoint(100, 204),
          previousPosition: aPoint(100, 200),
          variant: 0,
          alpha: 1,
        },
      ],
    });

    expect([
      pixelAt(board, aPoint(150, 0)),
      pixelAt(board, aPoint(150, 499)),
      pixelAt(board, aPoint(100, 201)),
    ]).toEqual([
      WORMHOLE_GATE_LINE,
      WORMHOLE_GATE_LINE,
      WORMHOLE_GATE_PARTICLE,
    ]);
  });

  it('draws a warp glow of a 100 × 10 platform halfway from y 206 to y 200 at y 203, its halo 2 px out from it', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });
    renderer.draw({stars: 0, game: 0.5});

    renderer.visitWarpGlow({
      position: aPoint(40, 200),
      previousPosition: aPoint(40, 206),
      size: aSize(100, 10),
      alpha: 1,
    });

    expect([
      pixelAt(board, aPoint(38, 201)),
      pixelAt(board, aPoint(141, 214)),
    ]).toEqual([WARP_GLOW, WARP_GLOW]);
  });

  it('draws a wormhole with its top left corner at its position (61.6, 120.4), rounded to the whole art pixel (62, 120)', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });

    renderer.visitWormhole({
      position: aPoint(61.6, 120.4),
      previousPosition: aPoint(61.6, 120.4),
    });

    expect(colorsIn(board, aRect(aPoint(62, 120), 13, 13))).toEqual(
      new Set([WORMHOLE]),
    );
    expect([
      pixelAt(board, aPoint(61, 120)),
      pixelAt(board, aPoint(75, 120)),
    ]).toEqual(['transparent', 'transparent']);
  });

  it('draws each explosion chunk in its variant on its way between ticks: halfway from (10, 30) to (10, 20) is (10, 25)', () => {
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });
    renderer.draw({stars: 0, game: 0.5});

    renderer.visitExplosion({
      pieces: [
        {
          position: aPoint(10, 20),
          previousPosition: aPoint(10, 30),
          variant: 1,
        },
        {
          position: aPoint(50, 60),
          previousPosition: aPoint(50, 60),
          variant: 3,
        },
      ],
      alpha: 1,
    });

    expect([
      pixelAt(board, aPoint(10, 25)),
      pixelAt(board, aPoint(50, 60)),
    ]).toEqual([CHUNK_VARIANTS[1], CHUNK_VARIANTS[3]]);
  });

  it('draws a burning ball in its first flame at the start of its fire', () => {
    const {board, renderer, ball} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });
    ball.fire.start(10);

    renderer.draw(ON_A_TICK);

    expect(colorsIn(board, aRect(aPoint(140, 20), 20, 20))).toEqual(
      new Set([BURNING_BALL[0]]),
    );
  });

  it('trails the flame behind a burning ball that moved from (150, 30) to (150, 34), drawn at (150, 34): its far puff, 10 + 12 above, shows at art pixel (150, 12)', () => {
    const {board, renderer, ball} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });
    ball.fire.start(10);
    ball.position = aPoint(150, 34);

    renderer.draw(AT_THE_NEXT_TICK);

    expect(pixelAt(board, aPoint(150, 12))).toBe(FLAME_TRACE[0]);
  });

  it('trails no flame behind a ball that does not burn, moved from (150, 30) to (150, 34), drawn at (150, 34): the backdrop at art pixel (150, 12)', () => {
    const {board, renderer, ball} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });
    ball.position = aPoint(150, 34);

    renderer.draw(AT_THE_NEXT_TICK);

    expect(pixelAt(board, aPoint(150, 12))).toBe(BACKDROP);
  });

  it("draws each star layer twice, one copy right below the other, at the layer's scroll offset", () => {
    const {board, renderer, starfield} = givenARenderer({
      stars: {far: aPoint(72, 12), near: aPoint(5, 100)},
      platforms: [],
    });
    starfield.far = -100;
    starfield.near = -301.4;

    renderer.draw(ON_A_TICK);

    // the far star (72, 12) 100 art pixels up and again 500 below that
    expect(pixelAt(board, aPoint(72, 12 - 100 + 500))).toBe(FAR_STAR);
    // -301.4 rounds to -301: the near star (5, 100) goes over the top, its copy shows at 299
    expect(pixelAt(board, aPoint(5, 100 - 301 + 500))).toBe(NEAR_STAR);
    expect(pixelAt(board, aPoint(5, 100))).toBe(BACKDROP);
  });

  it('draws the ball where it is at the time of each frame', () => {
    const {board, renderer, ball} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });
    renderer.draw(ON_A_TICK);

    ball.position.x = 170;
    ball.previousPosition.x = 170;
    renderer.draw(ON_A_TICK);

    expect([
      pixelAt(board, aPoint(140, 20)),
      pixelAt(board, aPoint(160, 20)),
    ]).toEqual([BACKDROP, BALL]);
  });

  it('draws only the backdrop and the stars once the game is cleared, and goes on drawing them', () => {
    const {board, renderer, starfield} = givenARenderer({
      stars: {far: aPoint(72, 12), near: aPoint(5, 100)},
      platforms: [givenAPlatform({position: aPoint(200, 200), speed: 0})],
    });
    renderer.draw(ON_A_TICK);

    renderer.clear();
    starfield.near = -100;
    renderer.draw(ON_A_TICK);

    expect(colorsIn(board, aRect(aPoint(0, 0), 300, 500))).toEqual(
      new Set([BACKDROP, FAR_STAR, NEAR_STAR]),
    );
    // the near star (5, 100) has risen 100 art pixels
    expect(pixelAt(board, aPoint(5, 0))).toBe(NEAR_STAR);
  });

  it('draws the ball and the platforms of the game it is shown', () => {
    const sprites = givenPlainSprites({far: aPoint(0, 0), near: aPoint(1, 0)});
    const board = givenABoardCanvas();
    const renderer = new Renderer(
      board,
      new Starfield(500, PLATFORM_SPEED_3_PER_TICK_UP),
      sprites,
    );
    renderer.draw(ON_A_TICK);
    expect(colorsIn(board, aRect(aPoint(0, 0), 300, 500))).toEqual(
      new Set([BACKDROP, FAR_STAR, NEAR_STAR]),
    );

    const ball = givenABall({position: aPoint(150, 30), radius: 10});
    const platform = givenAPlatform({position: aPoint(100, 200), speed: 0});
    renderer.show({elements: () => [ball, platform]});
    renderer.draw(ON_A_TICK);

    expect([
      pixelAt(board, aPoint(145, 25)),
      pixelAt(board, aPoint(100, 200)),
    ]).toEqual([BALL, PLATFORM]);
  });

  it('draws a platform part of the way from where it was to where it is: halfway from y 206 to y 200 is y 203', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 206),
      speed: -6,
    });
    platform.move();
    const {board, renderer} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [platform],
    });

    renderer.draw({stars: 0, game: 0.5});

    expect(colorsIn(board, aRect(aPoint(100, 203), 100, 10))).toEqual(
      new Set([PLATFORM]),
    );
    expect([
      pixelAt(board, aPoint(100, 202)),
      pixelAt(board, aPoint(100, 213)),
    ]).toEqual([BACKDROP, BACKDROP]);
  });

  it('draws the ball part of the way from where it was, rounded to whole art pixels: a quarter of the way from x 150 to x 162 is x 153', () => {
    const {board, renderer, ball} = givenARenderer({
      stars: {far: aPoint(0, 0), near: aPoint(1, 0)},
      platforms: [],
    });
    ball.position = aPoint(162, 30);

    renderer.draw({stars: 0, game: 0.25});

    // the ball's sprite starts one radius left of its centre: art pixels 143 to 162
    expect(colorsIn(board, aRect(aPoint(143, 20), 20, 20))).toEqual(
      new Set([BALL]),
    );
    expect([
      pixelAt(board, aPoint(142, 30)),
      pixelAt(board, aPoint(163, 30)),
    ]).toEqual([BACKDROP, BACKDROP]);
  });

  it('draws the stars part of the way to their next move: halfway to a near layer move of 0.45 × 6 = 2.7 is 1.35, rounded to 1 art pixel up', () => {
    const sprites = givenPlainSprites({
      far: aPoint(0, 0),
      near: aPoint(5, 100),
    });
    const board: HTMLCanvasElement = givenABoardCanvas();
    const renderer: Renderer = new Renderer(
      board,
      new Starfield(500, -6),
      sprites,
    );

    renderer.draw({stars: 0.5, game: 0});

    expect([
      pixelAt(board, aPoint(5, 99)),
      pixelAt(board, aPoint(5, 100)),
    ]).toEqual([NEAR_STAR, BACKDROP]);
  });
});
