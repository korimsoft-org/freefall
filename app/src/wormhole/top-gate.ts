import {
  CollisionZoneKind,
  type CollisionEdges,
} from '../collision/collision-zones';
import type {
  Ceiling,
  Collider,
  CollisionVisitor,
} from '../collision/collision-visitor';
import type {Contact} from '../collision/contact';
import {GATE_LINE_THICKNESS} from './wormhole-gate-shapes';

export class TopGate implements Collider, Ceiling {
  readonly bounce: number;
  private readonly edges: CollisionEdges = {
    kind: CollisionZoneKind.Edges,
    left: -Infinity,
    top: GATE_LINE_THICKNESS,
    right: Infinity,
    bottom: Infinity,
  };

  constructor(bounce: number) {
    this.bounce = bounce;
  }

  getCollisionZone(): CollisionEdges {
    return this.edges;
  }

  collide(visitor: CollisionVisitor, contact: Contact): void {
    visitor.onCeiling(this, contact);
  }
}
