import type {Point, Vector} from 'korimsoft-korimath';
import type {Path} from '../geometry/geometry';

export const CollisionZoneKind = {
  Circle: 'circle',
  Rect: 'rect',
  Edges: 'edges',
} as const;

export type CollisionZoneKind =
  (typeof CollisionZoneKind)[keyof typeof CollisionZoneKind];

export type CollisionCircle = {
  kind: typeof CollisionZoneKind.Circle;
  path: Path;
  radius: number;
  velocity: Vector;
};

export type CollisionRect = {
  kind: typeof CollisionZoneKind.Rect;
  previousPosition: Point;
  position: Point;
  width: number;
  height: number;
};

export type CollisionEdges = {
  kind: typeof CollisionZoneKind.Edges;
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export type CollisionZone = CollisionCircle | CollisionRect | CollisionEdges;

export type HasCollisionZone<Zone extends CollisionZone> = {
  getCollisionZone(): Zone;
};
