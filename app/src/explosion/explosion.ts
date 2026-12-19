import type {BoardVisitor} from '../renderer/board-visitor';
import type {Random} from '../chance/random';
import {Debris, type DebrisMotion, type DebrisSource} from '../debris/debris';
import {CHUNK_SHAPES} from './explosion-chunk-shapes';

export const CHUNK_COUNT = 16;
export const EXPLOSION_LIFE_TICKS = 24;
const CHUNK_MOTION: DebrisMotion = {
  pieceCount: CHUNK_COUNT,
  variantCount: CHUNK_SHAPES.length,
  lifeTicks: EXPLOSION_LIFE_TICKS,
  spread: {lower: 2.5, upper: 7.5},
  lift: {lower: 2, upper: 6},
  gravity: 0.35,
};

export class Explosion extends Debris {
  constructor(block: DebrisSource, random: Random) {
    super(block, CHUNK_MOTION, random);
  }

  accept(visitor: BoardVisitor): void {
    visitor.visitExplosion(this);
  }
}
