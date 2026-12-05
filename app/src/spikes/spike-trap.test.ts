import { SpikeTrap } from './spike-trap';
import type { CollisionVisitor } from '../collision/collision-visitor';
import { CollisionZoneKind } from '../collision/collision-zones';

describe('SpikeTrap', () => {
    it('reaches from the top and bottom of the board to the spikes\' tips, 8 px in', () => {
        expect(new SpikeTrap({ width: 300, height: 500 }).getCollisionZone())
            .toEqual({ kind: CollisionZoneKind.Edges, left: -Infinity, top: 8, right: Infinity, bottom: 492 });
    });

    it('collides as a trap', () => {
        const visitor: CollisionVisitor = { onWall: jest.fn(), onSolid: jest.fn(), onBreakable: jest.fn(), onTrap: jest.fn(), onPickup: jest.fn() };
        const contact = { side: 'bottom' as const, position: { x: 150, y: 482 } };

        new SpikeTrap({ width: 300, height: 500 }).collide(visitor, contact);

        expect(visitor.onTrap).toHaveBeenCalledWith(contact);
        expect(visitor.onWall).not.toHaveBeenCalled();
        expect(visitor.onSolid).not.toHaveBeenCalled();
    });
});
