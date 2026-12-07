import { createSprites, Sprites } from '../../app/src/renderer/sprites';
import { Renderer, type ClockSharesBetweenFrames } from '../../app/src/renderer/renderer';
import { Starfield } from '../../app/src/starfield/starfield';
import { toMotionPerTick } from '../../app/src/game/motion-per-tick';
import { GAME_LOOP_PERIOD } from '../../app/src/game/game';
import { givenTheme } from '../../app/src/test/fixtures/fixtures';
import { medianMs } from './measure';
import { Better, Metric, reportMetrics } from '../metric';
import { SCENARIOS, Scenario } from './scenarios';
import { BOARD, Play, startPlay, TICKS_TO_FILL_THE_BOARD } from './play';

const TIMED_FRAMES = 200;
const MICROSECONDS_PER_MS = 1000;
// Two canvas pixels per art pixel, as on a common laptop screen.
const CANVAS_SCALE = 2;
// Between two ticks, so every frame works out where things are on their way.
const BETWEEN_TICKS: ClockSharesBetweenFrames = { stars: 0.5, game: 0.5 };

function drawMetrics(scenario: Scenario): Metric[] {
    const sprites: Sprites = createSprites(givenTheme(), BOARD);
    const canvas: HTMLCanvasElement = document.createElement('canvas');
    canvas.width = BOARD.width * CANVAS_SCALE;
    canvas.height = BOARD.height * CANVAS_SCALE;
    const starfield: Starfield = new Starfield(BOARD.height, toMotionPerTick(scenario.config.motion, GAME_LOOP_PERIOD).platformSpeed);
    const renderer: Renderer = new Renderer(canvas, starfield, sprites);
    const ms: number = medianMs(() => {
        const play: Play = startPlay(scenario);
        for (let i = 0; i < TICKS_TO_FILL_THE_BOARD; i++) {
            play.tick();
        }
        renderer.show(play.game);
        const start: number = performance.now();
        for (let i = 0; i < TIMED_FRAMES; i++) {
            play.tick();
            starfield.move();
            renderer.draw(BETWEEN_TICKS);
            // The canvas records drawing and does it only when its pixels are read.
            renderer.ctx.getImageData(0, 0, 1, 1);
        }
        return performance.now() - start;
    });
    return [
        { name: `node ${scenario.name}: tick and frame`, unit: 'µs/frame', value: ms * MICROSECONDS_PER_MS / TIMED_FRAMES, better: Better.Lower },
    ];
}

it('times drawing a frame of a full board', () => {
    reportMetrics('draw', SCENARIOS.flatMap(drawMetrics));
});
