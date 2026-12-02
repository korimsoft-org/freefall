import type { Point } from '../geometry/geometry';

export type BallShape = { position: Point, radius: number };
export type PlatformShape = { position: Point };
export type LifeShape = { position: Point };

export type BoardVisitor = {
    visitBall(ball: BallShape): void,
    visitPlatform(platform: PlatformShape): void,
    visitLife(life: LifeShape): void,
};

export type BoardElement = { accept(visitor: BoardVisitor): void };
