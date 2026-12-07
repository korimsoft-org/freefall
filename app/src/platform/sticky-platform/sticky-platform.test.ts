import type { BoardVisitor } from '../../renderer/board-visitor';
import type { CollisionVisitor } from '../../collision/collision-visitor';
import type { Contact } from '../../collision/contact';
import { CollisionZoneKind } from '../../collision/collision-zones';
import { PlatformKind } from '../platform-kind';
import { givenAStickyPlatform } from '../../test/fixtures/platforms';
import { StickyPlatform } from './sticky-platform';

describe('StickyPlatform', () => {
    it('is of the sticky kind, with the material it was made with: friction 0.6, bounce 0, top speed share 0.4 and corner kick 0.1', () => {
        const platform: StickyPlatform = new StickyPlatform({ x: 100, y: 200 }, -3, { friction: 0.6, bounce: 0, topSpeedShare: 0.4, cornerKick: 0.1 });

        expect(platform).toMatchObject({ kind: PlatformKind.Sticky, friction: 0.6, bounce: 0, topSpeedShare: 0.4, cornerKick: 0.1 });
    });

    it('moves by its speed and remembers where it was before', () => {
        const platform: StickyPlatform = givenAStickyPlatform({ position: { x: 100, y: 200 }, speed: -3 });

        platform.move();

        expect(platform.previousPosition.y).toBe(200);
        expect(platform.position.y).toBe(197);
    });

    it('reports itself once it is over the top of the board, and not while it is still at 0', () => {
        const gone: StickyPlatform = givenAStickyPlatform({ position: { x: 100, y: 2 }, speed: -3 });
        const atTheTop: StickyPlatform = givenAStickyPlatform({ position: { x: 100, y: 3 }, speed: -3 });
        gone.overTop = jest.fn();
        atTheTop.overTop = jest.fn();

        gone.move();
        atTheTop.move();

        expect(gone.overTop).toHaveBeenCalledWith(gone);
        expect(atTheTop.overTop).not.toHaveBeenCalled();
    });

    it('has a collision zone where it is and where it was before its last move', () => {
        const platform: StickyPlatform = givenAStickyPlatform({ position: { x: 100, y: 200 }, speed: -3 });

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
        const platform: StickyPlatform = givenAStickyPlatform({ position: { x: 100, y: 200 }, speed: -3 });
        const visitor: CollisionVisitor = { onWall: jest.fn(), onSolid: jest.fn(), onBreakable: jest.fn(), onTrap: jest.fn(), onPickup: jest.fn() };
        const contact: Contact = { side: 'top', position: { x: 150, y: 190 } };

        platform.collide(visitor, contact);

        expect(visitor.onSolid).toHaveBeenCalledWith(platform, contact);
    });

    it('tells its landed callback that the ball landed hard on it', () => {
        const platform: StickyPlatform = givenAStickyPlatform({ position: { x: 100, y: 200 }, speed: -3 });
        platform.landed = jest.fn();

        platform.landedHard();

        expect(platform.landed).toHaveBeenCalledWith(platform);
    });

    it('accepts a visitor as a sticky platform', () => {
        const platform: StickyPlatform = givenAStickyPlatform({ position: { x: 100, y: 200 }, speed: 0 });
        const visitor: BoardVisitor = { visitBall: jest.fn(), visitPlatform: jest.fn(), visitGlassPlatform: jest.fn(), visitStickyPlatform: jest.fn(), visitGlassShards: jest.fn(), visitLife: jest.fn() };

        platform.accept(visitor);

        expect(visitor.visitStickyPlatform).toHaveBeenCalledWith(platform);
        expect(visitor.visitPlatform).not.toHaveBeenCalled();
    });
});
