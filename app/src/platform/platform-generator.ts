import type { Size } from '../geometry/geometry';
import { BasicPlatform, BASIC_PLATFORM_WIDTH } from './basic-platform/basic-platform';
import { PLATFORM_SPEED } from './platform-speed';

const MINIMUM_PLATFORM_DISTANCE = 30;
const PLATFORM_PROBABILITY = .5;

export class PlatformGenerator {
    boardDimensions: Size;
    yOrigin: number;
    lastPlatform: BasicPlatform = new BasicPlatform({ x: 0, y: 0 }, 0);
    platformGenerated: (platform: BasicPlatform) => void = () => {};

    constructor(boardDimensions: Size) {
        this.boardDimensions = boardDimensions;
        this.yOrigin = boardDimensions.height;
    }

    randomPlatform(): void {
        if (Math.random() < PLATFORM_PROBABILITY && this.yOrigin - this.lastPlatform.position.y > MINIMUM_PLATFORM_DISTANCE) {
            const xOrigin = Math.floor(Math.random() * (this.boardDimensions.width - BASIC_PLATFORM_WIDTH));
            const platform = new BasicPlatform({ x: xOrigin, y: this.yOrigin }, PLATFORM_SPEED);
            this.lastPlatform = platform;
            this.platformGenerated(platform);
        }
    }
}
