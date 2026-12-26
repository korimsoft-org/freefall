import {
  toAccelerationPerTick,
  toMotionPerTick,
  toPlatformFactoryConfiguration,
  toSpeedPerTick,
  type MotionPerTick,
} from './motion-per-tick';
import type {MotionConfig, SpawningConfig} from './game-config';
import type {PlatformFactoryConfiguration} from '../platform/platform-factory';
import {PlatformKind} from '../platform/platform-kind';

const MOTION: MotionConfig = {
  platformRiseSpeed: 150,
  gravity: 250,
  sidewaysTopSpeed: 325,
  sidewaysAcceleration: 3250,
  airFriction: 2500,
  minimalUserControlShare: 0.15,
};

describe('toMotionPerTick', () => {
  it('turns 150 px/s rising, 250 px/s² gravity, 325 px/s sideways top speed, 3250 px/s² acceleration and 2500 px/s² air friction into −3, 0.1, 6.5, 1.3 and 1 per 20 ms tick', () => {
    const motion: MotionPerTick = toMotionPerTick(MOTION, 20);

    expect(motion.platformSpeed).toBeCloseTo(-3);
    expect(motion.gravity).toBeCloseTo(0.1);
    expect(motion.sideways.topSpeed).toBeCloseTo(6.5);
    expect(motion.sideways.acceleration).toBeCloseTo(1.3);
    expect(motion.sideways.airFriction).toBeCloseTo(1);
  });

  it('scales speeds with the tick and accelerations with its square: at 40 ms ticks, −6, 0.4, 13, 5.2 and 4', () => {
    const motion: MotionPerTick = toMotionPerTick(MOTION, 40);

    expect(motion.platformSpeed).toBeCloseTo(-6);
    expect(motion.gravity).toBeCloseTo(0.4);
    expect(motion.sideways.topSpeed).toBeCloseTo(13);
    expect(motion.sideways.acceleration).toBeCloseTo(5.2);
    expect(motion.sideways.airFriction).toBeCloseTo(4);
  });

  it('keeps the minimal user control share of 0.15, a share and not a rate, whatever the tick', () => {
    const motion: MotionPerTick = toMotionPerTick(MOTION, 40);

    expect(motion.sideways.minimalUserControlShare).toBe(0.15);
  });
});

describe('toAccelerationPerTick', () => {
  it('turns 2500 px/s² into 1 px per 20 ms tick squared', () => {
    expect(toAccelerationPerTick(2500, 20)).toBeCloseTo(1);
  });
});

describe('toSpeedPerTick', () => {
  it('turns 250 px/s into 5 px per 20 ms tick', () => {
    expect(toSpeedPerTick(250, 20)).toBeCloseTo(5);
  });
});

describe('toPlatformFactoryConfiguration', () => {
  const SPAWNING: SpawningConfig = {
    basic: {
      chance: 0.45,
      friction: 2500,
      bounce: 0.25,
      topSpeedShare: 1,
      cornerKick: 25,
      items: {},
    },
    glass: {
      chance: 0.05,
      friction: -1250,
      bounce: 0.3,
      topSpeedShare: 1,
      cornerKick: 25,
      breakSpeed: 250,
      breakSlowdown: 0.2,
      crackMs: 750,
      items: {},
    },
    sticky: {
      chance: 0.04,
      friction: 1250,
      bounce: 0,
      topSpeedShare: 0.4,
      cornerKick: 5,
      items: {},
    },
    ice: {
      chance: 0.03,
      friction: -2500,
      bounce: 0.2,
      topSpeedShare: 0.9,
      cornerKick: 10,
      items: {},
    },
  };

  it("keeps the kinds' chances and turns the platform kinds into 20 ms ticks: frictions of 2500, −1250, 1250 and −2500 px/s² into 1, −0.5, 0.5 and −1, a 250 px/s break speed into 5, and 750 ms of cracking into 38 ticks, rounded up", () => {
    const ticks: PlatformFactoryConfiguration = toPlatformFactoryConfiguration(
      SPAWNING,
      -3,
      20,
    );

    expect(ticks.chances).toEqual({
      [PlatformKind.Basic]: 0.45,
      [PlatformKind.Glass]: 0.05,
      [PlatformKind.Sticky]: 0.04,
      [PlatformKind.Ice]: 0.03,
    });
    expect(ticks.speedPerTick).toBe(-3);
    expect(ticks.basic.friction).toBeCloseTo(1);
    expect(ticks.glass.friction).toBeCloseTo(-0.5);
    expect(ticks.sticky.friction).toBeCloseTo(0.5);
    expect(ticks.ice.friction).toBeCloseTo(-1);
    expect(ticks.glass.breakSpeed).toBeCloseTo(5);
    expect(ticks.glass.crackingDurationTicks).toBe(38);
  });

  it.each([
    [
      'the break slowdown of the glass platform',
      0.2,
      (ticks: PlatformFactoryConfiguration): number =>
        ticks.glass.breakSlowdown,
    ],
    [
      'the bounce of the basic platform',
      0.25,
      (ticks: PlatformFactoryConfiguration): number => ticks.basic.bounce,
    ],
    [
      'the bounce of the glass platform',
      0.3,
      (ticks: PlatformFactoryConfiguration): number => ticks.glass.bounce,
    ],
    [
      'the bounce of the sticky platform',
      0,
      (ticks: PlatformFactoryConfiguration): number => ticks.sticky.bounce,
    ],
    [
      'the top speed share of the basic platform',
      1,
      (ticks: PlatformFactoryConfiguration): number =>
        ticks.basic.topSpeedShare,
    ],
    [
      'the top speed share of the glass platform',
      1,
      (ticks: PlatformFactoryConfiguration): number =>
        ticks.glass.topSpeedShare,
    ],
    [
      'the top speed share of the sticky platform',
      0.4,
      (ticks: PlatformFactoryConfiguration): number =>
        ticks.sticky.topSpeedShare,
    ],
    [
      'the bounce of the ice platform',
      0.2,
      (ticks: PlatformFactoryConfiguration): number => ticks.ice.bounce,
    ],
    [
      'the top speed share of the ice platform',
      0.9,
      (ticks: PlatformFactoryConfiguration): number => ticks.ice.topSpeedShare,
    ],
  ])(
    'keeps %s, a share and not a rate, whatever the tick: %d at 40 ms ticks',
    (
      _share: string,
      share: number,
      shareOf: (ticks: PlatformFactoryConfiguration) => number,
    ) => {
      expect(shareOf(toPlatformFactoryConfiguration(SPAWNING, -3, 40))).toBe(
        share,
      );
    },
  );

  it('turns corner kicks of 25, 5 and 10 px/s into 0.5, 0.1 and 0.2 px per 20 ms tick', () => {
    const ticks: PlatformFactoryConfiguration = toPlatformFactoryConfiguration(
      SPAWNING,
      -3,
      20,
    );

    expect(ticks.basic.cornerKick).toBeCloseTo(0.5);
    expect(ticks.sticky.cornerKick).toBeCloseTo(0.1);
    expect(ticks.ice.cornerKick).toBeCloseTo(0.2);
  });
});
