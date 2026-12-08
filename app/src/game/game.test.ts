import { createGame, Game } from './game';
import type { PlayConfig } from './game-config';
import type { Size } from '../geometry/geometry';
import { aMotion, givenRandomNumbers } from '../test/fixtures/fixtures';
import { ItemKind, type Item } from '../item/item';
import { LIFE_WIDTH } from '../item/life/life';
import { FLOATING_TEXT_LIFE_TICKS } from '../floating-text/floating-text';
import { GlassPlatform } from '../platform/glass-platform/glass-platform';
import { StickyPlatform } from '../platform/sticky-platform/sticky-platform';
import type { Platform } from '../platform/platform';
import { PlatformKind } from '../platform/platform-kind';
import { GlassShards, SHARD_LIFE_TICKS } from '../platform/glass-platform/glass-shards';
import { NO_GLASS, NO_STICKY, givenOnlyBasicPlatforms } from '../test/fixtures/platforms';

const BOARD: Size = { width: 300, height: 500 };
const CONFIG: PlayConfig = {
    lives: { start: 3, max: 4 },
    respawn: { passThroughMs: 100 },
    items: { life: { score: 500 } },
    motion: aMotion({ platformRiseSpeed: 150, gravity: 250 }),
    spawning: givenOnlyBasicPlatforms({ chance: 1, friction: 0, bounce: 0.25, topSpeedShare: 1, cornerKick: 25, items: { life: 0.5 } }),
};

function givenAStartedGame(): Game {
    const game: Game = createGame(BOARD, CONFIG);
    game.gameStarted(() => {});
    return game;
}

