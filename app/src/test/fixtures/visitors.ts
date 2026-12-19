import type {BoardVisitor} from '../../renderer/board-visitor';
import type {CollisionVisitor} from '../../collision/collision-visitor';

export function givenABoardVisitor(): BoardVisitor {
  return {
    visitBall: jest.fn(),
    visitPlatform: jest.fn(),
    visitGlassPlatform: jest.fn(),
    visitStickyPlatform: jest.fn(),
    visitGlassShards: jest.fn(),
    visitLife: jest.fn(),
    visitFireball: jest.fn(),
    visitExplosion: jest.fn(),
    visitFloatingText: jest.fn(),
  };
}

export function givenACollisionVisitor(): CollisionVisitor {
  return {
    onWall: jest.fn(),
    onSolid: jest.fn(),
    onBreakable: jest.fn(),
    onTrap: jest.fn(),
    onPickup: jest.fn(),
  };
}
