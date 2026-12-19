import {createGame, Game} from './game';
import type {FireballConfig, PlayConfig} from './game-config';
import type {Size} from '../geometry/geometry';
import {aMotion, givenRolls} from '../test/fixtures/fixtures';
import type {Random} from '../chance/random';
import {ItemKind, type Item} from '../item/item';
import {LIFE_WIDTH} from '../item/life/life';
import {FLOATING_TEXT_LIFE_TICKS} from '../floating-text/floating-text';
import {GlassPlatform} from '../platform/glass-platform/glass-platform';
import {StickyPlatform} from '../platform/sticky-platform/sticky-platform';
import type {Platform} from '../platform/platform';
import {PlatformKind} from '../platform/platform-kind';
import {
  GlassShards,
  SHARD_LIFE_TICKS,
} from '../platform/glass-platform/glass-shards';
import {Explosion, EXPLOSION_LIFE_TICKS} from '../explosion/explosion';
import {PLATFORM_WIDTH} from '../platform/platform';
import {BALL_RADIUS} from '../ball/ball';
import {
  NO_GLASS,
  NO_STICKY,
  givenOnlyBasicPlatforms,
} from '../test/fixtures/platforms';
import {aSize} from '../geometry/size';
import {aPoint, aVector} from 'korimsoft-korimath';

const BOARD: Size = aSize(300, 500);
const FIREBALL: FireballConfig = {
  score: 100,
  durationMs: 100,
  explodeSlowdown: 0.5,
};
const CONFIG: PlayConfig = {
  lives: {start: 3, max: 4},
  respawn: {passThroughMs: 100},
  items: {life: {score: 500}, fireball: FIREBALL},
  platformBreakScore: 200,
  crackedBreakScore: 50,
  motion: aMotion({platformRiseSpeed: 150, gravity: 250}),
  spawning: givenOnlyBasicPlatforms({
    chance: 1,
    friction: 0,
    bounce: 0.25,
    topSpeedShare: 1,
    cornerKick: 25,
    items: {life: 0.5},
  }),
};

function givenAStartedGame(random: Random): Game {
  const game: Game = createGame(BOARD, CONFIG, random);
  game.gameStarted(() => {});
  return game;
}

