import type { Size } from '../geometry/geometry';
import { BasicPlatform, BASIC_PLATFORM_WIDTH } from './basic-platform/basic-platform';
import { PLATFORM_SPEED } from './platform-speed';

const MINIMUM_PLATFORM_DISTANCE = 30;

export class PlatformGenerator {
    boardDimensions: Size;
    yOrigin: number;
    lastPlatform: BasicPlatform = new BasicPlatform({ x: 0, y: 0 }, 0);

    constructor(boardDimensions: Size) {
        this.boardDimensions = boardDimensions;
        this.yOrigin = boardDimensions.height;
    }

    nextPlatform(): BasicPlatform | undefined {
        if (this.yOrigin - this.lastPlatform.position.y <= MINIMUM_PLATFORM_DISTANCE) {
            return undefined;
        }
        const xOrigin = Math.floor(Math.random() * (this.boardDimensions.width - BASIC_PLATFORM_WIDTH));
        this.lastPlatform = new BasicPlatform({ x: xOrigin, y: this.yOrigin }, PLATFORM_SPEED);
        return this.lastPlatform;
    }
}
