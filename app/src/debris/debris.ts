import {aPoint, aVector, linearInterpolation, offset} from 'korimsoft-korimath';
import type {Interval, Point, Vector} from 'korimsoft-korimath';
import type {Size} from '../geometry/geometry';
import type {Random} from '../chance/random';
import type {BoardElement, BoardVisitor} from '../renderer/board-visitor';
import {steppedFade} from '../pixel-art/stepped-fade';

export type DebrisSource = {
  position: Point;
  size: Size;
  speed: number;
};

export type DebrisMotion = {
  pieceCount: number;
  variantCount: number;
  lifeTicks: number;
  spread: Interval;
  lift: Interval;
  gravity: number;
};

export type DebrisPiece = {
  position: Point;
  previousPosition: Point;
  velocity: Vector;
  variant: number;
};

export abstract class Debris implements BoardElement {
  readonly pieces: DebrisPiece[];
  age = 0;
  private readonly lifeTicks: number;
  private readonly gravity: number;

  constructor(source: DebrisSource, motion: DebrisMotion, random: Random) {
    this.lifeTicks = motion.lifeTicks;
    this.gravity = motion.gravity;
    const halfWidth: number = source.size.width / 2;
    this.pieces = Array.from({length: motion.pieceCount}, (_, i) => {
      const x: number =
        source.position.x + ((i + 0.5) * source.size.width) / motion.pieceCount;
      const outward: number = (x - source.position.x - halfWidth) / halfWidth;
      const position: Point = aPoint(
        x,
        source.position.y + source.size.height / 2,
      );
      const spread: number = linearInterpolation(motion.spread, random());
      const lift: number = linearInterpolation(motion.lift, random());
      return {
        position,
        previousPosition: position,
        velocity: aVector(outward * spread, source.speed - lift),
        variant: i % motion.variantCount,
      };
    });
  }

  get alpha(): number {
    return steppedFade(this.age, this.lifeTicks);
  }

  get done(): boolean {
    return this.age >= this.lifeTicks;
  }

  move(): void {
    this.age++;
    for (const piece of this.pieces) {
      piece.previousPosition = piece.position;
      piece.velocity = aVector(
        piece.velocity.x,
        piece.velocity.y + this.gravity,
      );
      piece.position = offset(piece.position, piece.velocity);
    }
  }

  abstract accept(visitor: BoardVisitor): void;
}
