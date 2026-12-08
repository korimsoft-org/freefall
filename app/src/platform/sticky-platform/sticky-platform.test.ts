import type {BoardVisitor} from '../../renderer/board-visitor';
import type {CollisionVisitor} from '../../collision/collision-visitor';
import {aContact, type Contact} from '../../collision/contact';
import {PlatformKind} from '../platform-kind';
import {givenAStickyPlatform} from '../../test/fixtures/platforms';
import {StickyPlatform} from './sticky-platform';
import {aPoint} from '../../geometry/point';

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
    const visitor: CollisionVisitor = {
      onWall: jest.fn(),
      onSolid: jest.fn(),
      onBreakable: jest.fn(),
      onTrap: jest.fn(),
      onPickup: jest.fn(),
    };
    const contact: Contact = aContact('top', aPoint(150, 190));

    platform.collide(visitor, contact);

    expect(visitor.onSolid).toHaveBeenCalledWith(platform, contact);
  });

  it('accepts a visitor as a sticky platform', () => {
    const platform: StickyPlatform = givenAStickyPlatform({
      position: aPoint(100, 200),
      speed: 0,
    });
    const visitor: BoardVisitor = {
      visitBall: jest.fn(),
      visitPlatform: jest.fn(),
      visitGlassPlatform: jest.fn(),
      visitStickyPlatform: jest.fn(),
      visitGlassShards: jest.fn(),
      visitLife: jest.fn(),
      visitFloatingText: jest.fn(),
      visitFireball: jest.fn(),
      visitExplosion: jest.fn(),
    };

    platform.accept(visitor);

    expect(visitor.visitStickyPlatform).toHaveBeenCalledWith(platform);
    expect(visitor.visitPlatform).not.toHaveBeenCalled();
  });
});
