import type { Theme } from '../../theme/theme';
import type { GlassPlatformShape } from '../../renderer/board-visitor';
import type { ColoredRect } from '../../pixel-art/colored-rect';
import { paintRects } from '../../canvas/canvas';
import { ddaLine } from '../../pixel-art/pixel-art';
import { sprite } from '../../pixel-art/sprite-canvas';
import { drawImageAt } from '../../pixel-art/art-pixels';
import { PLATFORM_HEIGHT, PLATFORM_WIDTH } from '../platform';
import { GLASS_CRACKS, GLASS_SHINES } from './glass-cracks';
import { aPoint } from '../../geometry/point';

export class GlassPlatformSprite {
    // One frame per crack stage, the intact pane first.
    readonly frames: HTMLCanvasElement[];

    constructor(frames: HTMLCanvasElement[]) {
        this.frames = frames;
    }

    draw(ctx: CanvasRenderingContext2D, platform: GlassPlatformShape): void {
        drawImageAt(ctx, this.frames[platform.crackStage], platform.position);
    }
}

export function createGlassPlatformSprite(theme: Theme): GlassPlatformSprite {
    const w: number = PLATFORM_WIDTH;
    const h: number = PLATFORM_HEIGHT;
    const { face, edge, shine, crack } = theme.glass;
    const pane: ColoredRect[] = [
        { position: aPoint(0, 0), w, h, color: face },
        { position: aPoint(0, 0), w, h: 1, color: edge },
        { position: aPoint(0, h - 1), w, h: 1, color: edge },
        { position: aPoint(0, 0), w: 1, h, color: edge },
        { position: aPoint(w - 1, 0), w: 1, h, color: edge },
        ...GLASS_SHINES.flatMap(path => ddaLine(path, shine)),
    ];
    const frames: HTMLCanvasElement[] = Array.from({ length: GLASS_CRACKS.length + 1 }, (_, stage) => {
        const cracks: ColoredRect[] = GLASS_CRACKS.slice(0, stage).flat().flatMap(path => ddaLine(path, crack));
        return sprite(w, h, ctx => paintRects(ctx, [...pane, ...cracks]));
    });
    return new GlassPlatformSprite(frames);
}
