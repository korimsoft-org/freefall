import type { Theme } from '../theme/theme';
import type { PlatformShape } from '../renderer/board-visitor';
import { paintRects } from '../canvas/canvas';
import { ART_PIXEL } from '../pixel-art/pixel-art';
import { artPixels, sprite } from '../pixel-art/sprite-canvas';
import { PLATFORM_HEIGHT, PLATFORM_WIDTH } from './platform';

export class PlatformSprite {
    readonly canvas: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
    }

    draw(ctx: CanvasRenderingContext2D, platform: PlatformShape): void {
        ctx.drawImage(this.canvas, artPixels(platform.position.x), artPixels(platform.position.y));
    }
}

export function createPlatformSprite(theme: Theme): PlatformSprite {
    const w = PLATFORM_WIDTH / ART_PIXEL;
    const h = PLATFORM_HEIGHT / ART_PIXEL;
    const { face, top, shadow, glint } = theme.platform;
    return new PlatformSprite(sprite(w, h, ctx => paintRects(ctx, [
        { position: { x: 0, y: 0 }, w, h, color: face },
        { position: { x: 0, y: 0 }, w, h: 1, color: top },
        { position: { x: 0, y: 0 }, w: 1, h, color: top },
        { position: { x: 0, y: h - 1 }, w, h: 1, color: shadow },
        { position: { x: w - 1, y: 0 }, w: 1, h, color: shadow },
        { position: { x: 1, y: 1 }, w: Math.max(1, Math.floor(w / 6)), h: 1, color: glint },
    ])));
}
