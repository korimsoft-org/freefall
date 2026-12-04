import { createGame, Game } from './game-session';
import type { GameConfig } from '../game-config/game-config';
import type { Size } from '../geometry/geometry';
import { givenRandomNumbers } from '../test/fixtures/fixtures';
import { ItemKind } from '../item/item';

const BOARD: Size = { width: 300, height: 500 };
const CONFIG: GameConfig = {
    lives: { start: 3, max: 4 },
    respawn: { passThroughMs: 100 },
    spawning: { basic: { chance: 1, items: { life: 0.5 } } },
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

    it('tells its listener each time the ball hits a trap, also when that costs the last of the 3 lives', () => {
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

    it('puts a generated platform and the item it carries on the board', () => {
        const game: Game = givenAStartedGame();
        givenRandomNumbers(0);

        game.onGeneratorLoopTick();

        expect(game.platforms).toHaveLength(1);
        expect(game.items).toHaveLength(1);
        expect(game.elements()).toEqual([game.ball, game.platforms[0], game.items[0]]);
    });
});
