import type { Theme } from '../../theme/theme';
import type { GlassShardsShape } from '../../renderer/board-visitor';
import { paintRects } from '../../canvas/canvas';
import { gridRects } from '../../pixel-art/pixel-art';
import { artPixels, sprite } from '../../pixel-art/sprite-canvas';
import { SHARD_SHAPES } from './glass-shard-shapes';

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
    const grids: (string | null)[][][] = SHARD_SHAPES.map(shape => shape.map(row => row.map(pixel => pixel === null ? null : theme.glass[pixel])));
    return new GlassShardsSprite(grids.map(grid => sprite(grid[0].length, grid.length, ctx => paintRects(ctx, gridRects(grid)))));
}
