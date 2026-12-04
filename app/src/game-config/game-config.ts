import type { ItemKind } from '../item/item';
import gameConfigJson from '../../resources/config/game-config.json';

export type PlatformKind = 'basic';

export type ItemChances = Partial<Record<ItemKind, number>>;

export type PlatformSpawning = {
    chance: number,
    friction: number,
    items: ItemChances,
};

export type SpawningConfig = Record<PlatformKind, PlatformSpawning>;

export type LivesConfig = {
    start: number,
    max: number,
};

export type RespawnConfig = {
    passThroughMs: number,
};

export type MotionConfig = {
    platformRiseSpeed: number,
    gravity: number,
    sidewaysTopSpeed: number,
    sidewaysAcceleration: number,
    airFriction: number,
    minimalUserControlShare: number,
};

export type GameConfig = {
    lives: LivesConfig,
    respawn: RespawnConfig,
    motion: MotionConfig,
    spawning: SpawningConfig,
};

export const GAME_CONFIG: GameConfig = gameConfigJson;
