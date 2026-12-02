import type { Size } from '../geometry/geometry';
import type { Theme } from '../theme/theme';
import { paintRects } from '../canvas/canvas';
import { sprite } from '../pixel-art/sprite-canvas';
import { ditheredBands } from './dithered-bands';

export function createBackdrop(theme: Theme, boardArt: Size): HTMLCanvasElement {
    const { width, height } = boardArt;
    return sprite(width, height, ctx => {
        paintRects(ctx, ditheredBands(width, height, theme));
        ctx.fillStyle = theme.boardShade;
        ctx.fillRect(0, 0, width, height);
    });
}
