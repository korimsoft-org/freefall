import { collide, type CollidingCircle } from './collide';
import type { CollisionCircle, CollisionZone } from './collision-zones';
import type { Collider } from './collision-visitor';
import type { Contact } from './contact';
import { givenA100By10Rect, givenACircle } from '../test/fixtures/collision';
import type { Point } from '../geometry/geometry';

const WALLS: CollisionZone = { kind: 'edges', left: 0, top: -Infinity, right: 300, bottom: Infinity };

function givenACollider(zone: CollisionZone, hits: string[]): Collider {
    return {
        getCollisionZone: () => zone,
        collide: (visitor, contact) => {
            hits.push(contact.side);
            visitor.onWall(contact);
        },
    };
}

function givenABallAt(at: Point): CollidingCircle & { position: Point } {
    const ball = {
        position: at,
        getCollisionZone: (): CollisionCircle => ({ kind: 'circle', path: { from: ball.position, to: ball.position }, radius: 10, velocity: { x: 0, y: 0 } }),
        onWall: (contact: Contact) => { ball.position = contact.position; },
        onSolid: () => {},
        onTrap: () => {},
    };
    return ball;
}

describe('collide', () => {
    it('hands each contact to the collider that was hit, which picks the response', () => {
        const hits: string[] = [];
        const ball = givenABallAt({ x: 5, y: 100 });

        collide(ball, [givenACollider(WALLS, hits)]);

        expect(hits).toEqual(['left']);
        expect(ball.position).toEqual({ x: 10, y: 100 });
    });

    it('checks each collider against where the responses before it left the ball', () => {
        const hits: string[] = [];
        // At x −5 it would touch the rectangle's left corner; pushed back to x 10, it is on its top.
        const ball = givenABallAt({ x: -5, y: 95 });
        const rect = givenA100By10Rect({ at: { x: 0, y: 100 } });

        collide(ball, [givenACollider(WALLS, hits), givenACollider(rect, hits)]);

        expect(hits).toEqual(['left', 'top']);
    });

    it('hands a contact with a circular collider to that collider', () => {
        const hits: string[] = [];
        const ball = givenABallAt({ x: 150, y: 100 });
        const powerUp = givenACircle({ at: { x: 150, y: 112 }, radius: 6 });

        collide(ball, [givenACollider(powerUp, hits)]);

        expect(hits).toEqual(['top']);
    });

    it('calls no collider the ball does not touch', () => {
        const hits: string[] = [];

        collide(givenABallAt({ x: 150, y: 100 }), [givenACollider(WALLS, hits)]);

        expect(hits).toEqual([]);
    });
});
