import type {Point, Vector} from 'korimsoft-korimath';
import type {Path} from '../geometry/geometry';

export enum CollisionZoneKind {
  Circle = 'circle',
  Rect = 'rect',
  Edges = 'edges',
}

export type CollisionCircle = {
  kind: CollisionZoneKind.Circle;
  path: Path;
  radius: number;
  velocity: Vector;
};

export type CollisionRect = {
  kind: CollisionZoneKind.Rect;
  previousPosition: Point;
  position: Point;
  width: number;
  height: number;
};

export type CollisionEdges = {
  kind: CollisionZoneKind.Edges;
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export type CollisionZone = CollisionCircle | CollisionRect | CollisionEdges;

export type HasCollisionZone<Zone extends CollisionZone> = {
  getCollisionZone(): Zone;
};
