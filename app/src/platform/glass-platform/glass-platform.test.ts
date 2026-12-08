import type {BoardVisitor} from '../../renderer/board-visitor';
import type {CollisionVisitor} from '../../collision/collision-visitor';
import {aContact, type Contact} from '../../collision/contact';
import {GlassPlatform} from './glass-platform';
import {BreakCause} from '../break-cause';
import {givenAGlassPlatform} from '../../test/fixtures/platforms';
import {aPoint} from '../../geometry/point';

const ON_TOP: Contact = aContact('top', aPoint(150, 190));

function moveTimes(platform: GlassPlatform, times: number): void {
  for (let move = 0; move < times; move++) {
    platform.move();
  }
}

describe('GlassPlatform', () => {
  it('moves by its speed and remembers where it was', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });

    platform.move();

    expect(platform.previousPosition).toEqual(aPoint(100, 200));
    expect(platform.position).toEqual(aPoint(100, 197));
  });

  it('reports itself once it is over the top of the board', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 2),
      speed: -3,
    });
    platform.overTop = jest.fn();

    platform.move();

    expect(platform.overTop).toHaveBeenCalledWith(platform);
  });

  it('has the material it was made with: friction 0.1, bounce 0.3, break speed 5 and slowdown 0.2', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 200),
      speed: -3,
      friction: 0.1,
      bounce: 0.3,
      breakSpeed: 5,
      breakSlowdown: 0.2,
    });

    expect(platform).toMatchObject({
      friction: 0.1,
      bounce: 0.3,
      breakSpeed: 5,
      breakSlowdown: 0.2,
    });
  });

  it('collides as a breakable', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });
    const visitor: CollisionVisitor = {
      onWall: jest.fn(),
      onSolid: jest.fn(),
      onBreakable: jest.fn(),
      onTrap: jest.fn(),
      onPickup: jest.fn(),
    };

    platform.collide(visitor, ON_TOP);

    expect(visitor.onBreakable).toHaveBeenCalledWith(platform, ON_TOP);
    expect(visitor.onSolid).not.toHaveBeenCalled();
  });

  it('stays whole and uncracked while nothing lands on it', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      crackingDurationTicks: 30,
    });
    platform.broken = jest.fn();

    moveTimes(platform, 100);

    expect(platform.crackStage).toBe(0);
    expect(platform.broken).not.toHaveBeenCalled();
  });

  it('breaks from its cracks 30 moves after it starts cracking, for a crack time of 30 ticks', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      crackingDurationTicks: 30,
    });
    platform.broken = jest.fn();

    platform.crack();
    moveTimes(platform, 29);
    expect(platform.broken).not.toHaveBeenCalled();

    platform.move();
    expect(platform.broken).toHaveBeenCalledWith(platform, BreakCause.Cracked);
  });

  it('keeps its first crack time when cracked again: still breaking 30 moves after the first crack', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      crackingDurationTicks: 30,
    });
    platform.broken = jest.fn();

    platform.crack();
    moveTimes(platform, 20);
    platform.crack();
    moveTimes(platform, 10);

    expect(platform.broken).toHaveBeenCalledTimes(1);
  });

  it('shows its cracks in 3 stages over the 30 ticks: stage 1 from the crack, 2 after 10 moves, 3 after 20', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      crackingDurationTicks: 30,
    });

    platform.crack();
    const stages: number[] = [platform.crackStage];
    moveTimes(platform, 9);
    stages.push(platform.crackStage);
    platform.move();
    stages.push(platform.crackStage);
    moveTimes(platform, 10);
    stages.push(platform.crackStage);

    expect(stages).toEqual([1, 1, 2, 3]);
  });

  it('breaks at once from the impact when shattered, and only once however often it is shattered', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
    });
    platform.broken = jest.fn();

    platform.shatter();
    platform.shatter();

    expect(platform.broken).toHaveBeenCalledTimes(1);
    expect(platform.broken).toHaveBeenCalledWith(platform, BreakCause.Impact);
  });

  it('breaks only once, from the impact, when shattered while cracking, also after its 30 crack ticks are over', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      crackingDurationTicks: 30,
    });
    platform.broken = jest.fn();

    platform.crack();
    moveTimes(platform, 10);
    platform.shatter();
    moveTimes(platform, 20);

    expect(platform.broken).toHaveBeenCalledTimes(1);
    expect(platform.broken).toHaveBeenCalledWith(platform, BreakCause.Impact);
  });

  it('accepts a visitor as a glass platform', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 200),
      speed: 0,
    });
    const visitor: BoardVisitor = {
      visitBall: jest.fn(),
      visitPlatform: jest.fn(),
      visitGlassPlatform: jest.fn(),
      visitStickyPlatform: jest.fn(),
      visitGlassShards: jest.fn(),
      visitLife: jest.fn(),
      visitFloatingText: jest.fn(),
      visitFireball: jest.fn(),
      visitExplosion: jest.fn(),
    };

    platform.accept(visitor);

    expect(visitor.visitGlassPlatform).toHaveBeenCalledWith(platform);
    expect(visitor.visitPlatform).not.toHaveBeenCalled();
  });
});
