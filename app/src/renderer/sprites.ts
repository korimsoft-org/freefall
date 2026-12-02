import type { Size } from '../geometry/geometry';
import type { Theme } from '../theme/theme';
import { ART_PIXEL } from '../pixel-art/pixel-art';
import { createBackdrop } from '../board/backdrop-sprite';
import { BallSprite, createBallSprite } from '../ball/ball-sprite';
import { createPlatformSprite, PlatformSprite } from '../platform/platform-sprite';
import { createStarLayers, StarLayers } from '../starfield/star-layers';

// Every image of the game, drawn once when the page loads; a frame only copies them onto the board.
export type Sprites = {
    backdrop: HTMLCanvasElement,
    ball: BallSprite,
    platform: PlatformSprite,
    starLayers: StarLayers,
};

export function createSprites(theme: Theme, board: Size): Sprites {
    const boardArt = { width: board.width / ART_PIXEL, height: board.height / ART_PIXEL };
    return {
        backdrop: createBackdrop(theme, boardArt),
        ball: createBallSprite(theme),
        platform: createPlatformSprite(theme),
        starLayers: createStarLayers(theme, boardArt),
    };
}
