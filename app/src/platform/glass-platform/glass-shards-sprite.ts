import type { Theme } from '../../theme/theme';
import type { GlassShardsShape } from '../../renderer/board-visitor';
import { paintRects } from '../../canvas/canvas';
import { gridRects } from '../../pixel-art/pixel-art';
import { artPixels, sprite } from '../../pixel-art/sprite-canvas';

export class GlassShardsSprite {
    readonly variants: HTMLCanvasElement[];

    constructor(variants: HTMLCanvasElement[]) {
        this.variants = variants;
    }

    draw(ctx: CanvasRenderingContext2D, shards: GlassShardsShape): void {
        ctx.globalAlpha = shards.alpha;
        for (const { position, variant } of shards.pieces) {
            ctx.drawImage(this.variants[variant], artPixels(position.x), artPixels(position.y));
        }
        ctx.globalAlpha = 1;
    }
}

export function createGlassShardsSprite(theme: Theme): GlassShardsSprite {
    const { edge: e, shine: s } = theme.glass;
    const grids: (string | null)[][][] = [
        [[s, e], [e, e]],
        [[s, e, e]],
        [[s, null], [e, e], [null, e]],
    ];
    return new GlassShardsSprite(grids.map(grid => sprite(grid[0].length, grid.length, ctx => paintRects(ctx, gridRects(grid)))));
}