describe('Game', () => {
    afterEach(() => jest.restoreAllMocks());

    it('starts with the lives of the config', () => {
        const game: Game = givenAStartedGame();

        expect(game.gameStats.lives).toBe(3);
    });

    it('gains lives only up to the maximum of the config', () => {
        const game: Game = givenAStartedGame();

        game.gainLife();
        game.gainLife();

        expect(game.gameStats.lives).toBe(4);
    });

    it('scores 0.1 + 0.2 + 0.3 for the first three ticks of a ball falling from rest', () => {
        const game: Game = givenAStartedGame();

        game.onGameLoopTick();
        game.onGameLoopTick();
        game.onGameLoopTick();

        expect(game.gameStats.score).toBeCloseTo(0.6);
    });

    it('puts the ball back and lets it pass through platforms when it loses a life', () => {
        const game: Game = givenAStartedGame();
        game.onGameLoopTick();

        game.lifeLost();

        expect(game.gameStats.lives).toBe(2);
        expect(game.ball.position).toEqual(game.ball.initialPosition);
        expect(game.ball.passThrough.active).toBe(true);
    });

    it('tells its listener each time the ball hits a trap, also when that costs the last of the 3 lives, and ends the game on the third', () => {
        const game: Game = createGame(BOARD, CONFIG);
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
        const game: Game = createGame(BOARD, { ...CONFIG, lives: { start: 4, max: 4 } });
        game.itemPickedUpListener = jest.fn();
        game.gameStarted(() => {});
        givenRandomNumbers(0);
        game.onGeneratorLoopTick();

        game.onItemPickedUp(game.items[0]);

        expect(game.gameStats.lives).toBe(4);
        expect(game.itemPickedUpListener).toHaveBeenCalledWith(ItemKind.Life);
    });

    it('adds the score of the config for a heart picked up, also at the most lives, and tells its stats listener', () => {
        const game: Game = createGame(BOARD, { ...CONFIG, lives: { start: 4, max: 4 } });
        game.gameStatsChanged = jest.fn();
        game.gameStarted(() => {});
        givenRandomNumbers(0);
        game.onGeneratorLoopTick();

        game.onItemPickedUp(game.items[0]);

        expect(game.gameStats.score).toBe(500);
        expect(game.gameStatsChanged).toHaveBeenLastCalledWith(expect.objectContaining({ score: 500 }));
    });

    it('puts the score as "+500" on the board, bottom centre at the top middle of the heart (9 px, half its 18 px width, right of its left edge), after the other elements', () => {
        const game: Game = givenAStartedGame();
        givenRandomNumbers(0);
        game.onGeneratorLoopTick();
        const heart: Item = game.items[0];

        game.onItemPickedUp(heart);

        expect(game.texts).toHaveLength(1);
        expect(game.texts[0]).toMatchObject({ text: '+500', position: { x: heart.position.x + LIFE_WIDTH / 2, y: heart.position.y } });
        expect(game.elements().at(-1)).toBe(game.texts[0]);
    });

    it('takes the floating score off the board once its 24 ticks are over', () => {
        const game: Game = givenAStartedGame();
        givenRandomNumbers(0);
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
        const game: Game = createGame(BOARD, { ...CONFIG, items: { life: { score: 0 } } });
        game.gameStarted(() => {});
        givenRandomNumbers(0);
        game.onGeneratorLoopTick();

        game.onItemPickedUp(game.items[0]);

        expect(game.gameStats.score).toBe(0);
        expect(game.texts).toEqual([]);
    });

    it('moves by the motion of the config, turned into 20 ms ticks: 300 px/s rising is 6 px, 500 px/s² gravity 0.2 px/tick, 2500 px/s² sideways acceleration 1 px/tick in the first move', () => {
        const game: Game = createGame(BOARD, { ...CONFIG, motion: aMotion({ platformRiseSpeed: 300, gravity: 500, sidewaysTopSpeed: 75, sidewaysAcceleration: 2500, airFriction: 2500 }) });
        game.gameStarted(() => {});
        givenRandomNumbers(0);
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
        const game: Game = createGame(BOARD, { ...CONFIG, motion: aMotion({ platformRiseSpeed: 300, gravity: 500, sidewaysTopSpeed: 75, sidewaysAcceleration: 2500, airFriction: 2500 }) });
        game.gameStarted(() => {});
        const ballX: number = game.ball.position.x;

        game.ball.goRight();
        game.onGameLoopTick();
        game.onGameLoopTick();

        expect(game.ball.position.x).toBeCloseTo(ballX + 2.5);
    });

    it('gives each generated platform the friction of the config, turned into 20 ms ticks: 25 px/s² is 0.01 px/tick', () => {
        const game: Game = createGame(BOARD, { ...CONFIG, spawning: givenOnlyBasicPlatforms({ chance: 1, friction: 25, bounce: 0.25, topSpeedShare: 1, cornerKick: 25, items: {} }) });
        game.gameStarted(() => {});
        givenRandomNumbers(0);

        game.onGeneratorLoopTick();

        expect(game.platforms[0].friction).toBeCloseTo(0.01);
    });

    it('puts a generated platform and the item it carries on the board', () => {
        const game: Game = givenAStartedGame();
        givenRandomNumbers(0);

        game.onGeneratorLoopTick();

        expect(game.platforms).toHaveLength(1);
        expect(game.items).toHaveLength(1);
        expect(game.elements()).toEqual([game.ball, game.platforms[0], game.items[0]]);
    });

    it('tells its landing listener the kind of a platform the ball landed hard on, and nothing once the platform is gone', () => {
        const game: Game = givenAStartedGame();
        game.platformLandedListener = jest.fn();
        givenRandomNumbers(0);
        game.onGeneratorLoopTick();
        const platform: Platform = game.platforms[0];

        platform.landedHard();
        game.onPlatformGone(platform);
        platform.landedHard();

        expect(game.platformLandedListener).toHaveBeenCalledTimes(1);
        expect(game.platformLandedListener).toHaveBeenCalledWith(PlatformKind.Basic);
    });

    it('makes sticky platforms from the config, with its bounce of 0 and its friction of 1500 px/s², 0.6 px per 20 ms tick squared', () => {
        const onlySticky: PlayConfig = { ...CONFIG, spawning: { basic: { chance: 0, friction: 0, bounce: 0.25, topSpeedShare: 1, cornerKick: 25, items: {} }, glass: NO_GLASS, sticky: { ...NO_STICKY, chance: 1, friction: 1500 } } };
        const game: Game = createGame(BOARD, onlySticky);
        game.gameStarted(() => {});
        givenRandomNumbers(0);

        game.onGeneratorLoopTick();

        expect(game.platforms[0]).toBeInstanceOf(StickyPlatform);
        expect(game.platforms[0].bounce).toBe(0);
        expect(game.platforms[0].friction).toBeCloseTo(0.6);
    });

    describe('with only glass platforms, each carrying a heart', () => {
        const ONLY_GLASS: PlayConfig = { ...CONFIG, spawning: { basic: { chance: 0, friction: 0, bounce: 0.25, topSpeedShare: 1, cornerKick: 25, items: {} }, glass: { ...NO_GLASS, chance: 1, crackMs: 100, items: { life: 1 } }, sticky: NO_STICKY } };

        function givenAGameWithGlass(): { game: Game, glass: GlassPlatform } {
            const game: Game = createGame(BOARD, ONLY_GLASS);
            game.platformBrokeListener = jest.fn();
            game.gameStarted(() => {});
            givenRandomNumbers(0);
            game.onGeneratorLoopTick();
            return { game, glass: game.platforms[0] as GlassPlatform };
        }

        it('makes glass platforms from the config', () => {
            const { glass } = givenAGameWithGlass();

            expect(glass).toBeInstanceOf(GlassPlatform);
        });

        it('takes a broken glass platform and the heart it carries off the board, puts its shards there instead, and tells its listener', () => {
            const { game, glass } = givenAGameWithGlass();

            glass.shatter();

            expect(game.platforms).toEqual([]);
            expect(game.items).toEqual([]);
            expect(game.shards).toHaveLength(1);
            expect(game.shards[0]).toBeInstanceOf(GlassShards);
            expect(game.elements()).toEqual([game.ball, game.shards[0]]);
            expect(game.platformBrokeListener).toHaveBeenCalledTimes(1);
        });

        it('breaks glass 100 ms, 5 ticks of 20 ms, after it starts cracking', () => {
            const { game, glass } = givenAGameWithGlass();

            glass.crack();
            for (let tick = 0; tick < 4; tick++) {
                game.onGameLoopTick();
            }
            expect(game.platforms).toEqual([glass]);

            game.onGameLoopTick();
            expect(game.platforms).toEqual([]);
            expect(game.platformBrokeListener).toHaveBeenCalledTimes(1);
        });

        it('moves the shards each tick and takes them off the board once they have faded, after 20 ticks', () => {
            const { game, glass } = givenAGameWithGlass();
            glass.shatter();

            for (let tick = 0; tick < SHARD_LIFE_TICKS - 1; tick++) {
                game.onGameLoopTick();
            }
            expect(game.shards[0].age).toBe(SHARD_LIFE_TICKS - 1);

            game.onGameLoopTick();
            expect(game.shards).toEqual([]);
        });
    });
});
