import type {BoardVisitor} from '../../renderer/board-visitor';
import type {CollisionVisitor} from '../../collision/collision-visitor';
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
    expect(visitor.onWall).not.toHaveBeenCalled();
    expect(visitor.onTrap).not.toHaveBeenCalled();
  });

  it('accepts a visitor as a platform', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 200),
      speed: 0,
    });
    const visited: unknown[] = [];
    const visitor: BoardVisitor = {
      visitBall: visitedBall => visited.push(['ball', visitedBall]),
      visitPlatform: visitedPlatform =>
        visited.push(['platform', visitedPlatform]),
      visitGlassPlatform: visitedPlatform =>
        visited.push(['glass platform', visitedPlatform]),
      visitStickyPlatform: visitedPlatform =>
        visited.push(['sticky platform', visitedPlatform]),
      visitGlassShards: visitedShards =>
        visited.push(['glass shards', visitedShards]),
      visitLife: visitedLife => visited.push(['life', visitedLife]),
      visitFloatingText: visitedText =>
        visited.push(['floating text', visitedText]),
      visitFireball: visitedFireball =>
        visited.push(['fireball', visitedFireball]),
      visitExplosion: visitedExplosion =>
        visited.push(['explosion', visitedExplosion]),
    };

    platform.accept(visitor);

    expect(visited).toEqual([['platform', platform]]);
  });
});
