import type {BoardVisitor} from '../../renderer/board-visitor';
import {aPoint} from 'korimsoft-korimath';
import type {DebrisSource} from '../../debris/debris';
import {GlassShards, SHARD_COUNT} from './glass-shards';
import {givenRolls} from '../../test/fixtures/fixtures';
import {givenABoardVisitor} from '../../test/fixtures/visitors';
import {aSize} from '../../geometry/size';

const PANE_AT_100_200: DebrisSource = {
  position: aPoint(100, 200),
  size: aSize(100, 10),
  speed: -3,
};

function moveTimes(shards: GlassShards, times: number): void {
  for (let move = 0; move < times; move++) {
    shards.move();
  }
}

describe('GlassShards', () => {
  it('breaks the 100 px pane into 10 pieces, one every 10 px across its middle row, 5 px down', () => {
    const shards: GlassShards = new GlassShards(
      PANE_AT_100_200,
      givenRolls(0.5),
    );

    expect(shards.pieces).toHaveLength(SHARD_COUNT);
    expect(shards.pieces.map(piece => piece.position)).toEqual(
      Array.from({length: 10}, (_, i) => aPoint(105 + 10 * i, 205)),
    );
  });

  it("lets the pieces fall faster by 0.4 px a tick each move, starting from the pane's speed for a lift roll of 0", () => {
    const shards: GlassShards = new GlassShards(PANE_AT_100_200, givenRolls(0));
    const ys: number[] = [shards.pieces[0].position.y];

    shards.move();
    ys.push(shards.pieces[0].position.y);
    shards.move();
    ys.push(shards.pieces[0].position.y);

    expect(ys[1] - ys[0]).toBeCloseTo(-3 + 0.4);
    expect(ys[2] - ys[1]).toBeCloseTo(-3 + 0.8);
  });

  it('is done after its 20 ticks, not after 19', () => {
    const shards: GlassShards = new GlassShards(
      PANE_AT_100_200,
      givenRolls(0.5),
    );

    moveTimes(shards, 19);
    const doneAfter19: boolean = shards.done;
    shards.move();

    expect(doneAfter19).toBe(false);
    expect(shards.done).toBe(true);
  });

  it('accepts a visitor as glass shards', () => {
    const shards: GlassShards = new GlassShards(
      PANE_AT_100_200,
      givenRolls(0.5),
    );
    const visitor: BoardVisitor = givenABoardVisitor();

    shards.accept(visitor);

    expect(visitor.visitGlassShards).toHaveBeenCalledWith(shards);
    expect(visitor.visitExplosion).not.toHaveBeenCalled();
  });
});
