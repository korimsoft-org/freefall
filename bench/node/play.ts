import { createGame, Game, GAME_LOOP_PERIOD, GENERATOR_LOOP_PERIOD } from '../../app/src/game-session/game-session';
import { seededRandom } from '../../app/src/starfield/seeded-random';
import type { Size } from '../../app/src/geometry/geometry';
import type { Scenario } from './scenarios';

export const BOARD: Size = { width: 300, height: 500 };

const SEED = 20261203;
const GAME_TICKS_PER_GENERATOR_TICK: number = GENERATOR_LOOP_PERIOD / GAME_LOOP_PERIOD;
const STEER_TICKS = 40;
// Platforms rise over the whole board in 167 ticks, so after this many the board is as full as it gets.
export const TICKS_TO_FILL_THE_BOARD = 600;

export type Play = {
    game: Game,
    tick: () => void,
};

// Math.random is seeded, so every run makes the same platforms in the same places.
export function startPlay(scenario: Scenario): Play {
    Math.random = seededRandom(SEED);
    const game: Game = createGame(BOARD, scenario.config);
    game.gameStarted(() => {});
    let ticks = 0;
    const tick = (): void => {
        steer(game, ticks);
        game.onGameLoopTick();
        if (ticks % GAME_TICKS_PER_GENERATOR_TICK === 0) {
            game.onGeneratorLoopTick();
        }
        ticks++;
    };
    return { game, tick };
}

function steer(game: Game, ticks: number): void {
    const phase: number = Math.floor(ticks / STEER_TICKS) % 3;
    if (phase === 0) {
        game.ball.goLeft();
    } else if (phase === 1) {
        game.ball.goRight();
    } else {
        game.ball.stopHorizontal();
    }
}
