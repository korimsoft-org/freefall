import {SpikeTrap} from './spike-trap';
import type {CollisionVisitor} from '../collision/collision-visitor';
import {CollisionZoneKind} from '../collision/collision-zones';
import {aSize} from '../geometry/size';
import {aContact} from '../collision/contact';
import {aPoint} from 'korimsoft-korimath';

describe('SpikeTrap', () => {
  it("reaches from the top and bottom of the board to the spikes' tips, 8 px in", () => {
    expect(new SpikeTrap(aSize(300, 500)).getCollisionZone()).toEqual({
      kind: CollisionZoneKind.Edges,
      left: -Infinity,
      top: 8,
      right: Infinity,
      bottom: 492,
    });
  });

  it('collides as a trap', () => {
    const visitor: CollisionVisitor = {
      onWall: jest.fn(),
      onSolid: jest.fn(),
      onBreakable: jest.fn(),
      onTrap: jest.fn(),
      onPickup: jest.fn(),
    };
    const contact = aContact('bottom' as const, aPoint(150, 482));

    new SpikeTrap(aSize(300, 500)).collide(visitor, contact);

    expect(visitor.onTrap).toHaveBeenCalledWith(contact);
    expect(visitor.onWall).not.toHaveBeenCalled();
    expect(visitor.onSolid).not.toHaveBeenCalled();
  });
});
