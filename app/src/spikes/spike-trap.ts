import type { Size } from '../geometry/geometry';
import type { CollisionEdges } from '../collision/collision-boxes';
import type { Collider, CollisionVisitor } from '../collision/collision-visitor';
import type { Contact } from '../collision/contact';
import { SPIKE_HEIGHT } from './spikes';

export class SpikeTrap implements Collider {
    private readonly edges: CollisionEdges;

    constructor(board: Size) {
        this.edges = {
            kind: 'edges',
            left: -Infinity,
            top: SPIKE_HEIGHT,
            right: Infinity,
            bottom: board.height - SPIKE_HEIGHT,
        };
    }

    getCollisionBox(): CollisionEdges {
        return this.edges;
    }

    collide(visitor: CollisionVisitor, contact: Contact): void {
        visitor.onTrap(contact);
    }
}
