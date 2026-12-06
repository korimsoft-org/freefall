import type { Size } from './geometry/geometry';
import { Renderer } from './renderer/renderer';
import { GAME_CONFIG } from './game/game-config';
import { ABOUT_LICENSES_EVENT } from './about/about';
import { MENU_ABOUT_EVENT, MENU_HIGH_SCORES_EVENT, MENU_SETTINGS_EVENT, MENU_START_EVENT } from './menu/menu';
import { CONTROLS_PAUSE_EVENT, CONTROLS_STEER_EVENT, SteerDirection } from './controls/controls';
import { PAUSE_QUIT_EVENT, PAUSE_RESUME_EVENT, PAUSE_SETTINGS_EVENT } from './pause/pause';
import { keepBoardFitted } from './board-fit/board-fit';
import { Page, renderPage } from './page/page';
import { readTheme, Theme } from './theme/theme';
import { Layout, readLayout } from './layout/layout';
import { createSprites, Sprites } from './renderer/sprites';
import { Starfield } from './starfield/starfield';
import { HUD_ROLL_MS } from './hud/hud';
import { WELCOME_DONE_EVENT, WELCOME_SKIPPED_EVENT } from './welcome/welcome';
import { MouseCursor } from './mouse-cursor/mouse-cursor';
import { createGame, Game, GAME_LOOP_PERIOD, GameStats, GENERATOR_LOOP_PERIOD } from './game/game';
import { toMotionPerTick } from './game/motion-per-tick';
import { SETTINGS_EFFECTS_EVENT, SETTINGS_EFFECTS_PREVIEW_EVENT } from './settings/settings';
import { type EffectsSettings, SoundEffect, SoundEffects } from './sound/sound-effects';
import bounceUrl from '../resources/sounds/bounce.wav';
import lifeLostUrl from '../resources/sounds/life-lost.wav';
import heartUrl from '../resources/sounds/heart.wav';
import glassBreakUrl from '../resources/sounds/glass-break.wav';
import { ItemKind } from './item/item';
import type { HighScore } from './high-scores/high-score';
import { loadHighScores, saveHighScores } from './high-scores/high-score-store';
import { rankOf } from './high-scores/high-score-table';
import { HIGH_SCORES_SAVED_EVENT } from './high-scores/high-scores';

const KEY_LEFT = 37;
const KEY_RIGHT = 39;
const PAUSE_KEY = 'Escape';
const PICKUP_SOUNDS: Record<ItemKind, SoundEffect> = {
    [ItemKind.Life]: SoundEffect.HeartPicked,
};

type View = Page & {
    theme: Theme,
    layout: Layout,
};

const initView = (): View => {
    // The colours of theme.css, read once.
    const theme = readTheme();
    const layout = readLayout();
    const view = { ...renderPage(document.body), theme, layout };
    view.hud.useTheme(theme, layout.lifeBall);
    view.controls.useTheme(theme);
    // In step with the HUD, which rolls in and out at the same time.
    view.spikes.setUp({ theme, boardWidth: layout.board.width, moveMs: HUD_ROLL_MS });
    keepBoardFitted(view, theme, layout);
    return view;
};

class Application {
    view: View;
    canvas: HTMLCanvasElement;
    boardDimensions: Size;
    sprites: Sprites;
    renderer: Renderer;
    mouseCursor = new MouseCursor(document.body);
    sounds = new SoundEffects({
        [SoundEffect.Bounce]: bounceUrl,
        [SoundEffect.LifeLost]: lifeLostUrl,
        [SoundEffect.HeartPicked]: heartUrl,
        [SoundEffect.GlassBroke]: glassBreakUrl,
    });
    highScores: HighScore[] = loadHighScores(GAME_CONFIG.highScores);
    game?: Game;
    paused = false;
    gameLoop?: number;
    platformGeneratorLoop?: number;

