import {
  PlatformFactory,
  type PlatformFactoryConfiguration,
} from './platform-factory';
import type {Platform} from './platform';
import {PlatformKind} from './platform-kind';
import {BasicPlatform} from './basic-platform/basic-platform';
import {GlassPlatform} from './glass-platform/glass-platform';
import {StickyPlatform} from './sticky-platform/sticky-platform';
import {IcePlatform} from './ice-platform/ice-platform';
import {aPoint} from 'korimsoft-korimath';

const BASIC_0_4_AND_THE_OTHERS_0_05_EACH: PlatformFactoryConfiguration = {
  chances: {
    [PlatformKind.Basic]: 0.4,
    [PlatformKind.Glass]: 0.05,
    [PlatformKind.Sticky]: 0.05,
    [PlatformKind.Ice]: 0.05,
  },
  speedPerTick: -3,
  basic: {friction: 0.5, bounce: 0.25, topSpeedShare: 1, cornerKick: 0.5},
  glass: {
    friction: -0.2,
    bounce: 0.3,
    topSpeedShare: 0.9,
    cornerKick: 0.4,
    breakSpeed: 5,
    breakSlowdown: 0.2,
    crackingDurationTicks: 38,
  },
  sticky: {friction: 0.6, bounce: 0, topSpeedShare: 0.4, cornerKick: 0.1},
  ice: {friction: -0.9, bounce: 0.2, topSpeedShare: 0.8, cornerKick: 0.3},
};

describe('PlatformFactory', () => {
  const factory: PlatformFactory = new PlatformFactory(
    BASIC_0_4_AND_THE_OTHERS_0_05_EACH,
  );

  it.each([
    {
      kind: PlatformKind.Basic,
      roll: 0.39,
      slice: 'under 0.4',
      type: BasicPlatform,
      material: {
        friction: 0.5,
        bounce: 0.25,
        topSpeedShare: 1,
        cornerKick: 0.5,
      },
    },
    {
      kind: PlatformKind.Glass,
      roll: 0.41,
      slice: 'between 0.4 and 0.4 + 0.05',
      type: GlassPlatform,
      material: {
        friction: -0.2,
        bounce: 0.3,
        topSpeedShare: 0.9,
        cornerKick: 0.4,
        breakSpeed: 5,
        breakSlowdown: 0.2,
      },
    },
    {
      kind: PlatformKind.Sticky,
      roll: 0.46,
      slice: 'between 0.45 and 0.45 + 0.05',
      type: StickyPlatform,
      material: {friction: 0.6, bounce: 0, topSpeedShare: 0.4, cornerKick: 0.1},
    },
    {
      kind: PlatformKind.Ice,
      roll: 0.51,
      slice: 'between 0.5 and 0.5 + 0.05',
      type: IcePlatform,
      material: {
        friction: -0.9,
        bounce: 0.2,
        topSpeedShare: 0.8,
        cornerKick: 0.3,
      },
    },
  ])(
    'makes a $kind platform where it is asked, with the speed and the $kind material $material, for a roll of $roll, $slice',
    ({kind, roll, type, material}) => {
      const platform: Platform | undefined = factory.getPlatform(
        roll,
        aPoint(40, 500),
      );

      expect(platform).toBeInstanceOf(type);
      expect(platform).toMatchObject({
        kind,
        position: aPoint(40, 500),
        speed: -3,
        ...material,
      });
    },
  );

  it('makes nothing for a roll of 0.55, past all the chances', () => {
    expect(factory.getPlatform(0.55, aPoint(40, 500))).toBeUndefined();
  });
});
