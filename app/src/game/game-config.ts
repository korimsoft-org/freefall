import {ItemKind} from '../item/item';
import type {HighScore} from '../high-scores/high-score';
import {PlatformKind} from '../platform/platform-kind';
import gameConfigJson from '../../resources/config/game-config.json';

export type ItemChances = Partial<Record<ItemKind, number>>;

export type PlatformSpawning = {
  chance: number;
  friction: number;
  bounce: number;
  topSpeedShare: number;
  cornerKick: number;
  items: ItemChances;
};

export type ItemConfig = {
  score: number;
};

export type FireballConfig = ItemConfig & {
  durationMs: number;
  explodeSlowdown: number;
};

export type WormholeConfig = ItemConfig & {
  durationMs: number;
  topBounce: number;
};

export type ItemsConfig = Record<ItemKind, ItemConfig> & {
  [ItemKind.Fireball]: FireballConfig;
  [ItemKind.Wormhole]: WormholeConfig;
};

export type GlassSpawning = PlatformSpawning & {
  breakSpeed: number;
  breakSlowdown: number;
  crackMs: number;
};

export type SpawningConfig = {
  [PlatformKind.Basic]: PlatformSpawning;
  [PlatformKind.Glass]: GlassSpawning;
  [PlatformKind.Sticky]: PlatformSpawning;
  [PlatformKind.Ice]: PlatformSpawning;
};

export type LivesConfig = {
  start: number;
  max: number;
};

export type RespawnConfig = {
  passThroughMs: number;
};

export type MotionConfig = {
  platformRiseSpeed: number;
  gravity: number;
  sidewaysTopSpeed: number;
  sidewaysAcceleration: number;
  airFriction: number;
  minimalUserControlShare: number;
};

export type PlayConfig = {
  lives: LivesConfig;
  respawn: RespawnConfig;
  motion: MotionConfig;
  spawning: SpawningConfig;
  items: ItemsConfig;
  platformBreakScore: number;
  crackedBreakScore: number;
};

export type GameConfig = PlayConfig & {
  highScores: HighScore[];
};

export const GAME_CONFIG: GameConfig = gameConfigJson;