    constructor(view: View) {
        this.view = view;
        this.canvas = view.canvas;
        this.boardDimensions = view.layout.board;

        // Drawn once for every game, so a frame only copies images.
        this.sprites = createSprites(view.theme, view.layout.board);
        // The stars scroll behind the menu too, so they outlive every game.
        const starfield = new Starfield(this.boardDimensions.height, toMotionPerTick(GAME_CONFIG.motion, GAME_LOOP_PERIOD).platformSpeed);
        this.renderer = new Renderer(this.canvas, starfield, this.sprites);
        this.renderer.draw();
        window.setInterval(() => starfield.move(), GAME_LOOP_PERIOD);

        this.view.menu.addEventListener(MENU_START_EVENT, () => this.startClick());
        this.view.menu.addEventListener(MENU_HIGH_SCORES_EVENT, (event) => {
            this.view.highScores.open((event as CustomEvent<HTMLElement>).detail, this.highScores);
        });
        this.view.highScores.addEventListener(HIGH_SCORES_SAVED_EVENT, (event) => {
            this.highScores = (event as CustomEvent<HighScore[]>).detail;
            saveHighScores(this.highScores);
        });
        this.view.menu.addEventListener(MENU_SETTINGS_EVENT, (event) => this.openSettings(event));
        this.view.menu.addEventListener(MENU_ABOUT_EVENT, (event) => {
            this.view.about.open((event as CustomEvent<HTMLElement>).detail);
        });
        this.view.about.addEventListener(ABOUT_LICENSES_EVENT, (event) => {
            this.view.licenses.open((event as CustomEvent<HTMLElement>).detail);
        });
        this.view.controls.addEventListener(CONTROLS_STEER_EVENT, (event) => {
            if (this.game && !this.paused) {
                this.steer((event as CustomEvent<SteerDirection>).detail, this.game);
            }
        });
        this.view.controls.addEventListener(CONTROLS_PAUSE_EVENT, () => this.pause());
        this.view.pause.addEventListener(PAUSE_RESUME_EVENT, () => this.resume());
        this.view.pause.addEventListener(PAUSE_SETTINGS_EVENT, (event) => this.openSettings(event));
        this.view.pause.addEventListener(PAUSE_QUIT_EVENT, () => this.quit());
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            }
        });

        this.view.settings.addEventListener(SETTINGS_EFFECTS_EVENT, (event) => {
            this.sounds.configure((event as CustomEvent<EffectsSettings>).detail);
        });
        this.view.settings.addEventListener(SETTINGS_EFFECTS_PREVIEW_EVENT, () => {
            this.sounds.resume();
            this.sounds.play(SoundEffect.Bounce);
        });
        this.sounds.load();

        this.view.welcome.addEventListener(WELCOME_DONE_EVENT, () => this.view.menu.slideIn());
        this.view.welcome.addEventListener(WELCOME_SKIPPED_EVENT, () => this.view.menu.showButtons());
        this.view.welcome.play(this.view.board.getBoundingClientRect().width);
    }

    openSettings(event: Event): void {
        this.view.settings.open((event as CustomEvent<HTMLElement>).detail);
    }

    startClick(): void {
        this.view.menu.hide();
        this.mouseCursor.startAutoHide();

        this.view.canvas.focus();

        const game: Game = createGame(this.boardDimensions, GAME_CONFIG);

        window.onkeydown = (e) => {
            if (e.key === PAUSE_KEY) {
                this.togglePause();
            } else if (!this.paused) {
                this.keyDown(e.keyCode, game);
            }
        };
        window.onkeyup = () => this.keyUp(game);

        game.gameStatsChanged = (gs) => this.updateGameStats(gs);
        this.sounds.resume();
        game.ball.bouncedHard = () => this.sounds.play(SoundEffect.Bounce);
        game.lifeLostListener = () => this.sounds.play(SoundEffect.LifeLost);
        game.itemPickedUpListener = (kind) => this.sounds.play(PICKUP_SOUNDS[kind]);
        game.platformBrokeListener = () => this.sounds.play(SoundEffect.GlassBroke);
        game.gameStarted(() => this.gameOver(game.gameStats));
        this.view.hud.rollIn();
        this.view.spikes.grow();
        this.view.controls.showPause();

        this.game = game;
        this.renderer.show(game);
        this.startLoops(game);
    }

    startLoops(game: Game): void {
        this.gameLoop = window.setInterval(() => game.onGameLoopTick(), GAME_LOOP_PERIOD);
        this.platformGeneratorLoop = window.setInterval(() => game.onGeneratorLoopTick(), GENERATOR_LOOP_PERIOD);
    }

    stopLoops(): void {
        clearInterval(this.gameLoop);
        clearInterval(this.platformGeneratorLoop);
    }

    togglePause(): void {
        if (this.paused) {
            this.resume();
        } else {
            this.pause();
        }
    }

    pause(): void {
        if (!this.game?.running || this.paused) {
            return;
        }
        this.paused = true;
        this.stopLoops();
        this.game.ball.stopHorizontal();
        this.mouseCursor.stopAutoHide();
        this.view.controls.hidePause();
        this.view.pause.show(this.game.gameStats.score);
    }

    resume(): void {
        if (!this.game || !this.paused) {
            return;
        }
        this.paused = false;
        this.view.pause.hide();
        this.startLoops(this.game);
        this.mouseCursor.startAutoHide();
        this.view.controls.showPause();
        this.view.canvas.focus();
    }

    quit(): void {
        if (!this.game || !this.paused) {
            return;
        }
        this.paused = false;
        this.view.pause.hide();
        this.game.running = false;
        this.gameOver(this.game.gameStats);
    }

    gameOver(gameStats: GameStats): void {
        this.stopLoops();
        this.view.controls.hidePause();
        this.renderer.clear();
        this.view.hud.rollOut();
        this.view.spikes.retract();
        this.mouseCursor.stopAutoHide();
        window.onkeydown = null;
        window.onkeyup = null;
        this.view.menu.showGameOver(gameStats.score);
        this.offerHighScore(Math.floor(gameStats.score));
    }

    offerHighScore(score: number): void {
        const rank: number | undefined = rankOf(this.highScores, score);
        if (rank !== undefined) {
            this.view.highScores.openNewHighScore(this.view.menu.start, { table: this.highScores, rank, score });
        }
    }

    updateGameStats(gameStats: GameStats): void {
        this.view.hud.show(gameStats);
    }

    keyDown(currentKey: number, gameState: Game): void {
        if (gameState.running) {
            if (currentKey == KEY_LEFT) {
                gameState.ball.goLeft();
            }
            if (currentKey == KEY_RIGHT) {
                gameState.ball.goRight();
            }
        }
    }

    keyUp(game: Game): void {
        game.ball.stopHorizontal();
    }

    steer(direction: SteerDirection, game: Game): void {
        if (direction === SteerDirection.none) {
            game.ball.stopHorizontal();
        } else if (game.running) {
            if (direction === SteerDirection.left) {
                game.ball.goLeft();
            } else {
                game.ball.goRight();
            }
        }
    }
}

new Application(initView());
