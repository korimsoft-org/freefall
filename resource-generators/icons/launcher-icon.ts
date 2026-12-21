import {aPoint} from 'korimsoft-korimath';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import type {IconColors} from './icon-colors.ts';
import {
  StarKind,
  paintFallingBall,
  paintPlatform,
  paintStars,
} from './icon-scenery.ts';
import {LETTER_F, letterShape, paintLetter} from './logo-letter.ts';
import {emptyPicture, paintBands} from './picture.ts';

// Art pixels on each side: 192 px is 3 screen pixels to each.
export const LAUNCHER_ICON_SIZE = 64;

// The F of the logo, and the ball falling beside it onto a platform. Everything that matters stays
// within the middle 80 % circle, which a launcher keeps whatever shape it cuts the icon to.
export function launcherIconPixels(colors: IconColors): PixelGrid {
  const picture: PixelGrid = emptyPicture(LAUNCHER_ICON_SIZE);
  paintBands(picture, colors.theme.backgroundBands);
  paintStars(
    picture,
    [
      {at: aPoint(50, 11), kind: StarKind.Bright},
      {at: aPoint(13, 9), kind: StarKind.Near},
      {at: aPoint(57, 24), kind: StarKind.Far},
      {at: aPoint(6, 34), kind: StarKind.Far},
      {at: aPoint(20, 55), kind: StarKind.Near},
      {at: aPoint(31, 6), kind: StarKind.Far},
      {at: aPoint(55, 46), kind: StarKind.Far},
    ],
    colors.theme.star,
  );
  paintLetter(picture, letterShape(LETTER_F, 2), aPoint(10, 16), colors);
  paintFallingBall(
    picture,
    {at: aPoint(40, 29), diameter: 11, ghostSpacing: 7},
    colors,
  );
  paintPlatform(picture, {position: aPoint(37, 42), w: 15, h: 4}, colors);
  return picture;
}
