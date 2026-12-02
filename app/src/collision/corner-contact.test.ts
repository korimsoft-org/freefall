import { cornerContact } from './corner-contact';

describe('cornerContact, for a corner at (100, 100) and a radius of 10', () => {
    it('puts a centre half a radius away, 3 px left of and 4 px above the corner, one radius from it in the same direction', () => {
        expect(cornerContact('left', { x: 100, y: 100 }, { x: 97, y: 96 }, 10))
            .toEqual({ side: 'left', corner: { x: 100, y: 100 }, position: { x: 94, y: 92 } });
    });

    it('puts a centre exactly on the corner one radius above it', () => {
        expect(cornerContact('right', { x: 100, y: 100 }, { x: 100, y: 100 }, 10).position)
            .toEqual({ x: 100, y: 90 });
    });
});
