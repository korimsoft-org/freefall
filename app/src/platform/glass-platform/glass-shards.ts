import type {BoardVisitor} from '../../renderer/board-visitor';
import type {Random} from '../../chance/random';
import {
  Debris,
  type DebrisMotion,
  type DebrisSource,
} from '../../debris/debris';
import {SHARD_SHAPES} from './glass-shard-shapes';

export const SHARD_COUNT = 10;
export const SHARD_LIFE_TICKS = 20;
const SHARD_MOTION: DebrisMotion = {
  pieceCount: SHARD_COUNT,
  variantCount: SHARD_SHAPES.length,
  lifeTicks: SHARD_LIFE_TICKS,
  spread: {lower: 1.5, upper: 4.5},
  lift: {lower: 0, upper: 2},
  gravity: 0.4,
};

export class GlassShards extends Debris {
  constructor(pane: DebrisSource, random: Random) {
    super(pane, SHARD_MOTION, random);
  }

  accept(visitor: BoardVisitor): void {
    visitor.visitGlassShards(this);
  }
}
