import type { Point, Size } from '../geometry/geometry';
import { PLATFORM_WIDTH, type Platform } from './platform';

const MINIMUM_PLATFORM_DISTANCE = 30;

export type PlatformFactory = (position: Point) => Platform;

export class PlatformGenerator {
    boardDimensions: Size;
    yOrigin: number;
    lastPlatform?: Platform;

    constructor(boardDimensions: Size) {
        this.boardDimensions = boardDimensions;
        this.yOrigin = boardDimensions.height;
    }

    nextPlatform(make: PlatformFactory): Platform | undefined {
        if (this.lastPlatform && this.yOrigin - this.lastPlatform.position.y <= MINIMUM_PLATFORM_DISTANCE) {
            return undefined;
        }
        const xOrigin: number = Math.floor(Math.random() * (this.boardDimensions.width - PLATFORM_WIDTH));
        this.lastPlatform = make({ x: xOrigin, y: this.yOrigin });
        return this.lastPlatform;
    }
}
