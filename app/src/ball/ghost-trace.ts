import type {Point, Vector} from '../geometry/geometry';
import {offset, scale} from '../geometry/vector';
import {steppedFade} from '../pixel-art/stepped-fade';

export type Ghost = {centre: Point; alpha: number};

export const GHOST_COPIES = 3;

// Each copy sits where the ball was that many moves ago, if it had moved like its last one, so a faster ball trails a longer trace. The farthest, faintest copy comes first, so the nearer ones are drawn over it.
export function ghostTrace(centre: Point, lastMove: Vector): Ghost[] {
  if (lastMove.x === 0 && lastMove.y === 0) {
    return [];
  }
  return Array.from({length: GHOST_COPIES}, (_, i) => {
    const movesAgo: number = GHOST_COPIES - i;
    return {
      centre: offset(centre, scale(lastMove, -movesAgo)),
      alpha: steppedFade(movesAgo, GHOST_COPIES + 1),
    };
  });
}
