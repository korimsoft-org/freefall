import type { Theme } from '../theme/theme';
import type { ExplosionShape } from '../renderer/board-visitor';
import type { PixelGrid } from '../pixel-art/pixel-art';
import { gridSprite } from '../pixel-art/sprite-canvas';
import { drawImageAt } from '../pixel-art/art-pixels';
import { CHUNK_SHAPES } from './explosion-chunk-shapes';

export class ExplosionSprite {
    readonly variants: HTMLCanvasElement[];

    constructor(variants: HTMLCanvasElement[]) {
        this.variants = variants;
    }

    draw(ctx: CanvasRenderingContext2D, explosion: ExplosionShape): void {
        ctx.globalAlpha = explosion.alpha;
        for (const { position, variant } of explosion.chunks) {
            drawImageAt(ctx, this.variants[variant], position);
        }
        ctx.globalAlpha = 1;
    }
}

export function createExplosionSprite(theme: Theme): ExplosionSprite {
    const grids: PixelGrid[] = CHUNK_SHAPES.map(shape => shape.map(row => row.map(pixel => pixel === null ? null : theme.explosion[pixel])));
    return new ExplosionSprite(grids.map(gridSprite));
}
