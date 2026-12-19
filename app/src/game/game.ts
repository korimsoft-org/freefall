import {Ball, BALL_RADIUS} from '../ball/ball';
import {aPoint} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import type {Size} from '../geometry/geometry';
import type {GameState} from '../renderer/renderer';
import type {BoardElement} from '../renderer/board-visitor';
import type {Platform} from '../platform/platform';
import type {PlatformKind} from '../platform/platform-kind';
import {PlatformGenerator} from '../platform/platform-generator';
import {
  PlatformFactory,
  type PlatformFactoryConfiguration,
} from '../platform/platform-factory';
import {isBreakable} from '../platform/breakable-platform';
import {BreakCause} from '../platform/break-cause';
import {GlassShards} from '../platform/glass-platform/glass-shards';
import {ObjectGenerator} from '../object-generator/object-generator';
import type {
  ItemsConfig,
  LivesConfig,
  PlayConfig,
  RespawnConfig,
} from './game-config';
import type {Item, ItemKind, ItemTarget} from '../item/item';
import {BoardEdges} from '../board/board-edges';
import {SpikeTrap} from '../spikes/spike-trap';
import {FloatingText} from '../floating-text/floating-text';
import {Explosion} from '../explosion/explosion';
import {
  toMotionPerTick,
  toPlatformFactoryConfiguration,
  type MotionPerTick,
} from './motion-per-tick';
import {aSize} from '../geometry/size';
import type {Random} from '../chance/random';

export const GAME_LOOP_PERIOD = 20;
export const GENERATOR_LOOP_PERIOD = 200;
export const GENERATOR_TICKS = GENERATOR_LOOP_PERIOD / GAME_LOOP_PERIOD;
export const MAX_CATCH_UP_TICKS = 5;

export type GameParts = {
  ball: Ball;
  edges: BoardEdges;
  spikes: SpikeTrap;
  objectGenerator: ObjectGenerator;
  lives: LivesConfig;
  respawn: RespawnConfig;
  items: ItemsConfig;
  platformBreakScore: number;
  crackedBreakScore: number;
  random: Random;
};

export class Game implements GameState, ItemTarget {
  ball: Ball;
  edges: BoardEdges;
  spikes: SpikeTrap;
  objectGenerator: ObjectGenerator;
  livesConfig: LivesConfig;
  itemsConfig: ItemsConfig;
  platformBreakScore: number;
  breakScores: Record<BreakCause, number>;
  passThroughTicks: number;
  fireTicks: number;
  private readonly random: Random;
  platforms: Platform[] = [];
  items: Item[] = [];
  shards: GlassShards[] = [];
  explosions: Explosion[] = [];
  texts: FloatingText[] = [];
  gameStats = new GameStats(0, 0);
  running = false;
  gameStatsChanged: (gameStats: GameStats) => void = () => {};
  lifeLostListener: () => void = () => {};
  itemPickedUpListener: (kind: ItemKind) => void = () => {};
  platformBrokeListener: () => void = () => {};
  platformExplodedListener: () => void = () => {};
  powerUpChanged: (remainingShare: number) => void = () => {};
  platformLandedListener: (kind: PlatformKind) => void = () => {};

  constructor({
    ball,
    edges,
    spikes,
    objectGenerator,
    lives,
    respawn,
    items,
    platformBreakScore,
    crackedBreakScore,
    random,
  }: GameParts) {
    this.ball = ball;
    this.edges = edges;
    this.spikes = spikes;
    this.livesConfig = lives;
    this.itemsConfig = items;
    this.platformBreakScore = platformBreakScore;
    this.breakScores = {
      [BreakCause.Impact]: platformBreakScore,
      [BreakCause.Cracked]: crackedBreakScore,
    };
    this.passThroughTicks = Math.ceil(respawn.passThroughMs / GAME_LOOP_PERIOD);
    this.fireTicks = Math.ceil(items.fireball.durationMs / GAME_LOOP_PERIOD);
    this.random = random;
    this.objectGenerator = objectGenerator;
    this.objectGenerator.platformGenerated = p => this.onPlatformGenerated(p);
    this.objectGenerator.itemGenerated = item => this.onItemGenerated(item);
  }

  elements(): BoardElement[] {
    return [
      this.ball,
      ...this.platforms,
      ...this.items,
      ...this.shards,
      ...this.explosions,
      ...this.texts,
    ];
  }

  onGeneratorLoopTick(): void {
    this.objectGenerator.tick();
  }

  onGameLoopTick(): void {
    for (const platform of this.platforms) {
      platform.move();
    }
    for (const shards of this.shards) {
      shards.move();
    }
    this.shards = this.shards.filter(shards => !shards.done);
    for (const explosion of this.explosions) {
      explosion.move();
    }
    this.explosions = this.explosions.filter(explosion => !explosion.done);
    for (const text of this.texts) {
      text.move();
    }
    this.texts = this.texts.filter(text => !text.done);
    const ballYOriginal = this.ball.position.y;
    const livesBefore = this.gameStats.lives;
    this.burnDown();
    this.ball.passThrough.tick(this.ball.getCollisionZone(), this.platforms);
    const platforms: Platform[] = this.ball.passThrough.active
      ? []
      : this.platforms;
    // Items before platforms, so a ball landing on a platform still touches the heart on it.
    this.ball.move([this.edges, ...this.items, ...platforms, this.spikes]);
    const scoreDiff = this.ball.position.y - ballYOriginal;
    // Losing a life at the top puts the ball back lower, which is no fall to score.
    const lifeLost = this.gameStats.lives < livesBefore;
    if (scoreDiff > 0 && !lifeLost) {
      this.gameStats.score += scoreDiff;
      this.gameStatsChanged(this.gameStats);
    }
  }

