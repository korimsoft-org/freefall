import type { Path, Point } from '../geometry/geometry';

export type CollisionCircle = {
    kind: 'circle',
    path: Path,
    radius: number,
    velocity: Point,
};

export type CollisionRect = {
    kind: 'rect',
    previousPosition: Point,
    position: Point,
    width: number,
    height: number,
};

export type CollisionEdges = {
    kind: 'edges',
    left: number,
    top: number,
    right: number,
    bottom: number,
};

export type CollisionObstacle = CollisionRect | CollisionEdges;

export type CollisionZone = CollisionCircle | CollisionObstacle;

export type HasCollisionZone<Zone extends CollisionZone> = {
    getCollisionZone(): Zone,
};
