import type { CollisionObstacle, HasCollisionZone } from './collision-zones';
import type { Contact } from './contact';

export type Solid = { speed: number };

export type CollisionVisitor = {
    onWall(contact: Contact): void,
    onSolid(solid: Solid, contact: Contact): void,
    onTrap(contact: Contact): void,
};

export type Collider = HasCollisionZone<CollisionObstacle> & {
    collide(visitor: CollisionVisitor, contact: Contact): void,
};
