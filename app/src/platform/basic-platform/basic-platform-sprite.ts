import type { Theme } from '../../theme/theme';
import type { PlatformShape } from '../../renderer/board-visitor';
import { paintRects } from '../../canvas/canvas';
import { ART_PIXEL } from '../../pixel-art/pixel-art';
import { BoardSprite, sprite } from '../../pixel-art/sprite-canvas';
import { BASIC_PLATFORM_HEIGHT, BASIC_PLATFORM_WIDTH } from './basic-platform';

export class BasicPlatformSprite extends BoardSprite {
    draw(ctx: CanvasRenderingContext2D, platform: PlatformShape): void {
        this.drawAt(ctx, platform.position);
    }
}

export function createBasicPlatformSprite(theme: Theme): BasicPlatformSprite {
    const w = BASIC_PLATFORM_WIDTH / ART_PIXEL;
    const h = BASIC_PLATFORM_HEIGHT / ART_PIXEL;
    const { face, top, shadow, glint } = theme.platform;
    return new BasicPlatformSprite(sprite(w, h, ctx => paintRects(ctx, [
        { position: { x: 0, y: 0 }, w, h, color: face },
        { position: { x: 0, y: 0 }, w, h: 1, color: top },
        { position: { x: 0, y: 0 }, w: 1, h, color: top },
        { position: { x: 0, y: h - 1 }, w, h: 1, color: shadow },
        { position: { x: w - 1, y: 0 }, w: 1, h, color: shadow },
        { position: { x: 1, y: 1 }, w: Math.max(1, Math.floor(w / 6)), h: 1, color: glint },
    ])));
}
