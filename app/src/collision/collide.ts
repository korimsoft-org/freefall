import type { CollisionCircle, CollisionZone, HasCollisionZone } from './collision-zones';
import type { Collider, CollisionVisitor } from './collision-visitor';
import type { Contact } from './contact';
import { circleContact } from './circle-contact';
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

function contactOf(circle: CollisionCircle, zone: CollisionZone): Contact | undefined {
    switch (zone.kind) {
        case 'circle': return circleContact(circle, zone);
        case 'rect': return rectContact(circle, zone);
        case 'edges': return edgesContact(circle, zone);
    }
}
