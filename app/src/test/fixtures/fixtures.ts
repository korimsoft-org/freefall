import {Ball, type BallConfig} from '../../ball/ball';
import type {MotionConfig} from '../../game/game-config';
import {BasicPlatform} from '../../platform/basic-platform/basic-platform';
import type {SolidMaterial} from '../../platform/solid-material';
import {BAND_COUNT, type Theme} from '../../theme/theme';
import type {Sprites} from '../../renderer/sprites';
import type {ColoredRect} from '../../pixel-art/colored-rect';
import {contextOf, paintRects} from '../../canvas/canvas';
import {BallSprite} from '../../ball/ball-sprite';
import {FLAME_TRACE_PUFFS} from '../../ball/flame-trace';
import {PlacedSprite} from '../../pixel-art/board-sprite';
import {FloatingTextSprite} from '../../floating-text/floating-text-sprite';
import {StarLayers} from '../../starfield/star-layers';
import {GlassPlatformSprite} from '../../platform/glass-platform/glass-platform-sprite';
import {PlatformSprite} from '../../platform/platform-sprite';
import {DebrisSprite} from '../../debris/debris-sprite';
import {WormholeGatesSprite} from '../../wormhole/wormhole-gates-sprite';
import {WarpGlowSprite} from '../../wormhole/warp-glow-sprite';
import {aPoint} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import type {Size} from '../../geometry/geometry';
import type {Random} from '../../chance/random';

export type {BasicPlatform, Size};

const GAME_MOTION: MotionConfig = {
  platformRiseSpeed: 150,
  gravity: 250,
  sidewaysTopSpeed: 325,
  sidewaysAcceleration: 3250,
  airFriction: 3250,
  minimalUserControlShare: 0.15,
};

export function aMotion(motion: Partial<MotionConfig>): MotionConfig {
  return {...GAME_MOTION, ...motion};
}
export const PLATFORM_SPEED_3_PER_TICK_UP = -3;

export function givenABall(
  ball: {position: Point; radius: number} & Partial<BallConfig>,
): Ball {
  return new Ball({
    gravity: 0.1,
    sideways: {
      topSpeed: 6.5,
      acceleration: 1.3,
      airFriction: 1.3,
      minimalUserControlShare: 0.15,
    },
    explodeSlowdown: 0.3,
    platformSpeed: PLATFORM_SPEED_3_PER_TICK_UP,
    shatterSpeed: 6,
    ...ball,
  });
}

export const QUARTER_BOUNCE = 0.25;

export const HALF_PIXEL_CORNER_KICK = 0.5;

export function givenAPlatform(
  platform: {position: Point; speed: number} & Partial<SolidMaterial>,
): BasicPlatform {
  return new BasicPlatform(platform.position, platform.speed, {
    friction: 0,
    bounce: QUARTER_BOUNCE,
    topSpeedShare: 1,
    cornerKick: HALF_PIXEL_CORNER_KICK,
    ...platform,
  });
}

