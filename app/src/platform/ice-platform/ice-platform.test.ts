import type {BoardVisitor} from '../../renderer/board-visitor';
import type {CollisionVisitor} from '../../collision/collision-visitor';
import {
  givenABoardVisitor,
  givenACollisionVisitor,
} from '../../test/fixtures/visitors';
import {aContact, type Contact} from '../../collision/contact';
import {PlatformKind} from '../platform-kind';
import {givenAnIcePlatform} from '../../test/fixtures/platforms';
import {IcePlatform} from './ice-platform';
import {aPoint} from 'korimsoft-korimath';

describe('IcePlatform', () => {
  it('is of the ice kind, with the material it was made with: friction -0.96, bounce 0.25, top speed share 1 and corner kick 0.5', () => {
    const platform: IcePlatform = new IcePlatform(aPoint(100, 200), -3, {
      friction: -0.96,
      bounce: 0.25,
      topSpeedShare: 1,
      cornerKick: 0.5,
    });

    expect(platform).toMatchObject({
      kind: PlatformKind.Ice,
      friction: -0.96,
      bounce: 0.25,
      topSpeedShare: 1,
      cornerKick: 0.5,
    });
  });

  it('collides as a solid', () => {
    const platform: IcePlatform = givenAnIcePlatform({
      position: aPoint(100, 200),
      speed: -3,
    });
    const visitor: CollisionVisitor = givenACollisionVisitor();
    const contact: Contact = aContact('top', aPoint(150, 190));

    platform.collide(visitor, contact);

    expect(visitor.onSolid).toHaveBeenCalledWith(platform, contact);
  });

  it('accepts a visitor as an ice platform', () => {
    const platform: IcePlatform = givenAnIcePlatform({
      position: aPoint(100, 200),
      speed: 0,
    });
    const visitor: BoardVisitor = givenABoardVisitor();

    platform.accept(visitor);

    expect(visitor.visitIcePlatform).toHaveBeenCalledWith(platform);
    expect(visitor.visitPlatform).not.toHaveBeenCalled();
  });
});
