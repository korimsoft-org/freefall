import type { Theme } from '../../theme/theme';
import type { GlassShardsShape } from '../../renderer/board-visitor';
import type { PixelGrid } from '../../pixel-art/pixel-art';
import { gridSprite } from '../../pixel-art/sprite-canvas';
import { drawImageAt } from '../../pixel-art/art-pixels';
import { SHARD_SHAPES } from './glass-shard-shapes';

export class GlassShardsSprite {
    readonly variants: HTMLCanvasElement[];

    constructor(variants: HTMLCanvasElement[]) {
        this.variants = variants;
    }

    draw(ctx: CanvasRenderingContext2D, shards: GlassShardsShape): void {
        ctx.globalAlpha = shards.alpha;
        for (const { position, variant } of shards.pieces) {
            drawImageAt(ctx, this.variants[variant], position);
        }
        ctx.globalAlpha = 1;
    }
}

export function createGlassShardsSprite(theme: Theme): GlassShardsSprite {
    const grids: PixelGrid[] = SHARD_SHAPES.map(shape => shape.map(row => row.map(pixel => pixel === null ? null : theme.glass[pixel])));
    return new GlassShardsSprite(grids.map(gridSprite));
}