// jsdom does not load theme.css, so the root gets test colours that are easy to tell apart.
export function givenTheme(): Theme {
  const theme: Theme = {
    backgroundBands: Array.from({length: BAND_COUNT}, (_, i) => `#00000${i}`),
    boardShade: 'rgba(0, 0, 0, 0.1)',
    ball: {
      highlight: '#ba1101',
      light: '#ba1102',
      mid: '#ba1103',
      shadow: '#ba1104',
      rimLit: '#ba1105',
      rimDark: '#ba1106',
    },
    fireball: {
      highlight: '#f1eb01',
      light: '#f1eb02',
      mid: '#f1eb03',
      shadow: '#f1eb04',
      rimLit: '#f1eb05',
      rimDark: '#f1eb06',
    },
    platform: {
      face: '#91a701',
      top: '#91a702',
      shadow: '#91a703',
      glint: '#91a704',
    },
    glass: {
      face: 'rgba(160, 160, 255, 0.4)',
      edge: '#91a511',
      shine: '#91a512',
      crack: '#91a513',
    },
    goo: {dark: '#600001', mid: '#600002', light: '#600003', shine: '#600004'},
    ice: {frost: '#1ce001', face: '#1ce002', shade: '#1ce003'},
    star: {far: '#57a201', near: '#57a202', bright: '#57a203', glow: '#57a204'},
    life: {
      outline: '#11fe01',
      face: '#11fe02',
      shade: '#11fe03',
      shine: '#11fe04',
    },
    flame: {
      outline: '#f1a3e1',
      red: '#f1a3e2',
      orange: '#f1a3e3',
      yellow: '#f1a3e4',
    },
    wormhole: {
      rim: '#a01e01',
      arm: '#a01e02',
      armShade: '#a01e03',
      core: '#a01e04',
    },
    wormholeGate: {
      faint: '#a01e21',
      glow: '#a01e22',
      core: '#a01e23',
      flare: '#a01e24',
    },
    explosion: {
      dark: '#e8b101',
      red: '#e8b102',
      orange: '#e8b103',
      yellow: '#e8b104',
    },
    floatingText: {face: '#f107e1', outline: '#f107e2'},
    spike: {
      base: '#5b1c01',
      light: '#5b1c02',
      shade: '#5b1c03',
      tip: '#5b1c04',
    },
    touchIcon: {face: '#70c101', shadow: '#70c102'},
  };
  const variables: Record<string, string> = {
    'board-shade': theme.boardShade,
    'ball-highlight': theme.ball.highlight,
    'ball-light': theme.ball.light,
    'ball-mid': theme.ball.mid,
    'ball-shadow': theme.ball.shadow,
    'ball-rim-lit': theme.ball.rimLit,
    'ball-rim-dark': theme.ball.rimDark,
    'fireball-highlight': theme.fireball.highlight,
    'fireball-light': theme.fireball.light,
    'fireball-mid': theme.fireball.mid,
    'fireball-shadow': theme.fireball.shadow,
    'fireball-rim-lit': theme.fireball.rimLit,
    'fireball-rim-dark': theme.fireball.rimDark,
    'platform-face': theme.platform.face,
    'platform-top': theme.platform.top,
    'platform-shadow': theme.platform.shadow,
    'platform-glint': theme.platform.glint,
    'glass-face': theme.glass.face,
    'glass-edge': theme.glass.edge,
    'glass-shine': theme.glass.shine,
    'glass-crack': theme.glass.crack,
    'floating-text-face': theme.floatingText.face,
    'floating-text-outline': theme.floatingText.outline,
    'goo-dark': theme.goo.dark,
    'goo-mid': theme.goo.mid,
    'goo-light': theme.goo.light,
    'goo-shine': theme.goo.shine,
    'ice-frost': theme.ice.frost,
    'ice-face': theme.ice.face,
    'ice-shade': theme.ice.shade,
    'star-far': theme.star.far,
    'star-near': theme.star.near,
    'star-bright': theme.star.bright,
    'star-glow': theme.star.glow,
    'life-outline': theme.life.outline,
    'life-face': theme.life.face,
    'life-shade': theme.life.shade,
    'life-shine': theme.life.shine,
    'flame-outline': theme.flame.outline,
    'flame-red': theme.flame.red,
    'flame-orange': theme.flame.orange,
    'flame-yellow': theme.flame.yellow,
    'wormhole-rim': theme.wormhole.rim,
    'wormhole-arm': theme.wormhole.arm,
    'wormhole-arm-shade': theme.wormhole.armShade,
    'wormhole-core': theme.wormhole.core,
    'wormhole-gate-faint': theme.wormholeGate.faint,
    'wormhole-gate-glow': theme.wormholeGate.glow,
    'wormhole-gate-core': theme.wormholeGate.core,
    'wormhole-gate-flare': theme.wormholeGate.flare,
    'explosion-dark': theme.explosion.dark,
    'explosion-red': theme.explosion.red,
    'explosion-orange': theme.explosion.orange,
    'explosion-yellow': theme.explosion.yellow,
    'spike-base': theme.spike.base,
    'spike-light': theme.spike.light,
    'spike-shade': theme.spike.shade,
    'spike-tip': theme.spike.tip,
    'touch-icon-face': theme.touchIcon.face,
    'touch-icon-shadow': theme.touchIcon.shadow,
  };
  theme.backgroundBands.forEach((band, i) => {
    variables[`background-band-${i}`] = band;
  });
  for (const [name, value] of Object.entries(variables)) {
    document.documentElement.style.setProperty(`--color-${name}`, value);
  }
  return theme;
}

