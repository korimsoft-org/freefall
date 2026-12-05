import type { Point } from '../geometry/geometry';

export type BallPassThroughShape = { active: boolean, age: number };
export type BallShape = { position: Point, radius: number, passThrough: BallPassThroughShape };
export type PlatformShape = { position: Point };
export type GlassPlatformShape = { position: Point, crackStage: number };
export type GlassShardsShape = { pieces: { position: Point, variant: number }[], alpha: number };
export type LifeShape = { position: Point };

export type BoardVisitor = {
    visitBall(ball: BallShape): void,
    visitPlatform(platform: PlatformShape): void,
    visitGlassPlatform(platform: GlassPlatformShape): void,
    visitGlassShards(shards: GlassShardsShape): void,
    visitLife(life: LifeShape): void,
};

export type BoardElement = { accept(visitor: BoardVisitor): void };
