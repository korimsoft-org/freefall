import type { Point, Vector } from '../../geometry/geometry';
import type { BoardElement, BoardVisitor } from '../../renderer/board-visitor';
import { SHARD_SHAPES } from './glass-shard-shapes';

export const SHARD_COUNT = 10;
export const SHARD_LIFE_TICKS = 20;
const FADE_STEPS = 4;
const SHARD_SPREAD = 3;
const SHARD_LIFT = 2;
const SHARD_GRAVITY: Vector = { x: 0, y: 0.4 };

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
            const position: Point = { x, y: pane.position.y + pane.height / 2 };
            return {
                position,
                previousPosition: position,
                velocity: { x: outward * SHARD_SPREAD * (0.5 + Math.random()), y: pane.speed - SHARD_LIFT * Math.random() },
                variant: i % SHARD_SHAPES.length,
            };
        });
    }

    // Fades in a few hard steps rather than smoothly, as 16-bit era hardware would.
    get alpha(): number {
        return 1 - Math.floor(this.age * FADE_STEPS / SHARD_LIFE_TICKS) / FADE_STEPS;
    }

    get done(): boolean {
        return this.age >= SHARD_LIFE_TICKS;
    }

    move(): void {
        this.age++;
        for (const piece of this.pieces) {
            piece.previousPosition = piece.position;
            piece.velocity = { x: piece.velocity.x + SHARD_GRAVITY.x, y: piece.velocity.y + SHARD_GRAVITY.y };
            piece.position = { x: piece.position.x + piece.velocity.x, y: piece.position.y + piece.velocity.y };
        }
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitGlassShards(this);
    }
}
