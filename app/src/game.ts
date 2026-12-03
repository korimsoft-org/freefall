import { Ball } from './ball/ball';
import type { Size } from './geometry/geometry';
import { GameState, Renderer } from './renderer/renderer';
import type { BoardElement } from './renderer/board-visitor';
import type { BasicPlatform } from './platform/basic-platform/basic-platform';
import { PlatformGenerator } from './platform/platform-generator';
import { ObjectGenerator } from './object-generator/object-generator';
import { GAME_CONFIG, type LivesConfig, type RespawnConfig } from './game-config/game-config';
import type { Item, ItemTarget } from './item/item';
import { BoardEdges } from './board/board-edges';
import { SpikeTrap } from './spikes/spike-trap';
import { MENU_ABOUT_EVENT, MENU_START_EVENT } from './menu/menu';
import { CONTROLS_PAUSE_EVENT, CONTROLS_STEER_EVENT, SteerDirection } from './controls/controls';
import { PAUSE_QUIT_EVENT, PAUSE_RESUME_EVENT } from './pause/pause';
import { keepBoardFitted } from './board-fit/board-fit';
import { Page, renderPage } from './page/page';
import { readTheme, Theme } from './theme/theme';
import { Layout, readLayout } from './layout/layout';
import { createSprites, Sprites } from './renderer/sprites';
import { Starfield } from './starfield/starfield';
import { HUD_ROLL_MS } from './hud/hud';
import { artSize } from './pixel-art/pixel-art';
import { WELCOME_DONE_EVENT, WELCOME_SKIPPED_EVENT } from './welcome/welcome';
import { MouseCursor } from './mouse-cursor/mouse-cursor';

const KEY_LEFT = 37;
const KEY_RIGHT = 39;
const PAUSE_KEY = 'Escape';

const GAME_LOOP_PERIOD = 20;
const GENERATOR_LOOP_PERIOD = 200;

const BALL_RADIUS = 10;

type View = Page & {
    theme: Theme,
    layout: Layout,
};

