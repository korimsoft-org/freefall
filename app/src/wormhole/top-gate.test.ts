import {TopGate} from './top-gate';
import {GATE_LINE_THICKNESS} from './wormhole-gate-shapes';
import {CollisionZoneKind} from '../collision/collision-zones';
import {givenACollisionVisitor} from '../test/fixtures/visitors';
import type {CollisionVisitor} from '../collision/collision-visitor';
import {aContact, type Contact} from '../collision/contact';
import {aPoint} from 'korimsoft-korimath';

describe('TopGate', () => {
  it(`is an edge along the bottom of the ${GATE_LINE_THICKNESS} px gate line, open everywhere else`, () => {
    expect(new TopGate(0.5).getCollisionZone()).toEqual({
      kind: CollisionZoneKind.Edges,
      left: -Infinity,
      top: GATE_LINE_THICKNESS,
      right: Infinity,
      bottom: Infinity,
    });
  });

  it('is a ceiling with its bounce of 0.5 for the ball that hits it', () => {
    const gate: TopGate = new TopGate(0.5);
    const visitor: CollisionVisitor = givenACollisionVisitor();
    const contact: Contact = aContact('top', aPoint(150, 15));

    gate.collide(visitor, contact);

    expect(visitor.onCeiling).toHaveBeenCalledWith(gate, contact);
    expect(gate.bounce).toBe(0.5);
  });
});
