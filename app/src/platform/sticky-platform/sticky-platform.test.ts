import type {BoardVisitor} from '../../renderer/board-visitor';
import type {CollisionVisitor} from '../../collision/collision-visitor';
import {
  givenABoardVisitor,
  givenACollisionVisitor,
} from '../../test/fixtures/visitors';
import {aContact, type Contact} from '../../collision/contact';
import {PlatformKind} from '../platform-kind';
import {givenAStickyPlatform} from '../../test/fixtures/platforms';
import {StickyPlatform} from './sticky-platform';
import {aPoint} from 'korimsoft-korimath';

describe('StickyPlatform', () => {
  it('is of the sticky kind, with the material it was made with: friction 0.6, bounce 0, top speed share 0.4 and corner kick 0.1', () => {
    const platform: StickyPlatform = new StickyPlatform(aPoint(100, 200), -3, {
      friction: 0.6,
      bounce: 0,
      topSpeedShare: 0.4,
      cornerKick: 0.1,
    });

    expect(platform).toMatchObject({
      kind: PlatformKind.Sticky,
      friction: 0.6,
      bounce: 0,
      topSpeedShare: 0.4,
      cornerKick: 0.1,
    });
  });

  it('collides as a solid', () => {
    const platform: StickyPlatform = givenAStickyPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });
    const visitor: CollisionVisitor = givenACollisionVisitor();
    const contact: Contact = aContact('top', aPoint(150, 190));

    platform.collide(visitor, contact);

    expect(visitor.onSolid).toHaveBeenCalledWith(platform, contact);
  });

  it('accepts a visitor as a sticky platform', () => {
    const platform: StickyPlatform = givenAStickyPlatform({
      position: aPoint(100, 200),
      speed: 0,
    });
    const visitor: BoardVisitor = givenABoardVisitor();

    platform.accept(visitor);

    expect(visitor.visitStickyPlatform).toHaveBeenCalledWith(platform);
    expect(visitor.visitPlatform).not.toHaveBeenCalled();
  });
});
