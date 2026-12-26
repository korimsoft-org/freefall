import {ObjectGenerator} from './object-generator';
import {PlatformGenerator} from '../platform/platform-generator';
import {PlatformFactory} from '../platform/platform-factory';
import type {Platform} from '../platform/platform';
import {BasicPlatform} from '../platform/basic-platform/basic-platform';
import {GlassPlatform} from '../platform/glass-platform/glass-platform';
import type {Item} from '../item/item';
import {Life} from '../item/life/life';
import type {SpawningConfig} from '../game/game-config';
import {toPlatformFactoryConfiguration} from '../game/motion-per-tick';
import {
  givenRolls,
  PLATFORM_SPEED_3_PER_TICK_UP,
} from '../test/fixtures/fixtures';
import type {Random} from '../chance/random';
import {
  NO_GLASS,
  NO_ICE,
  NO_STICKY,
  givenOnlyBasicPlatforms,
} from '../test/fixtures/platforms';
import {aSize} from '../geometry/size';
import {aPoint} from 'korimsoft-korimath';

const BOARD_300_BY_500 = aSize(300, 500);
const TICK_LENGTH_MS = 20;
const HALF_PLATFORMS_ONE_IN_100_WITH_A_LIFE: SpawningConfig =
  givenOnlyBasicPlatforms({
    chance: 0.5,
    friction: 0,
    bounce: 0.25,
    topSpeedShare: 1,
    cornerKick: 25,
    items: {life: 0.01},
  });

type Generated = {
  generator: ObjectGenerator;
  platforms: Platform[];
  items: Item[];
};

function givenAGenerator(spawning: SpawningConfig, random: Random): Generated {
  const factory: PlatformFactory = new PlatformFactory(
    toPlatformFactoryConfiguration(
      spawning,
      PLATFORM_SPEED_3_PER_TICK_UP,
      TICK_LENGTH_MS,
    ),
  );
  const generator: ObjectGenerator = new ObjectGenerator(
    spawning,
    new PlatformGenerator(BOARD_300_BY_500, factory, random),
    random,
  );
  const platforms: Platform[] = [];
  const items: Item[] = [];
  generator.platformGenerated = platform => platforms.push(platform);
  generator.itemGenerated = item => items.push(item);
  return {generator, platforms, items};
}

describe('ObjectGenerator', () => {
  it('makes nothing when the platform roll is 0.5 or more, for a platform chance of 0.5', () => {
    const {generator, platforms, items}: Generated = givenAGenerator(
      HALF_PLATFORMS_ONE_IN_100_WITH_A_LIFE,
      givenRolls(0.5),
    );

    generator.tick();

    expect(platforms).toEqual([]);
    expect(items).toEqual([]);
  });

  it('makes a platform with no item for a platform roll of 0.49 and an item roll of 0.01, not under the life chance of 0.01', () => {
    const {generator, platforms, items}: Generated = givenAGenerator(
      HALF_PLATFORMS_ONE_IN_100_WITH_A_LIFE,
      givenRolls(0.49, 0.25, 0.01),
    );

    generator.tick();

    expect(platforms).toHaveLength(1);
    expect(platforms[0].position).toEqual(aPoint(50, 500));
    expect(items).toEqual([]);
  });

  it('puts a life on the new platform for an item roll of 0.009, under the life chance of 0.01, at its left end for a place roll of 0 after it', () => {
    const {generator, platforms, items}: Generated = givenAGenerator(
      HALF_PLATFORMS_ONE_IN_100_WITH_A_LIFE,
      givenRolls(0.49, 0.25, 0.009, 0),
    );

    generator.tick();

    expect(items).toHaveLength(1);
    const life: Item = items[0];
    expect(life).toBeInstanceOf(Life);
    expect(life.carrier).toBe(platforms[0]);
    expect(life.position.x).toBe(platforms[0].position.x);
  });

  it('takes its chances from the config it is given: under a platform chance and a life chance of 1, a platform roll and a life roll of 0.99 make one platform and its life', () => {
    const {generator, platforms, items}: Generated = givenAGenerator(
      givenOnlyBasicPlatforms({
        chance: 1,
        friction: 0,
        bounce: 0.25,
        topSpeedShare: 1,
        cornerKick: 25,
        items: {life: 1},
      }),
      givenRolls(0.99),
    );

    generator.tick();

    expect(platforms).toHaveLength(1);
    expect(items).toHaveLength(1);
  });

  it('makes nothing while the last platform is still too close to the bottom, whatever the rolls', () => {
    const {generator, platforms, items}: Generated = givenAGenerator(
      givenOnlyBasicPlatforms({
        chance: 1,
        friction: 0,
        bounce: 0.25,
        topSpeedShare: 1,
        cornerKick: 25,
        items: {life: 1},
      }),
      givenRolls(0),
    );
    generator.tick();

    generator.tick();

    expect(platforms).toHaveLength(1);
    expect(items).toHaveLength(1);
  });

  it('makes the next platform right away once the last one has left the board, though it is still too close to the bottom', () => {
    const {generator, platforms}: Generated = givenAGenerator(
      givenOnlyBasicPlatforms({
        chance: 1,
        friction: 0,
        bounce: 0.25,
        topSpeedShare: 1,
        cornerKick: 25,
        items: {},
      }),
      givenRolls(0),
    );
    generator.tick();

    generator.platformGone(platforms[0]);
    generator.tick();

    expect(platforms).toHaveLength(2);
  });

  describe('with basic platforms at 0.45 and glass at 0.05, stacked on one roll', () => {
    const BASIC_THEN_GLASS: SpawningConfig = {
      basic: {
        chance: 0.45,
        friction: 0,
        bounce: 0.25,
        topSpeedShare: 1,
        cornerKick: 25,
        items: {},
      },
      glass: {...NO_GLASS, chance: 0.05, items: {life: 1}},
      sticky: NO_STICKY,
      ice: NO_ICE,
    };

    it('makes a basic platform for a roll of 0.44, under 0.45', () => {
      const {generator, platforms}: Generated = givenAGenerator(
        BASIC_THEN_GLASS,
        givenRolls(0.44, 0.5),
      );

      generator.tick();

      expect(platforms[0]).toBeInstanceOf(BasicPlatform);
    });

    it('makes a glass platform for a roll of 0.46, between 0.45 and 0.45 + 0.05, with the items of glass: a life for a life chance of 1', () => {
      const {generator, platforms, items}: Generated = givenAGenerator(
        BASIC_THEN_GLASS,
        givenRolls(0.46, 0.5),
      );

      generator.tick();

      expect(platforms[0]).toBeInstanceOf(GlassPlatform);
      expect(items).toHaveLength(1);
    });

    it('makes nothing for a roll of 0.5, past both', () => {
      const {generator, platforms}: Generated = givenAGenerator(
        BASIC_THEN_GLASS,
        givenRolls(0.5),
      );

      generator.tick();

      expect(platforms).toEqual([]);
    });
  });
});
