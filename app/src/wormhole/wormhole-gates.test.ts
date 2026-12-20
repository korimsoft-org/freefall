import {aPoint} from 'korimsoft-korimath';
import {aSize} from '../geometry/size';
import {
  INTAKE_HEIGHT,
  OUTFLOW_TICKS,
  SPAWN_CHANCE,
  WormholeGates,
  type WormholeParticle,
} from './wormhole-gates';
import {GATE_LINE_THICKNESS} from './wormhole-gate-shapes';
import {givenABoardVisitor} from '../test/fixtures/visitors';
import {givenRolls} from '../test/fixtures/fixtures';
import type {BoardVisitor} from '../renderer/board-visitor';
import type {Random} from '../chance/random';

const BOARD_WIDTH = 300;
const BOARD_HEIGHT = 500;
const LETS_IN: number = SPAWN_CHANCE - 0.01;
const LETS_NONE_IN: number = SPAWN_CHANCE;

function givenGates(random: Random): WormholeGates {
  return new WormholeGates(aSize(BOARD_WIDTH, BOARD_HEIGHT), random);
}

// Rolls: one particle let in at x 150, the spark, at the top of the intake band; then none.
function givenGatesLettingOneIn(): WormholeGates {
  const gates: WormholeGates = givenGates(
    givenRolls(LETS_IN, 0.5, 0, 0.99, LETS_NONE_IN),
  );
  gates.move();
  return gates;
}

function moveTimes(gates: WormholeGates, times: number): void {
  for (let tick = 0; tick < times; tick++) {
    gates.move();
  }
}

function untilTheFirstIsSwallowed(gates: WormholeGates): number {
  let moves = 0;
  while (gates.particles.every(particle => !particle.leaving)) {
    gates.move();
    moves++;
  }
  return moves;
}

describe('WormholeGates', () => {
  it(`lets a particle in on each move whose roll is below the chance of ${SPAWN_CHANCE}, and none on a move whose roll is not: 2 after rolls of let in, none, let in`, () => {
    const gates: WormholeGates = givenGates(
      givenRolls(
        ...[LETS_IN, 0.5, 0.5, 0.5],
        LETS_NONE_IN,
        ...[LETS_IN, 0.5, 0.5, 0.5],
        LETS_NONE_IN,
      ),
    );
    const before: number = gates.particles.length;

    moveTimes(gates, 3);

    expect([before, gates.particles.length]).toEqual([0, 2]);
  });

  it(`lets a particle in at the x, the variant and the height its rolls give: rolls 0.5, 0.6, 0.5 put the 2 × 2 speck at x 150, three quarters of the ${INTAKE_HEIGHT} px band up from the bottom of the 500 px board, at y 455`, () => {
    const gates: WormholeGates = givenGates(
      givenRolls(LETS_IN, 0.5, 0.6, 0.5, LETS_NONE_IN),
    );

    gates.move();

    expect(gates.particles).toEqual([
      expect.objectContaining({
        position: aPoint(150, 455),
        previousPosition: aPoint(150, 455),
        variant: 1,
      }),
    ]);
  });

  it('pulls a particle down faster each move, never sideways', () => {
    const gates: WormholeGates = givenGatesLettingOneIn();
    const particle: WormholeParticle = gates.particles[0];
    const ys: number[] = [particle.position.y];

    gates.move();
    ys.push(particle.position.y);
    gates.move();
    ys.push(particle.position.y);

    expect(ys[2] - ys[1]).toBeGreaterThan(ys[1] - ys[0]);
    expect(ys[1]).toBeGreaterThan(ys[0]);
    expect(particle.position.x).toBe(150);
  });

  it('fades a particle let in at the top of the band in as it nears the bottom line: faint at first, whole just before the line', () => {
    const gates: WormholeGates = givenGatesLettingOneIn();
    const particle: WormholeParticle = gates.particles[0];
    const alphaAtFirst: number = particle.alpha;

    moveTimes(gates, untilTheFirstIsSwallowed(givenGatesLettingOneIn()) - 1);

    expect(alphaAtFirst).toBeLessThan(0.5);
    expect(particle.alpha).toBe(1);
  });

  it(`spits a particle that reaches the bottom line out of the top line, ${GATE_LINE_THICKNESS} px down, at the same x 150, whole, and starting there without a slide`, () => {
    const gates: WormholeGates = givenGatesLettingOneIn();

    untilTheFirstIsSwallowed(gates);

    expect(gates.particles).toEqual([
      expect.objectContaining({
        position: aPoint(150, GATE_LINE_THICKNESS),
        previousPosition: aPoint(150, GATE_LINE_THICKNESS),
        alpha: 1,
        leaving: true,
      }),
    ]);
  });

  it(`moves a spat-out particle down, slowing, and fades it out in four steps over its ${OUTFLOW_TICKS} moves, then takes it away`, () => {
    const gates: WormholeGates = givenGatesLettingOneIn();
    untilTheFirstIsSwallowed(gates);
    const ys: number[] = [];
    const alphas: number[] = [];

    for (let move = 0; move < OUTFLOW_TICKS; move++) {
      gates.move();
      for (const particle of gates.particles) {
        ys.push(particle.position.y);
        alphas.push(particle.alpha);
      }
    }

    expect(ys).toHaveLength(OUTFLOW_TICKS - 1);
    expect(ys[2] - ys[1]).toBeLessThan(ys[1] - ys[0]);
    expect([...new Set(alphas)]).toEqual([1, 0.75, 0.5, 0.25]);
  });

  it('starts again at age 0 with no particles when cleared', () => {
    const gates: WormholeGates = givenGates(givenRolls(LETS_IN));
    moveTimes(gates, 10);

    gates.clear();

    expect([gates.age, gates.particles]).toEqual([0, []]);
  });

  it('accepts a visitor as the wormhole gates', () => {
    const gates: WormholeGates = givenGates(givenRolls(LETS_NONE_IN));
    const visitor: BoardVisitor = givenABoardVisitor();

    gates.accept(visitor);

    expect(visitor.visitWormholeGates).toHaveBeenCalledWith(gates);
  });
});
