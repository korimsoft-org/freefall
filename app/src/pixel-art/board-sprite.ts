import type { Point } from '../geometry/geometry';
import { drawImageAt } from './art-pixels';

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
