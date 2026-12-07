import { edgesContact } from './edges-contact';
import { CollisionZoneKind, type CollisionEdges } from './collision-zones';
import { givenACollisionCircle } from '../test/fixtures/collision';
import type { Point } from '../geometry/geometry';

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

    it.each([
        ['top left', { x: 10, y: 18 }],
        ['bottom right', { x: 290, y: 482 }],
    ])('is none for a circle exactly touching the %s edges from inside, at %j', (_corner: string, at: Point) => {
        expect(edgesContact(givenACollisionCircle({ at, radius: 10 }), ZONE)).toBeUndefined();
    });

    it.each([
        ['top', { x: 150, y: -1000 }],
        ['bottom', { x: 150, y: 1000 }],
    ])('is none past an open %s side, at %j', (_side: string, at: Point) => {
        const walls: CollisionEdges = { kind: CollisionZoneKind.Edges, left: 0, top: -Infinity, right: 300, bottom: Infinity };

        expect(edgesContact(givenACollisionCircle({ at, radius: 10 }), walls)).toBeUndefined();
    });
});
