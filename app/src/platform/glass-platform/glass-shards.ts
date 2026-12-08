import type { Point, Vector } from '../../geometry/geometry';
import type { BoardElement, BoardVisitor } from '../../renderer/board-visitor';
import { steppedFade } from '../../pixel-art/stepped-fade';
import { SHARD_SHAPES } from './glass-shard-shapes';
import { aVector, offset } from '../../geometry/vector';
import { aPoint } from '../../geometry/point';

export const SHARD_COUNT = 10;
export const SHARD_LIFE_TICKS = 20;
const SHARD_SPREAD = 3;
const SHARD_LIFT = 2;
const SHARD_GRAVITY: Vector = aVector(0, 0.4);

export type BrokenPane = {
    position: Point,
    width: number,
    height: number,
    speed: number,
};

export type Shard = {
    position: Point,
    previousPosition: Point,
    velocity: Vector,
    variant: number,
};

export class GlassShards implements BoardElement {
    readonly pieces: Shard[];
    age = 0;

    constructor(pane: BrokenPane) {
        const halfWidth: number = pane.width / 2;
        this.pieces = Array.from({ length: SHARD_COUNT }, (_, i) => {
            const x: number = pane.position.x + (i + 0.5) * pane.width / SHARD_COUNT;
            const outward: number = (x - pane.position.x - halfWidth) / halfWidth;
            const position: Point = aPoint(x, pane.position.y + pane.height / 2);
            return {
                position,
                previousPosition: position,
                velocity: aVector(outward * SHARD_SPREAD * (0.5 + Math.random()), pane.speed - SHARD_LIFT * Math.random()),
                variant: i % SHARD_SHAPES.length,
            };
        });
    }

    get alpha(): number {
        return steppedFade(this.age, SHARD_LIFE_TICKS);
    }

    get done(): boolean {
        return this.age >= SHARD_LIFE_TICKS;
    }

    move(): void {
        this.age++;
        for (const piece of this.pieces) {
            piece.previousPosition = piece.position;
            piece.velocity = aVector(piece.velocity.x + SHARD_GRAVITY.x, piece.velocity.y + SHARD_GRAVITY.y);
            piece.position = offset(piece.position, piece.velocity);
        }
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitGlassShards(this);
    }
}
