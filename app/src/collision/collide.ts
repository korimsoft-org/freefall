import {
  CollisionZoneKind,
  type CollisionCircle,
  type CollisionZone,
  type HasCollisionZone,
} from './collision-zones';
import type {Collider, CollisionVisitor} from './collision-visitor';
import type {Contact} from './contact';
import {circleContact} from './circle-contact';
import {edgesContact} from './edges-contact';
import {rectContact} from './rect-contact';

export type CollidingCircle = CollisionVisitor &
  HasCollisionZone<CollisionCircle>;

export function collide(ball: CollidingCircle, colliders: Collider[]): void {
  for (const collider of colliders) {
    const contact = contactOf(
      ball.getCollisionZone(),
      collider.getCollisionZone(),
    );
    if (contact) {
      collider.collide(ball, contact);
    }
  }
}

function contactOf(
  circle: CollisionCircle,
  zone: CollisionZone,
): Contact | undefined {
  switch (zone.kind) {
    case CollisionZoneKind.Circle:
      return circleContact(circle, zone);
    case CollisionZoneKind.Rect:
      return rectContact(circle, zone);
    case CollisionZoneKind.Edges:
      return edgesContact(circle, zone);
  }
}
