import type { Theme } from '../../theme/theme';
import type { GlassPlatformShape } from '../../renderer/board-visitor';
import type { ColoredRect } from '../../pixel-art/colored-rect';
import { paintRects } from '../../canvas/canvas';
import { ART_PIXEL, linePixels } from '../../pixel-art/pixel-art';
import { artPixels, sprite } from '../../pixel-art/sprite-canvas';
import { PLATFORM_HEIGHT, PLATFORM_WIDTH } from '../platform';
import { GLASS_CRACK_STAGES } from './glass-platform';
import { GLASS_CRACKS, GLASS_SHINES } from './glass-cracks';

export class GlassPlatformSprite {
    // One frame per crack stage, the intact pane first.
    readonly frames: HTMLCanvasElement[];

    constructor(frames: HTMLCanvasElement[]) {
        this.frames = frames;
    }

    draw(ctx: CanvasRenderingContext2D, platform: GlassPlatformShape): void {
        ctx.drawImage(this.frames[platform.crackStage], artPixels(platform.position.x), artPixels(platform.position.y));
    }
}

export function createGlassPlatformSprite(theme: Theme): GlassPlatformSprite {
    const w: number = PLATFORM_WIDTH / ART_PIXEL;
    const h: number = PLATFORM_HEIGHT / ART_PIXEL;
    const { face, edge, shine, crack } = theme.glass;
    const pane: ColoredRect[] = [
        { position: { x: 0, y: 0 }, w, h, color: face },
        { position: { x: 0, y: 0 }, w, h: 1, color: edge },
        { position: { x: 0, y: h - 1 }, w, h: 1, color: edge },
        { position: { x: 0, y: 0 }, w: 1, h, color: edge },
        { position: { x: w - 1, y: 0 }, w: 1, h, color: edge },
        ...GLASS_SHINES.flatMap(path => linePixels(path, shine)),
    ];
    const frames: HTMLCanvasElement[] = Array.from({ length: GLASS_CRACK_STAGES + 1 }, (_, stage) => {
        const cracks: ColoredRect[] = GLASS_CRACKS.slice(0, stage).flat().flatMap(path => linePixels(path, crack));
        return sprite(w, h, ctx => paintRects(ctx, [...pane, ...cracks]));
    });
    return new GlassPlatformSprite(frames);
}
