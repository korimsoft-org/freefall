import { cornerContact } from './corner-contact';
import { aPoint } from '../geometry/point';
import { aContact } from './contact';

describe('cornerContact, for a corner at (100, 100) and a radius of 10', () => {
    it('puts a centre half a radius away, 3 px left of and 4 px above the corner, one radius from it in the same direction', () => {
        expect(cornerContact('left', aPoint(100, 100), aPoint(97, 96), 10))
            .toEqual(aContact('left', aPoint(94, 92), aPoint(100, 100)));
    });

    it('puts a centre exactly on the corner one radius above it', () => {
        expect(cornerContact('right', aPoint(100, 100), aPoint(100, 100), 10).position)
            .toEqual(aPoint(100, 90));
    });
});
