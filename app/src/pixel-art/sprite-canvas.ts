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
