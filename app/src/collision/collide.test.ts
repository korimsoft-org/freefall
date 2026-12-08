import { collide } from './collide';
import { CollisionZoneKind, type CollisionCircle, type CollisionRect, type CollisionZone } from './collision-zones';
import type { Collider } from './collision-visitor';
import { givenA100By10Rect, givenACollisionCircle } from '../test/fixtures/collision';
import { givenABall } from '../test/fixtures/fixtures';
import type { Ball } from '../ball/ball';
import { aPoint } from '../geometry/point';

const WALLS: CollisionZone = { kind: CollisionZoneKind.Edges, left: 0, top: -Infinity, right: 300, bottom: Infinity };

function givenACollider(zone: CollisionZone, hits: string[]): Collider {
    return {
        getCollisionZone: () => zone,
        collide: (visitor, contact) => {
            hits.push(contact.side);
            visitor.onWall(contact);
        },
    };
}

describe('collide', () => {
    it('hands each contact to the collider that was hit, which picks the response', () => {
        const hits: string[] = [];
        const ball: Ball = givenABall({ position: aPoint(5, 100), radius: 10 });

        collide(ball, [givenACollider(WALLS, hits)]);

        expect(hits).toEqual(['left']);
        expect(ball.position).toEqual(aPoint(10, 100));
    });

    it('checks each collider against where the responses before it left the ball: at x −5 on the rectangle\'s left corner, pushed back to x 10 on its top', () => {
        const hits: string[] = [];
        const ball: Ball = givenABall({ position: aPoint(-5, 95), radius: 10 });
        const rect: CollisionRect = givenA100By10Rect({ at: aPoint(0, 100) });

        collide(ball, [givenACollider(WALLS, hits), givenACollider(rect, hits)]);

        expect(hits).toEqual(['left', 'top']);
    });

    it('hands a contact with a circular collider to that collider', () => {
        const hits: string[] = [];
        const ball: Ball = givenABall({ position: aPoint(150, 100), radius: 10 });
        const powerUp: CollisionCircle = givenACollisionCircle({ at: aPoint(150, 112), radius: 6 });

        collide(ball, [givenACollider(powerUp, hits)]);

        expect(hits).toEqual(['top']);
    });

    it('calls no collider the ball does not touch', () => {
        const hits: string[] = [];

        collide(givenABall({ position: aPoint(150, 100), radius: 10 }), [givenACollider(WALLS, hits)]);

        expect(hits).toEqual([]);
    });
});
