import type { BoardVisitor } from '../renderer/board-visitor';
import { CHUNK_COUNT, Explosion, EXPLOSION_LIFE_TICKS, type ExplodedBlock } from './explosion';
import { CHUNK_SHAPES } from './explosion-chunk-shapes';
import { givenRandomNumbers } from '../test/fixtures/fixtures';
import { aPoint } from '../geometry/point';
import { aSize } from '../geometry/size';

const BLOCK_AT_100_200: ExplodedBlock = { position: aPoint(100, 200), size: aSize(100, 10), speed: -3 };

afterEach(() => {
    jest.restoreAllMocks();
});

describe('Explosion', () => {
    it('bursts the 100 px platform into 16 chunks, one every 6.25 px across its middle row, 5 px down', () => {
        givenRandomNumbers(0.5);

        const explosion: Explosion = new Explosion(BLOCK_AT_100_200);

        expect(explosion.chunks).toHaveLength(CHUNK_COUNT);
        expect(explosion.chunks.map(chunk => chunk.position)).toEqual(Array.from({ length: 16 }, (_, i) => (aPoint(100 + (i + 0.5) * 6.25, 205))));
    });

    it('gives the chunks each variant in turn', () => {
        const explosion: Explosion = new Explosion(BLOCK_AT_100_200);

        expect(explosion.chunks.map(chunk => chunk.variant)).toEqual(Array.from({ length: 16 }, (_, i) => i % CHUNK_SHAPES.length));
    });

    it('sends the chunks left of the middle to the left and the ones right of it to the right', () => {
        givenRandomNumbers(0.5);
        const explosion: Explosion = new Explosion(BLOCK_AT_100_200);

        explosion.move();

        expect(explosion.chunks[0].position.x).toBeLessThan(explosion.chunks[0].previousPosition.x);
        expect(explosion.chunks[15].position.x).toBeGreaterThan(explosion.chunks[15].previousPosition.x);
    });

    it('throws the chunks up faster than the platform rises, by 4 px a tick for a lift roll of 0.5, then lets them fall back by 0.35 px a tick each tick', () => {
        givenRandomNumbers(0.5);
        const explosion: Explosion = new Explosion(BLOCK_AT_100_200);
        const ys: number[] = [explosion.chunks[0].position.y];

        explosion.move();
        ys.push(explosion.chunks[0].position.y);
        explosion.move();
        ys.push(explosion.chunks[0].position.y);

        expect(ys[1] - ys[0]).toBeCloseTo(-3 - 4 + 0.35);
        expect(ys[2] - ys[1]).toBeCloseTo(-3 - 4 + 0.7);
    });

    it('fades in 4 steps over its 24 ticks: 1, 0.75, 0.5 and 0.25, 6 moves each, and is done after 24', () => {
        const explosion: Explosion = new Explosion(BLOCK_AT_100_200);
        const alphas: number[] = [];

        for (let move = 0; move < EXPLOSION_LIFE_TICKS; move++) {
            alphas.push(explosion.alpha);
            expect(explosion.done).toBe(false);
            explosion.move();
        }

        expect(alphas).toEqual([...Array(6).fill(1), ...Array(6).fill(0.75), ...Array(6).fill(0.5), ...Array(6).fill(0.25)]);
        expect(explosion.done).toBe(true);
    });

    it('accepts a visitor as an explosion', () => {
        const explosion: Explosion = new Explosion(BLOCK_AT_100_200);
        const visitor: BoardVisitor = { visitBall: jest.fn(), visitPlatform: jest.fn(), visitGlassPlatform: jest.fn(), visitStickyPlatform: jest.fn(), visitGlassShards: jest.fn(), visitLife: jest.fn(), visitFloatingText: jest.fn(), visitFireball: jest.fn(), visitExplosion: jest.fn() };

        explosion.accept(visitor);

        expect(visitor.visitExplosion).toHaveBeenCalledWith(explosion);
        expect(visitor.visitGlassShards).not.toHaveBeenCalled();
    });
});
