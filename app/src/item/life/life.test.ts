import { Life, LIFE_HEIGHT, LIFE_WIDTH } from './life';
import type { BoardVisitor } from '../../renderer/board-visitor';
import { ItemKind, type ItemTarget } from '../item';
import { givenAPlatform, BasicPlatform } from '../../test/fixtures/fixtures';
import { aPoint } from '../../geometry/point';

function givenALifeOn(platform: BasicPlatform, offsetX: number): Life {
    return new Life(platform, offsetX);
}

describe('Life', () => {
    it('is an 18 × 16 px heart', () => {
        expect([LIFE_WIDTH, LIFE_HEIGHT]).toEqual([18, 16]);
    });

    it('is of the life kind', () => {
        const life: Life = givenALifeOn(givenAPlatform({ position: aPoint(100, 200), speed: 0 }), 0);

        expect(life.kind).toBe(ItemKind.Life);
    });

    it('gives its target one life', () => {
        const life: Life = givenALifeOn(givenAPlatform({ position: aPoint(100, 200), speed: 0 }), 0);
        const target: ItemTarget = { gainLife: jest.fn(), igniteBall: jest.fn() };

        life.applyTo(target);

        expect(target.gainLife).toHaveBeenCalledTimes(1);
        expect(target.igniteBall).not.toHaveBeenCalled();
    });

    it('accepts a visitor as a life', () => {
        const life: Life = givenALifeOn(givenAPlatform({ position: aPoint(100, 200), speed: 0 }), 0);
        const visited: unknown[] = [];
        const visitor: BoardVisitor = {
            visitBall: visitedBall => visited.push(['ball', visitedBall]),
            visitPlatform: visitedPlatform => visited.push(['platform', visitedPlatform]),
            visitGlassPlatform: visitedPlatform => visited.push(['glass platform', visitedPlatform]),
            visitStickyPlatform: visitedPlatform => visited.push(['sticky platform', visitedPlatform]),
            visitGlassShards: visitedShards => visited.push(['glass shards', visitedShards]),
            visitLife: visitedLife => visited.push(['life', visitedLife]),
            visitFloatingText: visitedText => visited.push(['floating text', visitedText]),
            visitFireball: visitedFireball => visited.push(['fireball', visitedFireball]),
            visitExplosion: visitedExplosion => visited.push(['explosion', visitedExplosion]),
        };

        life.accept(visitor);

        expect(visited).toEqual([['life', life]]);
    });
});
