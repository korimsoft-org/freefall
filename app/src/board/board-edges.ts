import type {Size} from '../geometry/geometry';
import {
  CollisionZoneKind,
  type CollisionEdges,
} from '../collision/collision-zones';
import type {Collider, CollisionVisitor} from '../collision/collision-visitor';
import type {Contact} from '../collision/contact';

export class BoardEdges implements Collider {
  private readonly edges: CollisionEdges;

  constructor(board: Size) {
    this.edges = {
      kind: CollisionZoneKind.Edges,
      left: 0,
      top: -Infinity,
      right: board.width,
      bottom: Infinity,
    };
  }

  getCollisionZone(): CollisionEdges {
    return this.edges;
  }

  collide(visitor: CollisionVisitor, contact: Contact): void {
    visitor.onWall(contact);
  }
}
