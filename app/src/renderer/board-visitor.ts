import type {Point} from 'korimsoft-korimath';
import type {Size} from '../geometry/geometry';

export type BallPassThroughShape = {active: boolean; age: number};
export type BallFireShape = {active: boolean; age: number};
export type BallShape = {
  position: Point;
  radius: number;
  passThrough: BallPassThroughShape;
  fire: BallFireShape;
  fast: boolean;
};
export type PlatformShape = {position: Point};
export type GlassPlatformShape = {position: Point; crackStage: number};
export type DebrisPieceShape = {position: Point; variant: number};
export type DebrisShape = {pieces: DebrisPieceShape[]; alpha: number};
export type LifeShape = {position: Point};
export type FireballShape = {position: Point};
export type WormholeShape = {position: Point};
export type WormholeParticleShape = {
  position: Point;
  variant: number;
  alpha: number;
};
export type WormholeGatesShape = {
  age: number;
  particles: WormholeParticleShape[];
};
export type WarpGlowShape = {position: Point; size: Size; alpha: number};
export type FloatingTextShape = {position: Point; text: string; alpha: number};
// Where a thing was after the tick before, so a frame between two ticks can draw it on its way.
export type Moving = {position: Point; previousPosition: Point};
export type MovingDebris = {
  pieces: (DebrisPieceShape & Moving)[];
  alpha: number;
};

export type MovingWormholeGates = {
  age: number;
  particles: (WormholeParticleShape & Moving)[];
};

export type BoardVisitor = {
  visitBall(ball: BallShape & Moving): void;
  visitPlatform(platform: PlatformShape & Moving): void;
  visitGlassPlatform(platform: GlassPlatformShape & Moving): void;
  visitStickyPlatform(platform: PlatformShape & Moving): void;
  visitIcePlatform(platform: PlatformShape & Moving): void;
  visitGlassShards(shards: MovingDebris): void;
  visitLife(life: LifeShape & Moving): void;
  visitFireball(fireball: FireballShape & Moving): void;
  visitWormhole(wormhole: WormholeShape & Moving): void;
  visitExplosion(explosion: MovingDebris): void;
  visitWormholeGates(gates: MovingWormholeGates): void;
  visitWarpGlow(glow: WarpGlowShape & Moving): void;
  visitFloatingText(text: FloatingTextShape & Moving): void;
};

export type BoardElement = {accept(visitor: BoardVisitor): void};
