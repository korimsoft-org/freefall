import type { FireColors } from '../theme/theme';
import type { PixelGrid } from '../pixel-art/pixel-art';
import { FLAME_TRACE_PUFFS } from './flame-trace';

export function puffPixels(diameter: number, color: string): PixelGrid {
    const r: number = diameter / 2;
    return Array.from({ length: diameter }, (_, y) => Array.from({ length: diameter }, (_, x) =>
        Math.hypot(x + 0.5 - r, y + 0.5 - r) > r ? null : color));
}

// The second frame swaps yellow and orange, so the trace flickers like the burning ball.
export function flameTraceFrames(flame: FireColors): PixelGrid[][] {
    const flickered: FireColors = { ...flame, yellow: flame.orange, orange: flame.yellow };
    return [flame, flickered].map(colors => FLAME_TRACE_PUFFS.map(puff => puffPixels(puff.diameter, colors[puff.heat])));
}
