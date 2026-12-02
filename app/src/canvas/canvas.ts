import type { ColoredRect } from '../sprites/colored-rect';

export function contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
    const ctx = canvas.getContext('2d');
    if (ctx === null) {
        throw new Error('The canvas has no 2D context');
    }
    return ctx;
}

export function paintRects(ctx: CanvasRenderingContext2D, rects: ColoredRect[]): void {
    for (const { topLeftCorner: { x, y }, w, h, color } of rects) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
    }
}
