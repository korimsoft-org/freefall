import { Life } from './life/life';
import type { CollisionVisitor } from '../collision/collision-visitor';
import type { Contact } from '../collision/contact';
import type { Item } from './item';
import { givenAPlatform, BasicPlatform } from '../test/fixtures/fixtures';

function givenALifeOn(platform: BasicPlatform, offsetX: number): Life {
    return new Life(platform, offsetX);
}

describe('AbstractItem, as an 18 × 16 px heart', () => {
    it('sits on top of its platform, its offset from the platform\'s left end: 16 px above y 200 and 30 px right of x 100', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 200 }, speed: -3 });

        const life: Life = givenALifeOn(platform, 30);

        expect(life.position).toEqual({ x: 130, y: 184 });
    });

    it('rises with its platform: after one move of 3 px it is at y 181, coming from 184', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 200 }, speed: -3 });
        const life: Life = givenALifeOn(platform, 30);

        platform.move();

        expect(life.getCollisionZone()).toEqual({
            kind: 'rect',
            previousPosition: { x: 130, y: 184 },
            position: { x: 130, y: 181 },
            width: 18,
            height: 16,
        });
    });

    it('collides as a pickup', () => {
        const life: Life = givenALifeOn(givenAPlatform({ position: { x: 100, y: 200 }, speed: 0 }), 0);
        const visitor: CollisionVisitor = { onWall: jest.fn(), onSolid: jest.fn(), onBreakable: jest.fn(), onTrap: jest.fn(), onPickup: jest.fn() };
        const contact: Contact = { side: 'top', position: { x: 105, y: 174 } };

        life.collide(visitor, contact);

        expect(visitor.onPickup).toHaveBeenCalledWith(life, contact);
        expect(visitor.onSolid).not.toHaveBeenCalled();
        expect(visitor.onTrap).not.toHaveBeenCalled();
        expect(visitor.onWall).not.toHaveBeenCalled();
    });

    it('tells whoever listens that it was picked up', () => {
        const life: Life = givenALifeOn(givenAPlatform({ position: { x: 100, y: 200 }, speed: 0 }), 0);
        const pickedUp: jest.Mock<void, [Item]> = jest.fn();
        life.pickedUp = pickedUp;

        life.pickUp();

        expect(pickedUp).toHaveBeenCalledWith(life);
    });
});
