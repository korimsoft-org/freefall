import type { BoardVisitor } from '../../renderer/board-visitor';
import type { Point } from '../../geometry/geometry';
import { GlassShards, SHARD_COUNT, SHARD_LIFE_TICKS } from './glass-shards';
import { givenRandomNumbers } from '../../test/fixtures/fixtures';
import { aPoint } from '../../geometry/point';
import { aSize } from '../../geometry/size';

const PANE_AT_100_200 = { position: aPoint(100, 200), size: aSize(100, 10), speed: -3 };

function moveTimes(shards: GlassShards, times: number): void {
    for (let move = 0; move < times; move++) {
        shards.move();
    }
}

afterEach(() => {
    jest.restoreAllMocks();
});

describe('GlassShards', () => {
    it('breaks the 100 px pane into 10 pieces, one every 10 px across its middle row, 5 px down', () => {
        givenRandomNumbers(0.5);

        const shards: GlassShards = new GlassShards(PANE_AT_100_200);

        expect(shards.pieces).toHaveLength(SHARD_COUNT);
        expect(shards.pieces.map(piece => piece.position)).toEqual(Array.from({ length: 10 }, (_, i) => (aPoint(105 + 10 * i, 205))));
    });

    it('starts each piece where it was made, and remembers where it was before each move', () => {
        givenRandomNumbers(0.5);
        const shards: GlassShards = new GlassShards(PANE_AT_100_200);
        expect(shards.pieces[0].previousPosition).toEqual(aPoint(105, 205));

        const before: Point = shards.pieces[0].position;
        shards.move();

        expect(shards.pieces[0].previousPosition).toEqual(before);
        expect(shards.pieces[0].position).not.toEqual(before);
    });

    it('sends the pieces left of the middle to the left and the ones right of it to the right', () => {
        givenRandomNumbers(0.5);
        const shards: GlassShards = new GlassShards(PANE_AT_100_200);

        shards.move();

        expect(shards.pieces[0].position.x).toBeLessThan(105);
        expect(shards.pieces[9].position.x).toBeGreaterThan(195);
    });

    it('lets the pieces fall faster each move, starting from the pane\'s speed for a lift roll of 0', () => {
        givenRandomNumbers(0);
        const shards: GlassShards = new GlassShards(PANE_AT_100_200);
        const ys: number[] = [shards.pieces[0].position.y];

        moveTimes(shards, 1);
        ys.push(shards.pieces[0].position.y);
        moveTimes(shards, 1);
        ys.push(shards.pieces[0].position.y);

        expect(ys[1] - ys[0]).toBeCloseTo(-3 + 0.4);
        expect(ys[2] - ys[1]).toBeCloseTo(-3 + 0.8);
    });

    it('fades in 4 steps over its 20 ticks: 1, 0.75, 0.5 and 0.25, 5 moves each, and is done after 20', () => {
        const shards: GlassShards = new GlassShards(PANE_AT_100_200);
        const alphas: number[] = [];

        for (let move = 0; move < SHARD_LIFE_TICKS; move++) {
            alphas.push(shards.alpha);
            expect(shards.done).toBe(false);
            shards.move();
        }

        expect(alphas).toEqual([...Array(5).fill(1), ...Array(5).fill(0.75), ...Array(5).fill(0.5), ...Array(5).fill(0.25)]);
        expect(shards.done).toBe(true);
    });

    it('accepts a visitor as glass shards', () => {
        const shards: GlassShards = new GlassShards(PANE_AT_100_200);
        const visitor: BoardVisitor = { visitBall: jest.fn(), visitPlatform: jest.fn(), visitGlassPlatform: jest.fn(), visitStickyPlatform: jest.fn(), visitGlassShards: jest.fn(), visitLife: jest.fn(), visitFloatingText: jest.fn(), visitFireball: jest.fn(), visitExplosion: jest.fn() };

        shards.accept(visitor);

        expect(visitor.visitGlassShards).toHaveBeenCalledWith(shards);
    });
});
