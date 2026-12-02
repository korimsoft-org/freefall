import type { Size } from '../geometry/geometry';
import type { CollisionEdges } from '../collision/collision-boxes';
import type { Collider, CollisionVisitor } from '../collision/collision-visitor';
import type { Contact } from '../collision/contact';

export class BoardEdges implements Collider {
    private readonly edges: CollisionEdges;

    constructor(board: Size) {
        this.edges = { kind: 'edges', left: 0, top: -Infinity, right: board.width, bottom: Infinity };
    }

    getCollisionBox(): CollisionEdges {
        return this.edges;
    }

    collide(visitor: CollisionVisitor, contact: Contact): void {
        visitor.onWall(contact);
    }
}
