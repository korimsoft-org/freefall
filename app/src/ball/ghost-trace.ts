import type {Point, Vector} from '../geometry/geometry';
import {offset, scale} from '../geometry/vector';
import {steppedFade} from '../pixel-art/stepped-fade';

export type Ghost = {centre: Point; alpha: number};

export const GHOST_COPIES = 3;

// Each copy sits where the ball was that many moves ago, if it had moved like its last one, so a faster ball trails a longer trace.
export function ghostTrace(centre: Point, lastMove: Vector): Ghost[] {
  if (lastMove.x === 0 && lastMove.y === 0) {
    return [];
  }
  return Array.from({length: GHOST_COPIES}, (_, i) => ({
    centre: offset(centre, scale(lastMove, -(i + 1))),
    alpha: steppedFade(i + 1, GHOST_COPIES + 1),
  }));
}
