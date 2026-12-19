import type {Theme} from '../../theme/theme';
import {paintRects} from '../../canvas/canvas';
import {sprite} from '../../pixel-art/sprite-canvas';
import {PlatformSprite} from '../platform-sprite';
import {PLATFORM_HEIGHT, PLATFORM_WIDTH} from '../platform';
import {aPoint} from 'korimsoft-korimath';

export function createBasicPlatformSprite(theme: Theme): PlatformSprite {
  const w: number = PLATFORM_WIDTH;
  const h: number = PLATFORM_HEIGHT;
  const {face, top, shadow, glint}: Theme['platform'] = theme.platform;
  return new PlatformSprite(
    sprite(w, h, ctx =>
      paintRects(ctx, [
        {position: aPoint(0, 0), w, h, color: face},
        {position: aPoint(0, 0), w, h: 1, color: top},
        {position: aPoint(0, 0), w: 1, h, color: top},
        {position: aPoint(0, h - 1), w, h: 1, color: shadow},
        {position: aPoint(w - 1, 0), w: 1, h, color: shadow},
        {
          position: aPoint(1, 1),
          w: Math.max(1, Math.floor(w / 6)),
          h: 1,
          color: glint,
        },
      ]),
    ),
  );
}