// Sprites in one plain colour each, with one star in each layer, so a test can tell where each was drawn.
export const PLAIN_SPRITE_COLORS = {
  backdrop: '#bac001',
  farStar: '#fa0001',
  nearStar: '#ea0001',
  ball: '#ba1101',
  // One colour per flame of the burning ball.
  burningBall: ['#f1eb01', '#f1eb02'],
  // One colour per flicker frame of the burning ball's flame trace.
  flameTrace: ['#f1a701', '#f1a702'],
  platform: '#91a701',
  // One colour per crack stage, the intact pane first.
  glassPlatform: ['#91a601', '#91a602', '#91a603', '#91a604'],
  // One colour per shard variant.
  glassShards: ['#5a4d01', '#5a4d02', '#5a4d03'],
  stickyPlatform: '#60a701',
  icePlatform: '#1ce011',
  life: '#11fe01',
  fireball: '#f1a3e1',
  wormhole: '#a01e11',
  // One colour per chunk variant.
  explosion: ['#e8b101', '#e8b102', '#e8b103', '#e8b104'],
  wormholeGateLine: '#a01e31',
  wormholeGateParticle: '#a01e32',
  warpGlow: '#a01e33',
  floatingText: {face: '#f107e1', outline: '#f107e2'},
};

export function givenPlainSprites(stars: {far: Point; near: Point}): Sprites {
  const colors = PLAIN_SPRITE_COLORS;
  const star = (spot: Point, color: string) =>
    givenACanvasPainted(300, 500, [{position: spot, w: 1, h: 1, color}]);
  return {
    backdrop: givenACanvasPainted(300, 500, [
      {position: aPoint(0, 0), w: 300, h: 500, color: colors.backdrop},
    ]),
    ball: new BallSprite(
      [
        givenACanvasPainted(20, 20, [
          {position: aPoint(0, 0), w: 20, h: 20, color: colors.ball},
        ]),
      ],
      colors.burningBall.map(color => [
        givenACanvasPainted(20, 20, [
          {position: aPoint(0, 0), w: 20, h: 20, color},
        ]),
      ]),
      colors.flameTrace.map(color =>
        FLAME_TRACE_PUFFS.map(({diameter}) =>
          givenACanvasPainted(diameter, diameter, [
            {position: aPoint(0, 0), w: diameter, h: diameter, color},
          ]),
        ),
      ),
    ),
    platform: new PlatformSprite(
      givenACanvasPainted(100, 10, [
        {position: aPoint(0, 0), w: 100, h: 10, color: colors.platform},
      ]),
    ),
    glassPlatform: new GlassPlatformSprite(
      colors.glassPlatform.map(color =>
        givenACanvasPainted(100, 10, [
          {position: aPoint(0, 0), w: 100, h: 10, color},
        ]),
      ),
    ),
    glassShards: new DebrisSprite(
      colors.glassShards.map(color =>
        givenACanvasPainted(2, 2, [
          {position: aPoint(0, 0), w: 2, h: 2, color},
        ]),
      ),
    ),
    stickyPlatform: new PlatformSprite(
      givenACanvasPainted(100, 10, [
        {position: aPoint(0, 0), w: 100, h: 10, color: colors.stickyPlatform},
      ]),
    ),
    icePlatform: new PlatformSprite(
      givenACanvasPainted(100, 10, [
        {position: aPoint(0, 0), w: 100, h: 10, color: colors.icePlatform},
      ]),
    ),
    life: new PlacedSprite(
      givenACanvasPainted(18, 16, [
        {position: aPoint(0, 0), w: 18, h: 16, color: colors.life},
      ]),
    ),
    fireball: new PlacedSprite(
      givenACanvasPainted(11, 15, [
        {position: aPoint(0, 0), w: 11, h: 15, color: colors.fireball},
      ]),
    ),
    wormhole: new PlacedSprite(
      givenACanvasPainted(13, 13, [
        {position: aPoint(0, 0), w: 13, h: 13, color: colors.wormhole},
      ]),
    ),
    explosion: new DebrisSprite(
      colors.explosion.map(color =>
        givenACanvasPainted(2, 2, [
          {position: aPoint(0, 0), w: 2, h: 2, color},
        ]),
      ),
    ),
    wormholeGates: new WormholeGatesSprite(
      [
        givenACanvasPainted(300, 5, [
          {
            position: aPoint(0, 0),
            w: 300,
            h: 5,
            color: colors.wormholeGateLine,
          },
        ]),
      ],
      [
        givenACanvasPainted(1, 1, [
          {
            position: aPoint(0, 0),
            w: 1,
            h: 1,
            color: colors.wormholeGateParticle,
          },
        ]),
      ],
      500,
    ),
    warpGlow: new WarpGlowSprite({
      faint: colors.warpGlow,
      glow: colors.warpGlow,
      core: colors.warpGlow,
      flare: colors.warpGlow,
    }),
    floatingText: new FloatingTextSprite(colors.floatingText),
    starLayers: new StarLayers(
      star(stars.far, colors.farStar),
      star(stars.near, colors.nearStar),
    ),
  };
}

