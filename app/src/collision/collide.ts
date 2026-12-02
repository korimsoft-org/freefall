import type { CollisionBox, CollisionCircle } from './collision-boxes';
import type { Collider, CollisionVisitor } from './collision-visitor';
import type { Contact } from './contact';
import { edgesContact } from './edges-contact';
import { rectContact } from './rect-contact';

export type CollidingCircle = CollisionVisitor & { collisionCircle(): CollisionCircle };

export function collide(ball: CollidingCircle, colliders: Collider[]): void {
    for (const collider of colliders) {
        const contact = contactOf(ball.collisionCircle(), collider.collisionBox());
        if (contact) {
            collider.collide(ball, contact);
        }
    }
}

function contactOf(circle: CollisionCircle, box: CollisionBox): Contact | undefined {
    return box.kind === 'rect' ? rectContact(circle, box) : edgesContact(circle, box);
}
