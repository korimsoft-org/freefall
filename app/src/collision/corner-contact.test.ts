import {cornerContact} from './corner-contact';
import {aPoint} from 'korimsoft-korimath';
import {aContact} from './contact';

describe('cornerContact, for a corner at (100, 100) and a radius of 10', () => {
  it('puts a centre half a radius away, 3 px left of and 4 px above the corner, one radius from it in the same direction', () => {
    expect(cornerContact('left', aPoint(100, 100), aPoint(97, 96), 10)).toEqual(
      aContact('left', aPoint(94, 92), aPoint(100, 100)),
    );
  });

  it('puts a centre exactly on the corner one radius above it', () => {
    expect(
      cornerContact('right', aPoint(100, 100), aPoint(100, 100), 10).position,
    ).toEqual(aPoint(100, 90));
  });

  it.each([
    {side: 'left', from: 93, to: 92},
    {side: 'right', from: 107, to: 108},
  ] as const)(
    'pushes a centre more beside the $side corner than above it, 7 px beside and 6 px above, only sideways, to x $to, where its outline just touches the corner, as a hit on the side with no corner',
    ({side, from, to}) => {
      expect(
        cornerContact(side, aPoint(100, 100), aPoint(from, 94), 10),
      ).toEqual(aContact(side, aPoint(to, 94)));
    },
  );

  it('lands a centre as far beside the corner as above it, 7 px each', () => {
    expect(
      cornerContact('right', aPoint(100, 100), aPoint(107, 93), 10).corner,
    ).toEqual(aPoint(100, 100));
  });

  it('pushes a centre 3 px below the left corner a whole radius out of the side, to (90, 103)', () => {
    expect(
      cornerContact('left', aPoint(100, 100), aPoint(95, 103), 10),
    ).toEqual(aContact('left', aPoint(90, 103)));
  });
});