export function givenACanvasPainted(
  width: number,
  height: number,
  rects: ColoredRect[],
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paintRects(contextOf(canvas), rects);
  return canvas;
}

// The game's canvas: one pixel per art pixel of a 300 × 500 board.
export function givenABoardCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 300;
  canvas.height = 500;
  return canvas;
}

// A pixel's colour as '#rrggbb', 'transparent', or 'rgba(r, g, b, a)' where it is partly see-through.
export function pixelAt(canvas: HTMLCanvasElement, {x, y}: Point): string {
  return colorOf(contextOf(canvas).getImageData(x, y, 1, 1).data, 0);
}

// Every pixel of the canvas, row by row.
export function pixelsOf(canvas: HTMLCanvasElement): string[][] {
  const data = contextOf(canvas).getImageData(
    0,
    0,
    canvas.width,
    canvas.height,
  ).data;
  return Array.from({length: canvas.height}, (_, y) =>
    Array.from({length: canvas.width}, (_, x) =>
      colorOf(data, 4 * (y * canvas.width + x)),
    ),
  );
}

// The pixels of the canvas under a sprite drawn with its top-left corner at the given point, and 'transparent' where the sprite is,
// so it equals pixelsOf(sprite) if the sprite was drawn there and nothing over it.
export function pixelsUnder(
  canvas: HTMLCanvasElement,
  sprite: HTMLCanvasElement,
  {x, y}: Point,
): string[][] {
  const board = pixelsOf(canvas);
  return pixelsOf(sprite).map((row, dy) =>
    row.map((color, dx) =>
      color === 'transparent'
        ? 'transparent'
        : (board[y + dy]?.[x + dx] ?? 'outside'),
    ),
  );
}

// The colour a pixel gets when one colour is painted over another.
export function paintedOver(under: string, over: string): string {
  return pixelAt(
    givenACanvasPainted(1, 1, [
      {position: aPoint(0, 0), w: 1, h: 1, color: under},
      {position: aPoint(0, 0), w: 1, h: 1, color: over},
    ]),
    aPoint(0, 0),
  );
}

function colorOf(data: Uint8ClampedArray, i: number): string {
  const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
  if (a === 0) {
    return 'transparent';
  }
  if (a < 255) {
    return `rgba(${r}, ${g}, ${b}, ${Math.round((a / 255) * 100) / 100})`;
  }
  return `#${[r, g, b].map(c => c.toString(16).padStart(2, '0')).join('')}`;
}

// The colour at a point of rects painted in order, each over the ones before it.
export function rectsColorAt(
  rects: ColoredRect[],
  {x, y}: Point,
): string | undefined {
  return rects
    .filter(
      ({position, w, h}) =>
        position.x <= x &&
        x < position.x + w &&
        position.y <= y &&
        y < position.y + h,
    )
    .at(-1)?.color;
}

// Math.random gives these numbers in order and then keeps giving the last one.
export function givenRandomNumbers(...numbers: number[]): void {
  const random = jest.spyOn(Math, 'random');
  for (const number of numbers) {
    random.mockReturnValueOnce(number);
  }
  random.mockReturnValue(numbers[numbers.length - 1]);
}

// A random source that gives these numbers in order and then keeps giving the last one, like givenRandomNumbers without touching Math.random.
export function givenRolls(...numbers: number[]): Random {
  let next = 0;
  return () => numbers[Math.min(next++, numbers.length - 1)];
}
