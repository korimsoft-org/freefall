import type {Theme} from '../../theme/theme';
import type {ColoredRect} from '../../pixel-art/colored-rect';
import type {Size} from '../../geometry/geometry';
import {paintRects} from '../../canvas/canvas';
import {sprite} from '../../pixel-art/sprite-canvas';
import {aSize} from '../../geometry/size';
import {PlatformSprite} from '../platform-sprite';
import {platformBlock} from '../platform-block';
import {PLATFORM_HEIGHT, PLATFORM_WIDTH} from '../platform';
import {aPoint} from 'korimsoft-korimath';

const GLINT_SHARE = 1 / 6;

export function createBasicPlatformSprite(theme: Theme): PlatformSprite {
  return new PlatformSprite(
    sprite(PLATFORM_WIDTH, PLATFORM_HEIGHT, ctx =>
      paintRects(
        ctx,
        basicPlatformRects(
          theme.platform,
          aSize(PLATFORM_WIDTH, PLATFORM_HEIGHT),
        ),
      ),
    ),
  );
}

// The basic platform's look, at any size, with its top left corner at (0, 0).
export function basicPlatformRects(
  colors: Theme['platform'],
  size: Size,
): ColoredRect[] {
  const {width: w} = size;
  return [
    ...platformBlock(colors, size),
    {position: aPoint(1, 0), w: w - 2, h: 1, color: colors.top},
    {
      position: aPoint(1, 1),
      w: Math.max(1, Math.floor(w * GLINT_SHARE)),
      h: 1,
      color: colors.glint,
    },
  ];
}
