import type {BoardVisitor} from '../renderer/board-visitor';
import type {DebrisSource} from '../debris/debris';
import {CHUNK_COUNT, Explosion} from './explosion';
import {CHUNK_SHAPES} from './explosion-chunk-shapes';
import {givenRolls} from '../test/fixtures/fixtures';
import {givenABoardVisitor} from '../test/fixtures/visitors';
import {aPoint} from 'korimsoft-korimath';
import {aSize} from '../geometry/size';

const BLOCK_AT_100_200: DebrisSource = {
  position: aPoint(100, 200),
  size: aSize(100, 10),
  speed: -3,
};

function moveTimes(explosion: Explosion, times: number): void {
  for (let move = 0; move < times; move++) {
    explosion.move();
  }
}

describe('Explosion', () => {
  it('bursts the 100 px platform into 16 chunks, one every 6.25 px across its middle row, 5 px down', () => {
    const explosion: Explosion = new Explosion(
      BLOCK_AT_100_200,
      givenRolls(0.5),
    );

    expect(explosion.pieces).toHaveLength(CHUNK_COUNT);
    expect(explosion.pieces.map(chunk => chunk.position)).toEqual(
      Array.from({length: 16}, (_, i) => aPoint(100 + (i + 0.5) * 6.25, 205)),
    );
  });

  it('gives the chunks each variant in turn', () => {
    const explosion: Explosion = new Explosion(
      BLOCK_AT_100_200,
      givenRolls(0.5),
    );

    expect(explosion.pieces.map(chunk => chunk.variant)).toEqual(
      Array.from({length: 16}, (_, i) => i % CHUNK_SHAPES.length),
    );
  });

  it('throws the chunks up faster than the platform rises, by 4 px a tick for a lift roll of 0.5, then lets them fall back by 0.35 px a tick each tick', () => {
    const explosion: Explosion = new Explosion(
      BLOCK_AT_100_200,
      givenRolls(0.5),
    );
    const ys: number[] = [explosion.pieces[0].position.y];

    explosion.move();
    ys.push(explosion.pieces[0].position.y);
    explosion.move();
    ys.push(explosion.pieces[0].position.y);

    expect(ys[1] - ys[0]).toBeCloseTo(-3 - 4 + 0.35);
    expect(ys[2] - ys[1]).toBeCloseTo(-3 - 4 + 0.7);
  });

  it('is done after its 24 ticks, not after 23', () => {
    const explosion: Explosion = new Explosion(
      BLOCK_AT_100_200,
      givenRolls(0.5),
    );

    moveTimes(explosion, 23);
    const doneAfter23: boolean = explosion.done;
    explosion.move();

    expect(doneAfter23).toBe(false);
    expect(explosion.done).toBe(true);
  });

  it('accepts a visitor as an explosion', () => {
    const explosion: Explosion = new Explosion(
      BLOCK_AT_100_200,
      givenRolls(0.5),
    );
    const visitor: BoardVisitor = givenABoardVisitor();

    explosion.accept(visitor);

    expect(visitor.visitExplosion).toHaveBeenCalledWith(explosion);
    expect(visitor.visitGlassShards).not.toHaveBeenCalled();
  });
});
