import {aPoint} from 'korimsoft-korimath';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import type {IconColors} from './icon-colors.ts';
import {
  StarKind,
  paintFallingBall,
  paintPlatform,
  paintStars,
} from './icon-scenery.ts';
import {emptyPicture, paintBands} from './picture.ts';

// Art pixels on each side: one screen pixel each in a 32 px browser tab.
export const FAVICON_SIZE = 32;

// The ball falling onto a platform.
export function faviconPixels(colors: IconColors): PixelGrid {
  const picture: PixelGrid = emptyPicture(FAVICON_SIZE);
  paintBands(picture, colors.theme.backgroundBands);
  paintStars(
    picture,
    [
      {at: aPoint(4, 5), kind: StarKind.Bright},
      {at: aPoint(27, 14), kind: StarKind.Near},
      {at: aPoint(26, 3), kind: StarKind.Far},
      {at: aPoint(3, 17), kind: StarKind.Far},
    ],
    colors.theme.star,
  );
  paintFallingBall(
    picture,
    {at: aPoint(11, 12), diameter: 10, ghostSpacing: 5},
    colors,
  );
  paintPlatform(picture, {position: aPoint(5, 24), w: 22, h: 4}, colors);
  return picture;
}
