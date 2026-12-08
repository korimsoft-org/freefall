import {GHOST_COPIES, ghostTrace, type Ghost} from './ghost-trace';
import {aPoint} from '../geometry/point';
import {aVector} from '../geometry/vector';

describe('ghostTrace', () => {
  it('leaves no ghost behind a ball at (150, 30) that did not move', () => {
    const ghosts: Ghost[] = ghostTrace(aPoint(150, 30), aVector(0, 0));

    expect(ghosts).toEqual([]);
  });

  it(`puts ${GHOST_COPIES} ghosts behind a ball at (150, 30) that moved 3 right and 8 down, farthest first, so the nearer ones cover it: where it was 3, 2 and 1 such moves ago, at 0.25, 0.5 and 0.75`, () => {
    const ghosts: Ghost[] = ghostTrace(aPoint(150, 30), aVector(3, 8));

    expect(ghosts).toEqual([
      {centre: aPoint(141, 6), alpha: 0.25},
      {centre: aPoint(144, 14), alpha: 0.5},
      {centre: aPoint(147, 22), alpha: 0.75},
    ]);
  });
});
