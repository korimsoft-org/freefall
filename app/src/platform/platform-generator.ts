import type { Size } from '../geometry/geometry';
import { BasicPlatform, BASIC_PLATFORM_WIDTH } from './basic-platform/basic-platform';

const MINIMUM_PLATFORM_DISTANCE = 30;

export class PlatformGenerator {
    boardDimensions: Size;
    yOrigin: number;
    platformSpeed: number;
    platformFriction: number;
    lastPlatform: BasicPlatform = new BasicPlatform({ x: 0, y: 0 }, 0, 0);

    constructor(boardDimensions: Size, platformSpeed: number, platformFriction: number) {
        this.boardDimensions = boardDimensions;
        this.platformSpeed = platformSpeed;
        this.platformFriction = platformFriction;
        this.yOrigin = boardDimensions.height;
    }

    nextPlatform(): BasicPlatform | undefined {
        if (this.yOrigin - this.lastPlatform.position.y <= MINIMUM_PLATFORM_DISTANCE) {
            return undefined;
        }
        const xOrigin = Math.floor(Math.random() * (this.boardDimensions.width - BASIC_PLATFORM_WIDTH));
        this.lastPlatform = new BasicPlatform({ x: xOrigin, y: this.yOrigin }, this.platformSpeed, this.platformFriction);
        return this.lastPlatform;
    }
}
