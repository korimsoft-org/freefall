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
        ['returns no contact (undefined) for a circle at (10, 18), which touches the left and the top edge from inside without crossing them', { x: 10, y: 18 }],
        ['returns no contact (undefined) for a circle at (290, 482), which touches the right and the bottom edge from inside without crossing them', { x: 290, y: 482 }],
    ])('%s', (_description: string, at: Point) => {
        expect(edgesContact(givenACollisionCircle({ at, radius: 10 }), ZONE)).toBeUndefined();
    });

    it.each([
        ['returns no contact (undefined) for a circle at (150, -1000), far above the board, when the top edge is at -Infinity', { x: 150, y: -1000 }],
        ['returns no contact (undefined) for a circle at (150, 1000), far below the board, when the bottom edge is at Infinity', { x: 150, y: 1000 }],
    ])('%s', (_description: string, at: Point) => {
        const walls: CollisionEdges = { kind: CollisionZoneKind.Edges, left: 0, top: -Infinity, right: 300, bottom: Infinity };

        expect(edgesContact(givenACollisionCircle({ at, radius: 10 }), walls)).toBeUndefined();
    });
});
