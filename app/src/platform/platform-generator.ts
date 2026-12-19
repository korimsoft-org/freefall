import type {Size} from '../geometry/geometry';
import {PLATFORM_WIDTH, type Platform} from './platform';
import type {PlatformFactory} from './platform-factory';
import type {Random} from '../chance/random';
import {aPoint} from 'korimsoft-korimath';

const MINIMUM_PLATFORM_DISTANCE = 30;

export class PlatformGenerator {
  boardDimensions: Size;
  yOrigin: number;
  lastPlatform?: Platform;
  private readonly platformFactory: PlatformFactory;
  private readonly random: Random;

  constructor(
    boardDimensions: Size,
    platformFactory: PlatformFactory,
    random: Random,
  ) {
    this.boardDimensions = boardDimensions;
    this.yOrigin = boardDimensions.height;
    this.platformFactory = platformFactory;
    this.random = random;
  }

  nextPlatform(): Platform | undefined {
    if (
      this.lastPlatform &&
      this.yOrigin - this.lastPlatform.position.y <= MINIMUM_PLATFORM_DISTANCE
    ) {
      return undefined;
    }
    const kindRoll: number = this.random();
    const xOrigin: number = Math.floor(
      this.random() * (this.boardDimensions.width - PLATFORM_WIDTH),
    );
    const platform: Platform | undefined = this.platformFactory.getPlatform(
      kindRoll,
      aPoint(xOrigin, this.yOrigin),
    );
    if (platform) {
      this.lastPlatform = platform;
    }
    return platform;
  }

  platformGone(platform: Platform): void {
    if (platform === this.lastPlatform) {
      this.lastPlatform = undefined;
    }
  }
}
