import type { BoardVisitor } from '../../renderer/board-visitor';
import type { CollisionVisitor } from '../../collision/collision-visitor';
import { givenAPlatform } from '../../test/fixtures/fixtures';
import { BasicPlatform } from './basic-platform';
import { CollisionZoneKind } from '../../collision/collision-zones';

describe('BasicPlatform', () => {
    it('moves by its speed', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 200 }, speed: -3 });

        platform.move();

        expect(platform.position.y).toBe(197);
    });

    it('remembers where it was before its last move', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 200 }, speed: -3 });
        expect(platform.previousPosition.y).toBe(200);

        platform.move();

        expect(platform.previousPosition.y).toBe(200);
        expect(platform.position.y).toBe(197);
    });

    it('reports itself once it is over the top of the board', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 2 }, speed: -3 });
        platform.overTop = jest.fn();

        platform.move();

        expect(platform.overTop).toHaveBeenCalledWith(platform);
    });

    it('is not over the top while it is still at 0', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 3 }, speed: -3 });
        platform.overTop = jest.fn();

        platform.move();

        expect(platform.overTop).not.toHaveBeenCalled();
    });

    it('has a collision zone where it is and where it was before its last move', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 200 }, speed: -3 });

        platform.move();

        expect(platform.getCollisionZone()).toEqual({
            kind: CollisionZoneKind.Rect,
            previousPosition: { x: 100, y: 200 },
            position: { x: 100, y: 197 },
            width: 100,
            height: 10,
        });
    });

    it('collides as a solid', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 200 }, speed: -3 });
        const visitor: CollisionVisitor = { onWall: jest.fn(), onSolid: jest.fn(), onBreakable: jest.fn(), onTrap: jest.fn(), onPickup: jest.fn() };
        const contact = { side: 'top' as const, position: { x: 150, y: 190 } };

        platform.collide(visitor, contact);

        expect(visitor.onSolid).toHaveBeenCalledWith(platform, contact);
        expect(visitor.onWall).not.toHaveBeenCalled();
        expect(visitor.onTrap).not.toHaveBeenCalled();
    });

    it('has the material it was made with: friction 0.5, bounce 0.25, top speed share 1 and corner kick 0.5', () => {
        const platform: BasicPlatform = new BasicPlatform({ x: 100, y: 200 }, -3, { friction: 0.5, bounce: 0.25, topSpeedShare: 1, cornerKick: 0.5 });

        expect(platform).toMatchObject({ friction: 0.5, bounce: 0.25, topSpeedShare: 1, cornerKick: 0.5 });
    });

    it('tells its landed callback that the ball landed hard on it', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 200 }, speed: -3 });
        platform.landed = jest.fn();

        platform.landedHard();

        expect(platform.landed).toHaveBeenCalledWith(platform);
    });

    it('accepts a visitor as a platform', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 200 }, speed: 0 });
        const visited: unknown[] = [];
        const visitor: BoardVisitor = {
            visitBall: visitedBall => visited.push(['ball', visitedBall]),
            visitPlatform: visitedPlatform => visited.push(['platform', visitedPlatform]),
            visitGlassPlatform: visitedPlatform => visited.push(['glass platform', visitedPlatform]),
            visitStickyPlatform: visitedPlatform => visited.push(['sticky platform', visitedPlatform]),
            visitGlassShards: visitedShards => visited.push(['glass shards', visitedShards]),
            visitLife: visitedLife => visited.push(['life', visitedLife]),
        };

        platform.accept(visitor);

        expect(visited).toEqual([['platform', platform]]);
    });
});
