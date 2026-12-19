import type {BoardVisitor} from '../../renderer/board-visitor';
import type {CollisionVisitor} from '../../collision/collision-visitor';
import {aContact, type Contact} from '../../collision/contact';
import {GlassPlatform} from './glass-platform';
import {BreakCause} from '../break-cause';
import {givenAGlassPlatform} from '../../test/fixtures/platforms';
import {aPoint} from 'korimsoft-korimath';

const ON_TOP: Contact = aContact('top', aPoint(150, 190));

function moveTimes(platform: GlassPlatform, times: number): void {
  for (let move = 0; move < times; move++) {
    platform.move();
  }
}

function landTimes(platform: GlassPlatform, times: number): void {
  for (let landing = 0; landing < times; landing++) {
    platform.land(0);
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

  it('reports itself once it is wholly over the top of the board: 10 px tall, at -10 after a move of 3 from -7', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, -7),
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

    expect(platform.hitPoints).toBe(1);
    expect(platform.crackStage).toBe(0);
    expect(platform.broken).not.toHaveBeenCalled();
  });

  it('shatters from the impact of a landing at its break speed of 5 px a move, and tells the ball so', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      breakSpeed: 5,
    });
    platform.broken = jest.fn();

    const shattered: boolean = platform.land(5);

    expect(shattered).toBe(true);
    expect(platform.broken).toHaveBeenCalledWith(platform, BreakCause.Impact);
  });

  it('loses half its hit points and 1/30 more for the contact from a landing at 2.5 px a move, half its break speed of 5, and stays whole', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      breakSpeed: 5,
      crackingDurationTicks: 30,
    });
    platform.broken = jest.fn();

    const shattered: boolean = platform.land(2.5);

    expect(shattered).toBe(false);
    expect(platform.hitPoints).toBeCloseTo(1 - 0.5 - 1 / 30);
    expect(platform.broken).not.toHaveBeenCalled();
  });

  it('takes no impact damage from a ball rising away from it, only the contact', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      crackingDurationTicks: 30,
    });

    platform.land(-2);

    expect(platform.hitPoints).toBeCloseTo(1 - 1 / 30);
  });

  it('breaks from its cracks after 30 contacts without impact, for a crack time of 30 ticks', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      crackingDurationTicks: 30,
    });
    platform.broken = jest.fn();

    landTimes(platform, 29);
    expect(platform.broken).not.toHaveBeenCalled();

    const shattered: boolean = platform.land(0);
    expect(shattered).toBe(false);
    expect(platform.broken).toHaveBeenCalledWith(platform, BreakCause.Cracked);
  });

  it('cracks no further while nothing touches it: 10 contacts of 30, then 100 moves, and it is still whole at stage 2', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      crackingDurationTicks: 30,
    });
    platform.broken = jest.fn();

    landTimes(platform, 10);
    moveTimes(platform, 100);

    expect(platform.crackStage).toBe(2);
    expect(platform.broken).not.toHaveBeenCalled();
  });

  it('shows its cracks in 3 stages over its hit points: stage 1 from the first contact, 2 after a third of them is gone, 3 after two thirds', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      crackingDurationTicks: 30,
    });

    platform.land(0);
    const stages: number[] = [platform.crackStage];
    landTimes(platform, 8);
    stages.push(platform.crackStage);
    platform.land(0);
    stages.push(platform.crackStage);
    landTimes(platform, 10);
    stages.push(platform.crackStage);

    expect(stages).toEqual([1, 1, 2, 3]);
  });

  it('shatters from a landing slower than its break speed once cracked: 3 px a move takes 0.6, more than the 0.5 left after 15 contacts of 30', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      breakSpeed: 5,
      crackingDurationTicks: 30,
    });
    platform.broken = jest.fn();

    landTimes(platform, 15);
    const shattered: boolean = platform.land(3);

    expect(shattered).toBe(true);
    expect(platform.broken).toHaveBeenCalledWith(platform, BreakCause.Impact);
  });

  it('breaks only once however often it is landed on after', () => {
    const platform: GlassPlatform = givenAGlassPlatform({
      position: aPoint(100, 400),
      speed: -3,
      breakSpeed: 5,
      crackingDurationTicks: 30,
    });
    platform.broken = jest.fn();

    platform.land(5);
    platform.land(5);
    landTimes(platform, 30);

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
