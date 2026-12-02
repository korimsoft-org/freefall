import type { Theme } from '../../theme/theme';
import type { LifeShape } from '../../renderer/board-visitor';
import { paintRects } from '../../canvas/canvas';
import { ART_PIXEL, gridRects } from '../../pixel-art/pixel-art';
import { BoardSprite, sprite } from '../../pixel-art/sprite-canvas';
import { heartPixels } from './heart-pixels';
import { LIFE_HEIGHT, LIFE_WIDTH } from './life';

export class LifeSprite extends BoardSprite {
    draw(ctx: CanvasRenderingContext2D, life: LifeShape): void {
        this.drawAt(ctx, life.position);
    }
}

export function createLifeSprite(theme: Theme): LifeSprite {
    return new LifeSprite(sprite(LIFE_WIDTH / ART_PIXEL, LIFE_HEIGHT / ART_PIXEL, ctx => paintRects(ctx, gridRects(heartPixels(theme)))));
}
