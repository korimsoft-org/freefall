import type {BoardVisitor} from '../../renderer/board-visitor';
import type {CollisionVisitor} from '../../collision/collision-visitor';
import {
  givenABoardVisitor,
  givenACollisionVisitor,
} from '../../test/fixtures/visitors';
import {givenAPlatform} from '../../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';
import {aContact, type Contact} from '../../collision/contact';
import type {BasicPlatform} from './basic-platform';

describe('BasicPlatform', () => {
  it('collides as a solid', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });
    const visitor: CollisionVisitor = givenACollisionVisitor();
    const contact: Contact = aContact('top', aPoint(150, 190));

    platform.collide(visitor, contact);

    expect(visitor.onSolid).toHaveBeenCalledWith(platform, contact);
    expect(visitor.onWall).not.toHaveBeenCalled();
    expect(visitor.onTrap).not.toHaveBeenCalled();
  });

  it('accepts a visitor as a platform', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 200),
      speed: 0,
    });
    const visitor: BoardVisitor = givenABoardVisitor();

    platform.accept(visitor);

    expect(visitor.visitPlatform).toHaveBeenCalledWith(platform);
    expect(visitor.visitStickyPlatform).not.toHaveBeenCalled();
    expect(visitor.visitIcePlatform).not.toHaveBeenCalled();
    expect(visitor.visitGlassPlatform).not.toHaveBeenCalled();
  });
});
