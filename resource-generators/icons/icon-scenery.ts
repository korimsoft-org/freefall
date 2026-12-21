import type {Point} from 'korimsoft-korimath';
import {aPoint, offset} from 'korimsoft-korimath';
import type {Theme} from '../../app/src/theme/theme.ts';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import {ballPixels} from '../../app/src/ball/ball-pixels.ts';
import {basicPlatformRects} from '../../app/src/platform/basic-platform/basic-platform-sprite.ts';
import {aSize} from '../../app/src/geometry/size.ts';
import type {Rect} from '../../app/src/geometry/geometry.ts';
import type {IconColors} from './icon-colors.ts';
import {
  SIDES,
  ditherOf,
  outlineOf,
  paintGridAt,
  paintPixel,
  paintRectsAt,
} from './picture.ts';

export const StarKind = {
  Far: 'far',
  Near: 'near',
  Bright: 'bright',
} as const;
export type StarKind = (typeof StarKind)[keyof typeof StarKind];

export type IconStar = {at: Point; kind: StarKind};

// Stars like the starfield's: a bright one glows on its four sides.
export function paintStars(
  picture: PixelGrid,
  stars: IconStar[],
  colors: Theme['star'],
): void {
  for (const {at, kind} of stars) {
    paintPixel(picture, at, colors[kind]);
    if (kind === StarKind.Bright) {
      for (const side of SIDES) {
        paintPixel(picture, offset(at, side), colors.glow);
      }
    }
  }
}

export type FallingBall = {
  // The top left corner of the ball's square.
  at: Point;
  diameter: number;
  // How far above each other the ball and its ghost copies are drawn.
  ghostSpacing: number;
};

// The game's ball, outlined so it stands out at a launcher's size, under its fading ghost copies.
export function paintFallingBall(
  picture: PixelGrid,
  {at, diameter, ghostSpacing}: FallingBall,
  colors: IconColors,
): void {
  const ball: PixelGrid = ballPixels(diameter, colors.theme.ball);
  colors.ghosts.forEach((color, i) => {
    const above: number = (colors.ghosts.length - i) * ghostSpacing;
    paintGridAt(picture, ditherOf(ball, color), aPoint(at.x, at.y - above));
  });
  paintGridAt(
    picture,
    outlineOf(ball, SIDES, colors.outline),
    aPoint(at.x - 1, at.y - 1),
  );
  paintGridAt(picture, ball, at);
}

// The game's basic platform, outlined like the ball.
export function paintPlatform(
  picture: PixelGrid,
  {position, w, h}: Rect,
  colors: IconColors,
): void {
  paintRectsAt(
    picture,
    [
      {position: aPoint(-1, -1), w: w + 2, h: h + 2, color: colors.outline},
      ...basicPlatformRects(colors.theme.platform, aSize(w, h)),
    ],
    position,
  );
}
