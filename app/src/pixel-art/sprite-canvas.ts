import type { Point } from '../geometry/geometry';
import { contextOf, paintRects } from '../canvas/canvas';
import { gridRects, type PixelGrid } from './pixel-art';

export function sprite(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    paint(contextOf(canvas));
    return canvas;
}

export function gridSprite(grid: PixelGrid): HTMLCanvasElement {
    return sprite(grid[0].length, grid.length, ctx => paintRects(ctx, gridRects(grid)));
}

export function artPixels(units: number): number {
    return Math.round(units);
}

export function drawImageAt(ctx: CanvasRenderingContext2D, image: HTMLCanvasElement, topLeft: Point): void {
    ctx.drawImage(image, artPixels(topLeft.x), artPixels(topLeft.y));
}

export class BoardSprite {
    readonly canvas: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
    }

    protected drawAt(ctx: CanvasRenderingContext2D, topLeft: Point): void {
        drawImageAt(ctx, this.canvas, topLeft);
    }
}

export class PlacedSprite extends BoardSprite {
    draw(ctx: CanvasRenderingContext2D, shape: { position: Point }): void {
        this.drawAt(ctx, shape.position);
    }
}