const initView = (): View => {
    // The colours of theme.css, read once.
    const theme = readTheme();
    const layout = readLayout();
    const view = { ...renderPage(document.body), theme, layout };
    // One canvas pixel per art pixel; CSS scales the canvas up to the board.
    const boardArt = artSize(layout.board);
    view.canvas.width = boardArt.width;
    view.canvas.height = boardArt.height;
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
        const starfield = new Starfield(this.boardDimensions.height);
        this.renderer = new Renderer(this.canvas, starfield, this.sprites);
        this.renderer.draw();
        window.setInterval(() => starfield.move(), GAME_LOOP_PERIOD);

        this.view.menu.addEventListener(MENU_START_EVENT, () => this.startClick());
        this.view.menu.addEventListener(MENU_ABOUT_EVENT, (event) => {
            this.view.about.open((event as CustomEvent<HTMLElement>).detail);
        });
        this.view.controls.addEventListener(CONTROLS_STEER_EVENT, (event) => {
            if (this.game && !this.paused) {
                this.steer((event as CustomEvent<SteerDirection>).detail, this.game);
            }
        });
        this.view.controls.addEventListener(CONTROLS_PAUSE_EVENT, () => this.pause());
        this.view.pause.addEventListener(PAUSE_RESUME_EVENT, () => this.resume());
        this.view.pause.addEventListener(PAUSE_QUIT_EVENT, () => this.quit());
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            }
        });

        this.view.welcome.addEventListener(WELCOME_DONE_EVENT, () => this.view.menu.slideIn());
        this.view.welcome.addEventListener(WELCOME_SKIPPED_EVENT, () => this.view.menu.showButtons());
        this.view.welcome.play(this.view.board.getBoundingClientRect().width);
    }

    startClick(): void {
        this.view.menu.hide();
        this.mouseCursor.startAutoHide();

        this.view.canvas.focus();

        const objectGenerator = new ObjectGenerator(GAME_CONFIG.spawning, new PlatformGenerator(this.boardDimensions));
        const ball = new Ball({
            position: { x: Math.floor(this.boardDimensions.width / 2), y: 3 * BALL_RADIUS },
            radius: BALL_RADIUS,
        });
        const edges = new BoardEdges(this.boardDimensions);
        const spikes = new SpikeTrap(this.boardDimensions);
        const game = new Game({ ball, edges, spikes, objectGenerator, lives: GAME_CONFIG.lives, respawn: GAME_CONFIG.respawn });

        window.onkeydown = (e) => {
            if (e.key === PAUSE_KEY) {
                this.togglePause();
            } else if (!this.paused) {
                this.keyDown(e.keyCode, game);
            }
        };
        window.onkeyup = () => this.keyUp(game);

        game.gameStatsChanged = (gs) => this.updateGameStats(gs);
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
        this.view.menu.showGameOver(gameStats.score);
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

type GameParts = {
    ball: Ball,
    edges: BoardEdges,
    spikes: SpikeTrap,
    objectGenerator: ObjectGenerator,
    lives: LivesConfig,
    respawn: RespawnConfig,
};

class Game implements GameState, ItemTarget {
    ball: Ball;
    edges: BoardEdges;
    spikes: SpikeTrap;
    objectGenerator: ObjectGenerator;
    livesConfig: LivesConfig;
    passThroughTicks: number;
    platforms: BasicPlatform[] = [];
    items: Item[] = [];
    gameStats = new GameStats(0, 0);
    running = false;
    gameStatsChanged: (gameStats: GameStats) => void = () => {};

    constructor({ ball, edges, spikes, objectGenerator, lives, respawn }: GameParts) {
        this.ball = ball;
        this.edges = edges;
        this.spikes = spikes;
        this.livesConfig = lives;
        this.passThroughTicks = Math.ceil(respawn.passThroughMs / GAME_LOOP_PERIOD);
        this.objectGenerator = objectGenerator;
        this.objectGenerator.platformGenerated = (p) => this.onPlatformGenerated(p);
        this.objectGenerator.itemGenerated = (item) => this.onItemGenerated(item);
    }

    elements(): BoardElement[] {
        return [this.ball, ...this.platforms, ...this.items];
    }

    onGeneratorLoopTick(): void {
        this.objectGenerator.tick();
    }

    onGameLoopTick(): void {
        for (const platform of this.platforms) {
            platform.move();
        }
        const ballYOriginal = this.ball.position.y;
        const livesBefore = this.gameStats.lives;
        this.ball.passThrough.tick(this.ball.getCollisionZone(), this.platforms);
        const platforms: BasicPlatform[] = this.ball.passThrough.active ? [] : this.platforms;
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

    onPlatformGenerated(platform: BasicPlatform): void {
        platform.overTop = (p) => this.onPlatformOverTop(p);
        this.platforms.push(platform);
    }

    onPlatformOverTop(platform: BasicPlatform): void {
        platform.overTop = () => {};
        this.platforms = this.platforms.filter(p => p !== platform);
        this.items = this.items.filter(item => item.carrier !== platform);
    }

    onItemGenerated(item: Item): void {
        item.pickedUp = (picked) => this.onItemPickedUp(picked);
        this.items.push(item);
    }

    onItemPickedUp(item: Item): void {
        this.items = this.items.filter(other => other !== item);
        item.applyTo(this);
    }

    gainLife(): void {
        this.gameStats.lives = Math.min(this.livesConfig.max, this.gameStats.lives + 1);
        this.gameStatsChanged(this.gameStats);
    }

    gameStarted(gameOverHandler: () => void): void {
        this.gameStats.lives = this.livesConfig.start;
        this.running = true;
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
        this.gameStatsChanged(this.gameStats);
    }
}

class GameStats {
    lives: number;
    score: number;

    constructor(lives: number, score: number) {
        this.lives = lives;
        this.score = score;
    }
}

new Application(initView());
