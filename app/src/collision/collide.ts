import type { CollisionCircle, CollisionObstacle, HasCollisionZone } from './collision-zones';
import type { Collider, CollisionVisitor } from './collision-visitor';
import type { Contact } from './contact';
import { edgesContact } from './edges-contact';
import { rectContact } from './rect-contact';

export type CollidingCircle = CollisionVisitor & HasCollisionZone<CollisionCircle>;

export function collide(ball: CollidingCircle, colliders: Collider[]): void {
    for (const collider of colliders) {
        const contact = contactOf(ball.getCollisionZone(), collider.getCollisionZone());
        if (contact) {
            collider.collide(ball, contact);
        }
    }
}

function contactOf(circle: CollisionCircle, zone: CollisionObstacle): Contact | undefined {
    return zone.kind === 'rect' ? rectContact(circle, zone) : edgesContact(circle, zone);
}
