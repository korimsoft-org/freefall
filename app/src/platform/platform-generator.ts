import type { Size } from '../geometry/geometry';
import { Platform, PLATFORM_SPEED, PLATFORM_WIDTH } from './platform';

const MINIMUM_PLATFORM_DISTANCE = 30;
const PLATFORM_PROBABILITY = .5;

export class PlatformGenerator {
    boardDimensions: Size;
    yOrigin: number;
    lastPlatform: Platform = new Platform({ x: 0, y: 0 }, 0);
    platformGenerated: (platform: Platform) => void = () => {};

    constructor(boardDimensions: Size) {
        this.boardDimensions = boardDimensions;
        this.yOrigin = boardDimensions.height;
    }

    randomPlatform(): void {
        if (Math.random() < PLATFORM_PROBABILITY && this.yOrigin - this.lastPlatform.position.y > MINIMUM_PLATFORM_DISTANCE) {
            const xOrigin = Math.floor(Math.random() * (this.boardDimensions.width - PLATFORM_WIDTH));
            const platform = new Platform({ x: xOrigin, y: this.yOrigin }, PLATFORM_SPEED);
            this.lastPlatform = platform;
            this.platformGenerated(platform);
        }
    }
}
