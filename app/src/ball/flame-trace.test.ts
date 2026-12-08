import type {Point} from '../geometry/geometry';
import {
  FLAME_TRACE_PUFFS,
  FLAME_TRACE_TICKS,
  flameTracePuffCentres,
} from './flame-trace';
import {aPoint} from '../geometry/point';
import {aVector} from '../geometry/vector';

describe('flameTracePuffCentres', () => {
  it('puts no puff behind a ball at (150, 30) that did not move', () => {
    const centres: Point[] = flameTracePuffCentres(
      aPoint(150, 30),
      10,
      aVector(0, 0),
    );

    expect(centres).toEqual([]);
  });

  it(`spreads the puffs evenly from the top edge of a ball at (150, 30), radius 10, that moved 4 down, ${FLAME_TRACE_TICKS} such moves back: at 17, 14, 11 and 8`, () => {
    const centres: Point[] = flameTracePuffCentres(
      aPoint(150, 30),
      10,
      aVector(0, 4),
    );

    expect(centres).toEqual([
      aPoint(150, 17),
      aPoint(150, 14),
      aPoint(150, 11),
      aPoint(150, 8),
    ]);
  });

  it('points up and left behind a ball at (150, 30), radius 10, that moved 3 right and 4 down: the far puff 10 + 15 back, at (135, 10)', () => {
    const centres: Point[] = flameTracePuffCentres(
      aPoint(150, 30),
      10,
      aVector(3, 4),
    );

    expect(centres[FLAME_TRACE_PUFFS.length - 1]).toEqual(aPoint(135, 10));
  });

  it('trails twice as far past the edge of a ball twice as fast: the far puff 12 past it at a move of 4, 24 at a move of 8', () => {
    const slow: Point[] = flameTracePuffCentres(
      aPoint(0, 100),
      10,
      aVector(0, 4),
    );
    const fast: Point[] = flameTracePuffCentres(
      aPoint(0, 100),
      10,
      aVector(0, 8),
    );

    expect([
      slow[FLAME_TRACE_PUFFS.length - 1].y,
      fast[FLAME_TRACE_PUFFS.length - 1].y,
    ]).toEqual([100 - 10 - 12, 100 - 10 - 24]);
  });
});
