import { edgesContact } from './edges-contact';
import { CollisionZoneKind, type CollisionEdges } from './collision-zones';
import { givenACollisionCircle } from '../test/fixtures/collision';

const ZONE: CollisionEdges = { kind: CollisionZoneKind.Edges, left: 0, top: 8, right: 300, bottom: 492 };

describe('edgesContact, for edges at 0, 8, 300 and 492 and a circle of radius 10', () => {
    it.each([
        ['left', { x: 9, y: 100 }, { x: 10, y: 100 }],
        ['right', { x: 291, y: 100 }, { x: 290, y: 100 }],
        ['top', { x: 150, y: 17.5 }, { x: 150, y: 18 }],
        ['bottom', { x: 150, y: 482.5 }, { x: 150, y: 482 }],
    ])('pushes a circle past the %s edge back inside it', (side, at, position) => {
        expect(edgesContact(givenACollisionCircle({ at, radius: 10 }), ZONE)).toEqual({ side, position });
    });

    it('is none for a circle exactly touching the edges from inside', () => {
        expect(edgesContact(givenACollisionCircle({ at: { x: 10, y: 18 }, radius: 10 }), ZONE)).toBeUndefined();
        expect(edgesContact(givenACollisionCircle({ at: { x: 290, y: 482 }, radius: 10 }), ZONE)).toBeUndefined();
    });

    it('is none past an open side', () => {
        const walls: CollisionEdges = { kind: CollisionZoneKind.Edges, left: 0, top: -Infinity, right: 300, bottom: Infinity };

        expect(edgesContact(givenACollisionCircle({ at: { x: 150, y: -1000 }, radius: 10 }), walls)).toBeUndefined();
        expect(edgesContact(givenACollisionCircle({ at: { x: 150, y: 1000 }, radius: 10 }), walls)).toBeUndefined();
    });
});
