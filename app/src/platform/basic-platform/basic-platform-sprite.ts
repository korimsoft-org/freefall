import type { Theme } from '../../theme/theme';
import { paintRects } from '../../canvas/canvas';
import { sprite } from '../../pixel-art/sprite-canvas';
import { PlacedSprite } from '../../pixel-art/board-sprite';
import { PLATFORM_HEIGHT, PLATFORM_WIDTH } from '../platform';

export function createBasicPlatformSprite(theme: Theme): PlacedSprite {
    const w = PLATFORM_WIDTH;
    const h = PLATFORM_HEIGHT;
    const { face, top, shadow, glint } = theme.platform;
    return new PlacedSprite(sprite(w, h, ctx => paintRects(ctx, [
        { position: { x: 0, y: 0 }, w, h, color: face },
        { position: { x: 0, y: 0 }, w, h: 1, color: top },
        { position: { x: 0, y: 0 }, w: 1, h, color: top },
        { position: { x: 0, y: h - 1 }, w, h: 1, color: shadow },
        { position: { x: w - 1, y: 0 }, w: 1, h, color: shadow },
        { position: { x: 1, y: 1 }, w: Math.max(1, Math.floor(w / 6)), h: 1, color: glint },
    ])));
}
