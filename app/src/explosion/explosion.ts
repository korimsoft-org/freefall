import type { Point, Vector } from '../geometry/geometry';
import type { BoardElement, BoardVisitor } from '../renderer/board-visitor';
import { steppedFade } from '../pixel-art/stepped-fade';
import { CHUNK_SHAPES } from './explosion-chunk-shapes';
import { aVector, offset } from '../geometry/vector';
import { aPoint } from '../geometry/point';

export const CHUNK_COUNT = 16;
export const EXPLOSION_LIFE_TICKS = 24;
const CHUNK_SPREAD = 5;
const CHUNK_LIFT = 4;
const CHUNK_GRAVITY: Vector = aVector(0, 0.35);

export type ExplodedBlock = {
    position: Point,
    width: number,
    height: number,
    speed: number,
};

export type Chunk = {
    position: Point,
    previousPosition: Point,
    velocity: Vector,
    variant: number,
};

export class Explosion implements BoardElement {
    readonly chunks: Chunk[];
    age = 0;

    constructor(block: ExplodedBlock) {
        const halfWidth: number = block.width / 2;
        this.chunks = Array.from({ length: CHUNK_COUNT }, (_, i) => {
            const x: number = block.position.x + (i + 0.5) * block.width / CHUNK_COUNT;
            const outward: number = (x - block.position.x - halfWidth) / halfWidth;
            const position: Point = aPoint(x, block.position.y + block.height / 2);
            return {
                position,
                previousPosition: position,
                velocity: aVector(outward * CHUNK_SPREAD * (0.5 + Math.random()), block.speed - CHUNK_LIFT * (0.5 + Math.random())),
                variant: i % CHUNK_SHAPES.length,
            };
        });
    }

    get alpha(): number {
        return steppedFade(this.age, EXPLOSION_LIFE_TICKS);
    }

    get done(): boolean {
        return this.age >= EXPLOSION_LIFE_TICKS;
    }

    move(): void {
        this.age++;
        for (const chunk of this.chunks) {
            chunk.previousPosition = chunk.position;
            chunk.velocity = aVector(chunk.velocity.x + CHUNK_GRAVITY.x, chunk.velocity.y + CHUNK_GRAVITY.y);
            chunk.position = offset(chunk.position, chunk.velocity);
        }
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitExplosion(this);
    }
}
