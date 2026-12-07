import type { Size } from '../geometry/geometry';
import type { Theme } from '../theme/theme';
import { createBackdrop } from '../board/backdrop-sprite';
import { BallSprite, createBallSprite } from '../ball/ball-sprite';
import { BasicPlatformSprite, createBasicPlatformSprite } from '../platform/basic-platform/basic-platform-sprite';
import { createGlassPlatformSprite, GlassPlatformSprite } from '../platform/glass-platform/glass-platform-sprite';
import { createGlassShardsSprite, GlassShardsSprite } from '../platform/glass-platform/glass-shards-sprite';
import { createStickyPlatformSprite, StickyPlatformSprite } from '../platform/sticky-platform/sticky-platform-sprite';
import { createLifeSprite, LifeSprite } from '../item/life/life-sprite';
import { createStarLayers, StarLayers } from '../starfield/star-layers';

// Every image of the game, drawn once when the page loads; a frame only copies them onto the board.
export type Sprites = {
    backdrop: HTMLCanvasElement,
    ball: BallSprite,
    platform: BasicPlatformSprite,
    glassPlatform: GlassPlatformSprite,
    glassShards: GlassShardsSprite,
    stickyPlatform: StickyPlatformSprite,
    life: LifeSprite,
    starLayers: StarLayers,
};

export function createSprites(theme: Theme, board: Size): Sprites {
    return {
        backdrop: createBackdrop(theme, board),
        ball: createBallSprite(theme),
        platform: createBasicPlatformSprite(theme),
        glassPlatform: createGlassPlatformSprite(theme),
        glassShards: createGlassShardsSprite(theme),
        stickyPlatform: createStickyPlatformSprite(theme),
        life: createLifeSprite(theme),
        starLayers: createStarLayers(theme, board),
    };
}
