import type {Size} from '../geometry/geometry';
import type {Theme} from '../theme/theme';
import {createBackdrop} from '../board/backdrop-sprite';
import {BallSprite, createBallSprite} from '../ball/ball-sprite';
import type {PlacedSprite} from '../pixel-art/board-sprite';
import {createBasicPlatformSprite} from '../platform/basic-platform/basic-platform-sprite';
import {
  createGlassPlatformSprite,
  GlassPlatformSprite,
} from '../platform/glass-platform/glass-platform-sprite';
import {createGlassShardsSprite} from '../platform/glass-platform/glass-shards-sprite';
import {createStickyPlatformSprite} from '../platform/sticky-platform/sticky-platform-sprite';
import {createIcePlatformSprite} from '../platform/ice-platform/ice-platform-sprite';
import type {PlatformSprite} from '../platform/platform-sprite';
import {createLifeSprite} from '../item/life/life-sprite';
import {createFireballSprite} from '../item/fireball/fireball-sprite';
import {createWormholeItemSprite} from '../item/wormhole/wormhole-item-sprite';
import {createExplosionSprite} from '../explosion/explosion-sprite';
import {
  createWormholeGatesSprite,
  type WormholeGatesSprite,
} from '../wormhole/wormhole-gates-sprite';
import type {DebrisSprite} from '../debris/debris-sprite';
import {
  createFloatingTextSprite,
  FloatingTextSprite,
} from '../floating-text/floating-text-sprite';
import {createStarLayers, StarLayers} from '../starfield/star-layers';

import {
  createWarpGlowSprite,
  type WarpGlowSprite,
} from '../wormhole/warp-glow-sprite';

// Every image of the game, drawn once when the page loads; a frame only copies them onto the board.
export type Sprites = {
  backdrop: HTMLCanvasElement;
  ball: BallSprite;
  platform: PlatformSprite;
  glassPlatform: GlassPlatformSprite;
  glassShards: DebrisSprite;
  stickyPlatform: PlatformSprite;
  icePlatform: PlatformSprite;
  life: PlacedSprite;
  fireball: PlacedSprite;
  wormhole: PlacedSprite;
  explosion: DebrisSprite;
  wormholeGates: WormholeGatesSprite;
  warpGlow: WarpGlowSprite;
  floatingText: FloatingTextSprite;
  starLayers: StarLayers;
};

export function createSprites(theme: Theme, board: Size): Sprites {
  return {
    backdrop: createBackdrop(theme, board),
    ball: createBallSprite(theme),
    platform: createBasicPlatformSprite(theme),
    glassPlatform: createGlassPlatformSprite(theme),
    glassShards: createGlassShardsSprite(theme),
    stickyPlatform: createStickyPlatformSprite(theme),
    icePlatform: createIcePlatformSprite(theme),
    life: createLifeSprite(theme),
    fireball: createFireballSprite(theme),
    wormhole: createWormholeItemSprite(theme),
    explosion: createExplosionSprite(theme),
    wormholeGates: createWormholeGatesSprite(theme, board),
    warpGlow: createWarpGlowSprite(theme),
    floatingText: createFloatingTextSprite(theme),
    starLayers: createStarLayers(theme, board),
  };
}
