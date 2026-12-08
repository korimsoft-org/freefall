import type { Point } from '../geometry/geometry';

export type BallPassThroughShape = { active: boolean, age: number };
export type BallFireShape = { active: boolean, age: number };
export type BallShape = { position: Point, radius: number, passThrough: BallPassThroughShape, fire: BallFireShape };
export type PlatformShape = { position: Point };
export type GlassPlatformShape = { position: Point, crackStage: number };
export type GlassShardShape = { position: Point, variant: number };
export type GlassShardsShape = { pieces: GlassShardShape[], alpha: number };
export type LifeShape = { position: Point };
export type FireballShape = { position: Point };
export type ExplosionChunkShape = { position: Point, variant: number };
export type ExplosionShape = { chunks: ExplosionChunkShape[], alpha: number };
export type FloatingTextShape = { position: Point, text: string, alpha: number };
// Where a thing was after the tick before, so a frame between two ticks can draw it on its way.
export type Moving = { position: Point, previousPosition: Point };
export type MovingGlassShards = { pieces: (GlassShardShape & Moving)[], alpha: number };
export type MovingExplosion = { chunks: (ExplosionChunkShape & Moving)[], alpha: number };

export type BoardVisitor = {
    visitBall(ball: BallShape & Moving): void,
    visitPlatform(platform: PlatformShape & Moving): void,
    visitGlassPlatform(platform: GlassPlatformShape & Moving): void,
    visitStickyPlatform(platform: PlatformShape & Moving): void,
    visitGlassShards(shards: MovingGlassShards): void,
    visitLife(life: LifeShape & Moving): void,
    visitFireball(fireball: FireballShape & Moving): void,
    visitExplosion(explosion: MovingExplosion): void,
    visitFloatingText(text: FloatingTextShape & Moving): void,
};

export type BoardElement = { accept(visitor: BoardVisitor): void };
