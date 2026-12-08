import type { Point, Vector } from '../geometry/geometry';
import type { FireColors } from '../theme/theme';
import { lengthOf, offset, scale } from '../geometry/vector';

export type FlameTracePuff = { diameter: number, heat: keyof FireColors };

export const FLAME_TRACE_TICKS = 3;
// From the one next to the ball to the far end of the trace.
export const FLAME_TRACE_PUFFS: FlameTracePuff[] = [
    { diameter: 7, heat: 'yellow' },
    { diameter: 5, heat: 'orange' },
    { diameter: 3, heat: 'red' },
    { diameter: 2, heat: 'red' },
];

// The trace starts at the ball's edge and reaches back as far as FLAME_TRACE_TICKS moves like its last one, so a faster ball trails a longer trace.
export function flameTracePuffCentres(centre: Point, radius: number, lastMove: Vector): Point[] {
    const speed: number = lengthOf(lastMove);
    if (speed === 0) {
        return [];
    }
    const backwards: Vector = scale(lastMove, -1 / speed);
    const length: number = FLAME_TRACE_TICKS * speed;
    return FLAME_TRACE_PUFFS.map((_, i) => {
        const distance: number = radius + length * (i + 1) / FLAME_TRACE_PUFFS.length;
        return offset(centre, scale(backwards, distance));
    });
}
