import type { Point, Rect } from './geometry';

export function aRect(position: Point, w: number, h: number): Rect {
    return { position, w, h };
}
