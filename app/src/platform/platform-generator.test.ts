import {PlatformGenerator} from './platform-generator';
import type {Platform} from './platform';
import {PlatformKind} from './platform-kind';
import {BasicPlatform} from './basic-platform/basic-platform';
import type {PlatformChances} from './platform-factory';
import {givenRolls} from '../test/fixtures/fixtures';
import {givenAPlatformFactory} from '../test/fixtures/platforms';
import {aSize} from '../geometry/size';
import {aPoint} from 'korimsoft-korimath';

const BOARD_300_BY_500 = aSize(300, 500);
const ONLY_BASIC: PlatformChances = {[PlatformKind.Basic]: 1};
const RISING_3_PX_A_MOVE: number = -3;

describe('PlatformGenerator', () => {
  it('makes the platform at the bottom, 0.25 of the way across the 200 px a 100 px platform leaves on a 300 px board for a place roll of 0.25', () => {
    const generator: PlatformGenerator = new PlatformGenerator(
      BOARD_300_BY_500,
      givenAPlatformFactory(ONLY_BASIC, RISING_3_PX_A_MOVE),
      givenRolls(0, 0.25),
    );

    const platform: Platform | undefined = generator.nextPlatform();

    expect(platform).toBeInstanceOf(BasicPlatform);
    expect(platform?.position).toEqual(aPoint(50, 500));
  });

  it('makes nothing when the factory makes nothing for the kind roll: 0.5, past a basic chance of 0.5', () => {
    const generator: PlatformGenerator = new PlatformGenerator(
      BOARD_300_BY_500,
      givenAPlatformFactory({[PlatformKind.Basic]: 0.5}, RISING_3_PX_A_MOVE),
      givenRolls(0.5),
    );

    expect(generator.nextPlatform()).toBeUndefined();
  });

  it('makes the next platform only once the last one has risen more than 30 px: not after 10 moves of 3 px, but after 11', () => {
    const generator: PlatformGenerator = new PlatformGenerator(
      BOARD_300_BY_500,
      givenAPlatformFactory(ONLY_BASIC, RISING_3_PX_A_MOVE),
      givenRolls(0),
    );
    const first: Platform = generator.nextPlatform() as Platform;

    for (let move = 0; move < 10; move++) {
      first.move();
    }
    expect(generator.nextPlatform()).toBeUndefined();

    first.move();
    expect(generator.nextPlatform()).toBeDefined();
  });

  it('makes the next platform right away once the last one has left the board, though it has risen only 3 px', () => {
    const generator: PlatformGenerator = new PlatformGenerator(
      BOARD_300_BY_500,
      givenAPlatformFactory(ONLY_BASIC, RISING_3_PX_A_MOVE),
      givenRolls(0),
    );
    const first: Platform = generator.nextPlatform() as Platform;
    first.move();

    generator.platformGone(first);

    expect(generator.nextPlatform()).toBeDefined();
  });

  it('still waits for the last platform when an older one leaves the board', () => {
    const generator: PlatformGenerator = new PlatformGenerator(
      BOARD_300_BY_500,
      givenAPlatformFactory(ONLY_BASIC, RISING_3_PX_A_MOVE),
      givenRolls(0),
    );
    const first: Platform = generator.nextPlatform() as Platform;
    for (let move = 0; move < 11; move++) {
      first.move();
    }
    const second: Platform = generator.nextPlatform() as Platform;
    second.move();

    generator.platformGone(first);

    expect(generator.nextPlatform()).toBeUndefined();
  });
});
