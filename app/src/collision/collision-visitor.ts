import type { CollisionObstacle, HasCollisionBox } from './collision-boxes';
import type { Contact } from './contact';

export type Solid = { speed: number };

export type CollisionVisitor = {
    onWall(contact: Contact): void,
    onSolid(solid: Solid, contact: Contact): void,
    onTrap(contact: Contact): void,
};

export type Collider = HasCollisionBox<CollisionObstacle> & {
    collide(visitor: CollisionVisitor, contact: Contact): void,
};