describe('Game', () => {
  afterEach(() => jest.restoreAllMocks());

  it("makes the ball fast at the glass's break speed of the config, measured against the platforms: 250 px/s is 5 px a tick, so falling 2 px a tick onto platforms rising 3, but not 1.9", () => {
    const game: Game = createGame(BOARD, CONFIG, givenRolls(0));

    game.ball.velocity.y = 1.9;
    const slow: boolean = game.ball.fast;
    game.ball.velocity.y = 2;

    expect([slow, game.ball.fast]).toEqual([false, true]);
  });

  it('starts with the lives of the config', () => {
    const game: Game = givenAStartedGame(givenRolls(0));

    expect(game.gameStats.lives).toBe(3);
  });

  it('gains lives only up to the maximum of the config', () => {
    const game: Game = givenAStartedGame(givenRolls(0));

    game.gainLife();
    game.gainLife();

    expect(game.gameStats.lives).toBe(4);
  });

  it('scores 0.1 + 0.2 + 0.3 for the first three ticks of a ball falling from rest', () => {
    const game: Game = givenAStartedGame(givenRolls(0));

    game.onGameLoopTick();
    game.onGameLoopTick();
    game.onGameLoopTick();

    expect(game.gameStats.score).toBeCloseTo(0.6);
  });

  it('puts the ball back and lets it pass through platforms when it loses a life', () => {
    const game: Game = givenAStartedGame(givenRolls(0));
    game.onGameLoopTick();

    game.lifeLost();

    expect(game.gameStats.lives).toBe(2);
    expect(game.ball.position).toEqual(game.ball.initialPosition);
    expect(game.ball.passThrough.active).toBe(true);
  });

  it('tells its listener each time the ball hits a trap, also when that costs the last of the 3 lives, and ends the game on the third', () => {
    const game: Game = createGame(BOARD, CONFIG, givenRolls(0));
    const gameOver: jest.Mock = jest.fn();
    game.lifeLostListener = jest.fn();
    game.gameStarted(gameOver);

    game.ball.hitsTrap();
    game.ball.hitsTrap();
    game.ball.hitsTrap();

    expect(game.lifeLostListener).toHaveBeenCalledTimes(3);
    expect(gameOver).toHaveBeenCalledTimes(1);
  });

  it('tells its listener the kind of each item picked up, also a heart that gives no life at the most lives', () => {
    const game: Game = createGame(
      BOARD,
      {
        ...CONFIG,
        lives: {start: 4, max: 4},
      },
      givenRolls(0),
    );
    game.itemPickedUpListener = jest.fn();
    game.gameStarted(() => {});
    game.onGeneratorLoopTick();

    game.onItemPickedUp(game.items[0]);

    expect(game.gameStats.lives).toBe(4);
    expect(game.itemPickedUpListener).toHaveBeenCalledWith(ItemKind.Life);
  });

  it('adds the score of the config for a heart picked up, also at the most lives, and tells its stats listener', () => {
    const game: Game = createGame(
      BOARD,
      {
        ...CONFIG,
        lives: {start: 4, max: 4},
      },
      givenRolls(0),
    );
    game.gameStatsChanged = jest.fn();
    game.gameStarted(() => {});
    game.onGeneratorLoopTick();

    game.onItemPickedUp(game.items[0]);

    expect(game.gameStats.score).toBe(500);
    expect(game.gameStatsChanged).toHaveBeenLastCalledWith(
      expect.objectContaining({score: 500}),
    );
  });

  it('puts the score as "+500" on the board, bottom centre at the top middle of the heart (9 px, half its 18 px width, right of its left edge), after the other elements', () => {
    const game: Game = givenAStartedGame(givenRolls(0));
    game.onGeneratorLoopTick();
    const heart: Item = game.items[0];

    game.onItemPickedUp(heart);

    expect(game.texts).toHaveLength(1);
    expect(game.texts[0]).toMatchObject({
      text: '+500',
      position: aPoint(heart.position.x + LIFE_WIDTH / 2, heart.position.y),
    });
    expect(game.elements().at(-1)).toBe(game.texts[0]);
  });

  it('takes the floating score off the board once its 24 ticks are over', () => {
    const game: Game = givenAStartedGame(givenRolls(0));
    game.onGeneratorLoopTick();
    game.onItemPickedUp(game.items[0]);

    for (let tick = 0; tick < FLOATING_TEXT_LIFE_TICKS - 1; tick++) {
      game.onGameLoopTick();
    }
    expect(game.texts).toHaveLength(1);
    game.onGameLoopTick();

    expect(game.texts).toEqual([]);
  });

  it('adds no score and shows no text for an item whose score is 0', () => {
    const game: Game = createGame(
      BOARD,
      {
        ...CONFIG,
        items: {life: {score: 0}, fireball: FIREBALL},
      },
      givenRolls(0),
    );
    game.gameStarted(() => {});
    game.onGeneratorLoopTick();

    game.onItemPickedUp(game.items[0]);

    expect(game.gameStats.score).toBe(0);
    expect(game.texts).toEqual([]);
  });

  it('moves by the motion of the config, turned into 20 ms ticks: 300 px/s rising is 6 px, 500 px/s² gravity 0.2 px/tick, 2500 px/s² sideways acceleration 1 px/tick in the first move', () => {
    const game: Game = createGame(
      BOARD,
      {
        ...CONFIG,
        motion: aMotion({
          platformRiseSpeed: 300,
          gravity: 500,
          sidewaysTopSpeed: 75,
          sidewaysAcceleration: 2500,
          airFriction: 2500,
        }),
      },
      givenRolls(0),
    );
    game.gameStarted(() => {});
    game.onGeneratorLoopTick();
    const platformY: number = game.platforms[0].position.y;
    const ballY: number = game.ball.position.y;
    const ballX: number = game.ball.position.x;

    game.ball.goRight();
    game.onGameLoopTick();

    expect(game.platforms[0].position.y).toBeCloseTo(platformY - 6);
    expect(game.ball.position.y).toBeCloseTo(ballY + 0.2);
    expect(game.ball.position.x).toBeCloseTo(ballX + 1);
  });

  it('caps the sideways speed at the top speed of the config: 75 px/s is 1.5 px a 20 ms tick, so 1 + 1.5 px in two moves at 1 px/tick² acceleration', () => {
    const game: Game = createGame(
      BOARD,
      {
        ...CONFIG,
        motion: aMotion({
          platformRiseSpeed: 300,
          gravity: 500,
          sidewaysTopSpeed: 75,
          sidewaysAcceleration: 2500,
          airFriction: 2500,
        }),
      },
      givenRolls(0),
    );
    game.gameStarted(() => {});
    const ballX: number = game.ball.position.x;

    game.ball.goRight();
    game.onGameLoopTick();
    game.onGameLoopTick();

    expect(game.ball.position.x).toBeCloseTo(ballX + 2.5);
  });

  it('gives each generated platform the friction of the config, turned into 20 ms ticks: 25 px/s² is 0.01 px/tick', () => {
    const game: Game = createGame(
      BOARD,
      {
        ...CONFIG,
        spawning: givenOnlyBasicPlatforms({
          chance: 1,
          friction: 25,
          bounce: 0.25,
          topSpeedShare: 1,
          cornerKick: 25,
          items: {},
        }),
      },
      givenRolls(0),
    );
    game.gameStarted(() => {});

    game.onGeneratorLoopTick();

    expect(game.platforms[0].friction).toBeCloseTo(0.01);
  });

  it('puts a generated platform and the item it carries on the board', () => {
    const game: Game = givenAStartedGame(givenRolls(0));

    game.onGeneratorLoopTick();

    expect(game.platforms).toHaveLength(1);
    expect(game.items).toHaveLength(1);
    expect(game.elements()).toEqual([
      game.ball,
      game.platforms[0],
      game.items[0],
    ]);
  });

  it('tells its landing listener the kind of a platform the ball landed hard on, and nothing once the platform is gone', () => {
    const game: Game = givenAStartedGame(givenRolls(0));
    game.platformLandedListener = jest.fn();
    game.onGeneratorLoopTick();
    const platform: Platform = game.platforms[0];

    platform.landedHard();
    game.onPlatformGone(platform);
    platform.landedHard();

    expect(game.platformLandedListener).toHaveBeenCalledTimes(1);
    expect(game.platformLandedListener).toHaveBeenCalledWith(
      PlatformKind.Basic,
    );
  });

  it('makes sticky platforms from the config, with its bounce of 0 and its friction of 1500 px/s², 0.6 px per 20 ms tick squared', () => {
    const onlySticky: PlayConfig = {
      ...CONFIG,
      spawning: {
        basic: {
          chance: 0,
          friction: 0,
          bounce: 0.25,
          topSpeedShare: 1,
          cornerKick: 25,
          items: {},
        },
        glass: NO_GLASS,
        sticky: {...NO_STICKY, chance: 1, friction: 1500},
      },
    };
    const game: Game = createGame(BOARD, onlySticky, givenRolls(0));
    game.gameStarted(() => {});

    game.onGeneratorLoopTick();

    expect(game.platforms[0]).toBeInstanceOf(StickyPlatform);
    expect(game.platforms[0].bounce).toBe(0);
    expect(game.platforms[0].friction).toBeCloseTo(0.6);
  });

  describe('with only glass platforms, each carrying a heart', () => {
    const ONLY_GLASS: PlayConfig = {
      ...CONFIG,
      spawning: {
        basic: {
          chance: 0,
          friction: 0,
          bounce: 0.25,
          topSpeedShare: 1,
          cornerKick: 25,
          items: {},
        },
        glass: {...NO_GLASS, chance: 1, crackMs: 100, items: {life: 1}},
        sticky: NO_STICKY,
      },
    };

    const A_SHATTERING_IMPACT: number = 1000;

    function givenAGameWithGlass(): {game: Game; glass: GlassPlatform} {
      const game: Game = createGame(BOARD, ONLY_GLASS, givenRolls(0));
      game.platformBrokeListener = jest.fn();
      game.gameStarted(() => {});
      game.onGeneratorLoopTick();
      return {game, glass: game.platforms[0] as GlassPlatform};
    }

    it('makes glass platforms from the config', () => {
      const {glass} = givenAGameWithGlass();

      expect(glass).toBeInstanceOf(GlassPlatform);
    });

    it('makes the next platform on the next generator tick after the newest one shatters at the bottom, before it has risen', () => {
      const {game, glass} = givenAGameWithGlass();
      glass.land(A_SHATTERING_IMPACT);

      game.onGeneratorLoopTick();

      expect(game.platforms).toHaveLength(1);
      expect(game.platforms[0]).not.toBe(glass);
    });

    it('takes a broken glass platform and the heart it carries off the board, puts its shards and its score there instead, and tells its listener', () => {
      const {game, glass} = givenAGameWithGlass();

      glass.land(A_SHATTERING_IMPACT);

      expect(game.platforms).toEqual([]);
      expect(game.items).toEqual([]);
      expect(game.shards).toHaveLength(1);
      expect(game.shards[0]).toBeInstanceOf(GlassShards);
      expect(game.elements()).toEqual([
        game.ball,
        game.shards[0],
        game.texts[0],
      ]);
      expect(game.platformBrokeListener).toHaveBeenCalledTimes(1);
    });

    it('adds the platform break score of 200 for glass shattered by a hard landing, shows "+200" rising from its top middle, and tells its stats listener', () => {
      const {game, glass} = givenAGameWithGlass();
      game.gameStatsChanged = jest.fn();
      const {x, y} = glass.position;

      glass.land(A_SHATTERING_IMPACT);

      expect(game.gameStats.score).toBe(ONLY_GLASS.platformBreakScore);
      expect(game.texts).toHaveLength(1);
      expect(game.texts[0]).toMatchObject({
        text: `+${ONLY_GLASS.platformBreakScore}`,
        position: aPoint(x + PLATFORM_WIDTH / 2, y),
      });
      expect(game.gameStatsChanged).toHaveBeenCalledWith(
        expect.objectContaining({score: ONLY_GLASS.platformBreakScore}),
      );
    });

    it('adds the cracked break score of 50 on top of the fall and shows "+50" rising from its top middle for glass that breaks after 5 ticks of contact, 100 ms of 20 ms ticks', () => {
      const {game, glass} = givenAGameWithGlass();
      const {game: uncrackedGame} = givenAGameWithGlass();

      for (let tick = 0; tick < 5; tick++) {
        game.onGameLoopTick();
        uncrackedGame.onGameLoopTick();
        glass.land(0);
      }

      expect(game.platforms).toEqual([]);
      expect(game.gameStats.score).toBe(
        uncrackedGame.gameStats.score + ONLY_GLASS.crackedBreakScore,
      );
      expect(game.texts).toHaveLength(1);
      expect(game.texts[0]).toMatchObject({
        text: `+${ONLY_GLASS.crackedBreakScore}`,
        position: aPoint(
          glass.position.x + PLATFORM_WIDTH / 2,
          glass.position.y,
        ),
      });
    });

    it('breaks glass after 5 ticks of contact, 100 ms of 20 ms ticks, and keeps it while nothing touches it', () => {
      const {game, glass} = givenAGameWithGlass();

      for (let tick = 0; tick < 4; tick++) {
        glass.land(0);
        game.onGameLoopTick();
      }
      for (let tick = 0; tick < 20; tick++) {
        game.onGameLoopTick();
      }
      expect(game.platforms).toEqual([glass]);

      glass.land(0);
      expect(game.platforms).toEqual([]);
      expect(game.platformBrokeListener).toHaveBeenCalledTimes(1);
    });

    it('moves the shards each tick and takes them off the board once they have faded, after 20 ticks', () => {
      const {game, glass} = givenAGameWithGlass();
      glass.land(A_SHATTERING_IMPACT);

      for (let tick = 0; tick < SHARD_LIFE_TICKS - 1; tick++) {
        game.onGameLoopTick();
      }
      expect(game.shards[0].age).toBe(SHARD_LIFE_TICKS - 1);

      game.onGameLoopTick();
      expect(game.shards).toEqual([]);
    });
  });

  describe('with only basic platforms, each carrying a fireball that burns 100 ms, 5 ticks of 20 ms', () => {
    const ONLY_FIREBALLS: PlayConfig = {
      ...CONFIG,
      spawning: givenOnlyBasicPlatforms({
        chance: 1,
        friction: 0,
        bounce: 0.25,
        topSpeedShare: 1,
        cornerKick: 25,
        items: {fireball: 1},
      }),
    };

    function givenAGameWithAFireball(): {
      game: Game;
      platform: Platform;
      fireball: Item;
      shares: number[];
    } {
      const game: Game = createGame(BOARD, ONLY_FIREBALLS, givenRolls(0));
      const shares: number[] = [];
      game.powerUpChanged = share => shares.push(share);
      game.platformExplodedListener = jest.fn();
      game.gameStarted(() => {});
      shares.length = 0;
      game.onGeneratorLoopTick();
      return {
        game,
        platform: game.platforms[0],
        fireball: game.items[0],
        shares,
      };
    }

    function givenTheBall8PxAbove(game: Game, platform: Platform): void {
      platform.position = aPoint(100, 200);
      platform.previousPosition = platform.position;
      game.ball.position = aPoint(
        100 + PLATFORM_WIDTH / 2,
        200 - BALL_RADIUS - 8,
      );
      game.ball.previousPosition = game.ball.position;
    }

    function tickTimes(game: Game, times: number): void {
      for (let tick = 0; tick < times; tick++) {
        game.onGameLoopTick();
      }
    }

    it('puts out the fire when the game starts and reports an empty power-up line', () => {
      const game: Game = createGame(BOARD, ONLY_FIREBALLS, givenRolls(0));
      game.powerUpChanged = jest.fn();

      game.gameStarted(() => {});

      expect(game.ball.fire.active).toBe(false);
      expect(game.powerUpChanged).toHaveBeenCalledWith(0);
    });

    it('sets the ball on fire when a fireball is picked up and reports a full power-up line', () => {
      const {game, fireball, shares} = givenAGameWithAFireball();

      game.onItemPickedUp(fireball);

      expect(game.ball.fire.active).toBe(true);
      expect(shares).toEqual([1]);
    });

    it('burns down a fifth of the line each tick, 0.8, 0.6, 0.4, 0.2, and is out with 0 after the 5th', () => {
      const {game, fireball, shares} = givenAGameWithAFireball();
      game.onItemPickedUp(fireball);

      tickTimes(game, 5);

      expect(shares.slice(1).map(share => Math.round(share * 10) / 10)).toEqual(
        [0.8, 0.6, 0.4, 0.2, 0],
      );
      expect(game.ball.fire.active).toBe(false);
    });

    it('reports nothing more once the fire is out', () => {
      const {game, fireball, shares} = givenAGameWithAFireball();
      game.onItemPickedUp(fireball);
      tickTimes(game, 5);
      const reported: number = shares.length;

      tickTimes(game, 3);

      expect(shares).toHaveLength(reported);
    });

    it('burns the full 5 ticks again when set on fire with 2 ticks left', () => {
      const {game, fireball, shares} = givenAGameWithAFireball();
      game.onItemPickedUp(fireball);
      tickTimes(game, 3);

      game.igniteBall();

      expect(shares.at(-1)).toBe(1);
      tickTimes(game, 4);
      expect(game.ball.fire.active).toBe(true);
    });

    it('puts out the fire when the ball loses a life and reports an empty line', () => {
      const {game, fireball, shares} = givenAGameWithAFireball();
      game.onItemPickedUp(fireball);

      game.lifeLost();

      expect(game.ball.fire.active).toBe(false);
      expect(shares.at(-1)).toBe(0);
    });

    it("adds the fireball's own score of 100 for the pickup and tells its listener the kind", () => {
      const {game, fireball} = givenAGameWithAFireball();
      game.itemPickedUpListener = jest.fn();

      game.onItemPickedUp(fireball);

      expect(game.gameStats.score).toBe(100);
      expect(game.itemPickedUpListener).toHaveBeenCalledWith(ItemKind.Fireball);
    });

    it('makes the next platform on the next generator tick after the newest one explodes at the bottom, before it has risen', () => {
      const {game, platform} = givenAGameWithAFireball();
      platform.explode();

      game.onGeneratorLoopTick();

      expect(game.platforms).toHaveLength(1);
      expect(game.platforms[0]).not.toBe(platform);
    });

    it('takes an exploded platform and the fireball it carries off the board, puts an explosion there instead, and tells its listener', () => {
      const {game, platform} = givenAGameWithAFireball();

      platform.explode();

      expect(game.platforms).toEqual([]);
      expect(game.items).toEqual([]);
      expect(game.explosions).toHaveLength(1);
      expect(game.explosions[0]).toBeInstanceOf(Explosion);
      expect(game.platformExplodedListener).toHaveBeenCalledTimes(1);
    });

    it('adds the platform break score of 200 and shows "+200" rising from the top middle of the exploded platform, 50 px from its 100 px wide left end', () => {
      const {game, platform} = givenAGameWithAFireball();
      const {x, y} = platform.position;

      platform.explode();

      expect(game.gameStats.score).toBe(CONFIG.platformBreakScore);
      expect(game.texts).toHaveLength(1);
      expect(game.texts[0]).toMatchObject({
        text: `+${CONFIG.platformBreakScore}`,
        position: aPoint(x + PLATFORM_WIDTH / 2, y),
      });
      expect(game.elements()).toEqual([
        game.ball,
        game.explosions[0],
        game.texts[0],
      ]);
    });

    it('moves the explosion each tick and takes it off the board once it has faded, after 24 ticks', () => {
      const {game, platform} = givenAGameWithAFireball();
      platform.explode();

      tickTimes(game, EXPLOSION_LIFE_TICKS - 1);
      expect(game.explosions[0].age).toBe(EXPLOSION_LIFE_TICKS - 1);

      game.onGameLoopTick();
      expect(game.explosions).toEqual([]);
    });

    it('lets a burning ball falling at 8 px a tick onto a platform at y 200 explode it and go on through, its fall slowed by the 0.5 of the config', () => {
      const {game, platform, fireball} = givenAGameWithAFireball();
      game.onItemPickedUp(fireball);
      givenTheBall8PxAbove(game, platform);
      game.ball.velocity = aVector(0, 8);

      game.onGameLoopTick();

      expect(game.platforms).toEqual([]);
      expect(game.ball.velocity.y).toBeCloseTo((8 + 0.1) * 0.5);
    });

    it('lets a ball that does not burn land on the same platform instead', () => {
      const {game, platform} = givenAGameWithAFireball();
      givenTheBall8PxAbove(game, platform);
      game.ball.velocity = aVector(0, 8);

      game.onGameLoopTick();

      expect(game.platforms).toEqual([platform]);
    });
  });
});
