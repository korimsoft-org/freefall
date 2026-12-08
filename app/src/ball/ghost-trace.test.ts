import {GHOST_COPIES, ghostTrace, type Ghost} from './ghost-trace';
import {aPoint} from '../geometry/point';
import {aVector} from '../geometry/vector';

describe('ghostTrace', () => {
  it('leaves no ghost behind a ball at (150, 30) that did not move', () => {
    const ghosts: Ghost[] = ghostTrace(aPoint(150, 30), aVector(0, 0));

    expect(ghosts).toEqual([]);
  });

  it(`puts ${GHOST_COPIES} ghosts behind a ball at (150, 30) that moved 3 right and 8 down, where it was 1, 2 and 3 such moves ago, each fainter by a quarter: 0.75, 0.5 and 0.25`, () => {
    const ghosts: Ghost[] = ghostTrace(aPoint(150, 30), aVector(3, 8));

    expect(ghosts).toEqual([
      {centre: aPoint(147, 22), alpha: 0.75},
      {centre: aPoint(144, 14), alpha: 0.5},
      {centre: aPoint(141, 6), alpha: 0.25},
    ]);
  });
});
