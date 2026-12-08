import type { Point } from '../geometry/geometry';
import { FLAME_TRACE_PUFFS, FLAME_TRACE_TICKS, flameTracePuffCentres } from './flame-trace';

describe('flameTracePuffCentres', () => {
    it('puts no puff behind a ball at (150, 30) that did not move', () => {
        const centres: Point[] = flameTracePuffCentres({ x: 150, y: 30 }, 10, { x: 0, y: 0 });

        expect(centres).toEqual([]);
    });

    it(`spreads the puffs evenly from the top edge of a ball at (150, 30), radius 10, that moved 4 down, ${FLAME_TRACE_TICKS} such moves back: at 17, 14, 11 and 8`, () => {
        const centres: Point[] = flameTracePuffCentres({ x: 150, y: 30 }, 10, { x: 0, y: 4 });

        expect(centres).toEqual([{ x: 150, y: 17 }, { x: 150, y: 14 }, { x: 150, y: 11 }, { x: 150, y: 8 }]);
    });

    it('points up and left behind a ball at (150, 30), radius 10, that moved 3 right and 4 down: the far puff 10 + 15 back, at (135, 10)', () => {
        const centres: Point[] = flameTracePuffCentres({ x: 150, y: 30 }, 10, { x: 3, y: 4 });

        expect(centres[FLAME_TRACE_PUFFS.length - 1]).toEqual({ x: 135, y: 10 });
    });

    it('trails twice as far past the edge of a ball twice as fast: the far puff 12 past it at a move of 4, 24 at a move of 8', () => {
        const slow: Point[] = flameTracePuffCentres({ x: 0, y: 100 }, 10, { x: 0, y: 4 });
        const fast: Point[] = flameTracePuffCentres({ x: 0, y: 100 }, 10, { x: 0, y: 8 });

        expect([slow[FLAME_TRACE_PUFFS.length - 1].y, fast[FLAME_TRACE_PUFFS.length - 1].y]).toEqual([100 - 10 - 12, 100 - 10 - 24]);
    });
});
