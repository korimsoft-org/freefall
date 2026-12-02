import type { Point } from '../geometry/geometry';
import { contextOf } from '../canvas/canvas';
import { ART_PIXEL } from './pixel-art';

export function sprite(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    paint(contextOf(canvas));
    return canvas;
}

export function artPixels(units: number): number {
    return Math.round(units / ART_PIXEL);
}

export class BoardSprite {
    readonly canvas: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
    }

    protected drawAt(ctx: CanvasRenderingContext2D, topLeft: Point): void {
        ctx.drawImage(this.canvas, artPixels(topLeft.x), artPixels(topLeft.y));
    }
}
