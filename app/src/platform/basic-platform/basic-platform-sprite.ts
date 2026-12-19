import type {Theme} from '../../theme/theme';
import {paintRects} from '../../canvas/canvas';
import {sprite} from '../../pixel-art/sprite-canvas';
import {PlatformSprite} from '../platform-sprite';
import {platformBlock} from '../platform-block';
import {PLATFORM_HEIGHT, PLATFORM_WIDTH} from '../platform';
import {aPoint} from 'korimsoft-korimath';

export function createBasicPlatformSprite(theme: Theme): PlatformSprite {
  const w: number = PLATFORM_WIDTH;
  const h: number = PLATFORM_HEIGHT;
  const {top, glint}: Theme['platform'] = theme.platform;
  return new PlatformSprite(
    sprite(w, h, ctx =>
      paintRects(ctx, [
        ...platformBlock(theme.platform),
        {position: aPoint(1, 0), w: w - 2, h: 1, color: top},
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
