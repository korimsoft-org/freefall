import {BoardEdges} from './board-edges';
import type {CollisionVisitor} from '../collision/collision-visitor';
import {CollisionZoneKind} from '../collision/collision-zones';
import {aSize} from '../geometry/size';
import {aContact} from '../collision/contact';
import {aPoint} from 'korimsoft-korimath';

describe('BoardEdges', () => {
  it('keeps the ball between the left and right side of the board, and nowhere else', () => {
    expect(new BoardEdges(aSize(300, 500)).getCollisionZone()).toEqual({
      kind: CollisionZoneKind.Edges,
      left: 0,
      top: -Infinity,
      right: 300,
      bottom: Infinity,
    });
  });

  it('collides as a wall', () => {
    const visitor: CollisionVisitor = {
      onWall: jest.fn(),
      onSolid: jest.fn(),
      onBreakable: jest.fn(),
      onTrap: jest.fn(),
      onPickup: jest.fn(),
    };
    const contact = aContact('left' as const, aPoint(10, 100));

    new BoardEdges(aSize(300, 500)).collide(visitor, contact);

    expect(visitor.onWall).toHaveBeenCalledWith(contact);
    expect(visitor.onSolid).not.toHaveBeenCalled();
    expect(visitor.onTrap).not.toHaveBeenCalled();
  });
});
