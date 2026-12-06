import type { Size } from '../geometry/geometry';
import { PLATFORM_WIDTH, type Platform } from './platform';
import type { PlatformFactory } from './platform-factory';

const MINIMUM_PLATFORM_DISTANCE = 30;

export class PlatformGenerator {
    boardDimensions: Size;
    yOrigin: number;
    lastPlatform?: Platform;
    private readonly factory: PlatformFactory;

    constructor(boardDimensions: Size, factory: PlatformFactory) {
        this.boardDimensions = boardDimensions;
        this.yOrigin = boardDimensions.height;
        this.factory = factory;
    }

    nextPlatform(): Platform | undefined {
        if (this.lastPlatform && this.yOrigin - this.lastPlatform.position.y <= MINIMUM_PLATFORM_DISTANCE) {
            return undefined;
        }
        const kindRoll: number = Math.random();
        const xOrigin: number = Math.floor(Math.random() * (this.boardDimensions.width - PLATFORM_WIDTH));
        const platform: Platform | undefined = this.factory.getRandom(kindRoll, { x: xOrigin, y: this.yOrigin });
        if (platform) {
            this.lastPlatform = platform;
        }
        return platform;
    }
}