  onPlatformGenerated(platform: Platform): void {
    platform.overTop = p => this.onPlatformGone(p);
    platform.landed = p => this.platformLandedListener(p.kind);
    platform.exploded = p => this.onPlatformExploded(p);
    if (isBreakable(platform)) {
      platform.broken = (p, cause) => this.onPlatformBroken(p, cause);
    }
    this.platforms.push(platform);
  }

  onPlatformGone(platform: Platform): void {
    platform.overTop = () => {};
    platform.landed = () => {};
    platform.exploded = () => {};
    if (isBreakable(platform)) {
      platform.broken = () => {};
    }
    this.platforms = this.platforms.filter(p => p !== platform);
    this.items = this.items.filter(item => item.carrier !== platform);
    this.objectGenerator.platformGone(platform);
  }

  onPlatformBroken(platform: Platform, cause: BreakCause): void {
    this.onPlatformGone(platform);
    this.shards.push(
      new GlassShards(
        {
          position: platform.position,
          size: aSize(platform.width, platform.height),
          speed: platform.speed,
        },
        this.random,
      ),
    );
    this.gainScore(this.breakScores[cause], topCentreOf(platform));
    this.platformBrokeListener();
  }

  onPlatformExploded(platform: Platform): void {
    this.onPlatformGone(platform);
    this.explosions.push(
      new Explosion(
        {
          position: platform.position,
          size: aSize(platform.width, platform.height),
          speed: platform.speed,
        },
        this.random,
      ),
    );
    this.gainScore(this.platformBreakScore, topCentreOf(platform));
    this.platformExplodedListener();
  }

  onItemGenerated(item: Item): void {
    item.pickedUp = picked => this.onItemPickedUp(picked);
    this.items.push(item);
  }

  onItemPickedUp(item: Item): void {
    this.items = this.items.filter(other => other !== item);
    item.applyTo(this);
    this.gainScore(
      this.itemsConfig[item.kind].score,
      aPoint(item.position.x + item.width / 2, item.position.y),
    );
    this.itemPickedUpListener(item.kind);
  }

  private gainScore(score: number, bottomCentre: Point): void {
    if (score <= 0) {
      return;
    }
    this.gameStats.score += score;
    this.texts.push(new FloatingText(`+${score}`, bottomCentre));
    this.gameStatsChanged(this.gameStats);
  }

  gainLife(): void {
    this.gameStats.lives = Math.min(
      this.livesConfig.max,
      this.gameStats.lives + 1,
    );
    this.gameStatsChanged(this.gameStats);
  }

  igniteBall(): void {
    this.ball.fire.start(this.fireTicks);
    this.powerUpChanged(this.ball.fire.remainingShare);
  }

  gameStarted(gameOverHandler: () => void): void {
    this.gameStats.lives = this.livesConfig.start;
    this.running = true;
    this.putOutFire();
    this.ball.hitsTrap = () => {
      this.lifeLost();
      if (this.gameStats.lives <= 0) {
        this.running = false;
        gameOverHandler();
      }
    };
    this.gameStatsChanged(this.gameStats);
  }

  lifeLost(): void {
    this.gameStats.lives--;
    this.ball.toInitialPosition();
    this.ball.passThrough.start(this.passThroughTicks);
    this.putOutFire();
    this.gameStatsChanged(this.gameStats);
    this.lifeLostListener();
  }

  private burnDown(): void {
    if (!this.ball.fire.active) {
      return;
    }
    this.ball.fire.tick();
    this.powerUpChanged(this.ball.fire.remainingShare);
  }

  private putOutFire(): void {
    this.ball.fire.stop();
    this.powerUpChanged(0);
  }
}

export class GameStats {
  lives: number;
  score: number;

  constructor(lives: number, score: number) {
    this.lives = lives;
    this.score = score;
  }
}

export function createGame(
  board: Size,
  config: PlayConfig,
  random: Random,
): Game {
  const motion: MotionPerTick = toMotionPerTick(
    config.motion,
    GAME_LOOP_PERIOD,
  );
  const platforms: PlatformFactoryConfiguration =
    toPlatformFactoryConfiguration(
      config.spawning,
      motion.platformSpeed,
      GAME_LOOP_PERIOD,
    );
  const platformFactory: PlatformFactory = new PlatformFactory(platforms);
  const objectGenerator: ObjectGenerator = new ObjectGenerator(
    config.spawning,
    new PlatformGenerator(board, platformFactory, random),
    random,
  );
  const ball: Ball = new Ball({
    position: aPoint(Math.floor(board.width / 2), 3 * BALL_RADIUS),
    radius: BALL_RADIUS,
    gravity: motion.gravity,
    sideways: motion.sideways,
    explodeSlowdown: config.items.fireball.explodeSlowdown,
    platformSpeed: motion.platformSpeed,
    shatterSpeed: platforms.glass.breakSpeed,
  });
  const edges: BoardEdges = new BoardEdges(board);
  const spikes: SpikeTrap = new SpikeTrap(board);
  return new Game({
    ball,
    edges,
    spikes,
    objectGenerator,
    lives: config.lives,
    respawn: config.respawn,
    items: config.items,
    platformBreakScore: config.platformBreakScore,
    crackedBreakScore: config.crackedBreakScore,
    random,
  });
}

function topCentreOf(platform: Platform): Point {
  return aPoint(platform.position.x + platform.width / 2, platform.position.y);
}
