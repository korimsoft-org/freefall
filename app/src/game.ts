import { Ball, Size } from './ball/ball';
import { Renderer } from './renderer/renderer';
import { Platform, PlatformGenerator } from './platform/platform';
import { GameHud } from './hud/hud';
import { GameMenu, MENU_ABOUT_EVENT, MENU_START_EVENT } from './menu/menu';
import { GameAbout } from './about/about';
import { CONTROLS_STEER_EVENT, GameControls, SteerDirection } from './controls/controls';
import { keepBoardFitted } from './board-fit/board-fit';
import { GameWelcome } from './welcome/welcome';
import { readTheme, Theme } from './theme/theme';
import { Layout, readLayout } from './layout/layout';
import { createSprites, Sprites } from './sprites/sprites';
import { Starfield } from './starfield/starfield';
import { ART_PIXEL } from './pixel-art/pixel-art';

const KEY_LEFT = 37;
const KEY_RIGHT = 39;

const GAME_LOOP_PERIOD = 20;
const GENERATOR_LOOP_PERIOD = 200;

const BALL_RADIUS = 10;

type View = {
    board: HTMLElement,
    canvas: HTMLCanvasElement,
    backdrop: HTMLCanvasElement,
    theme: Theme,
    layout: Layout,
    hud: GameHud,
    menu: GameMenu,
    about: GameAbout,
    controls: GameControls,
    welcome: GameWelcome,
};

function elementById<T extends HTMLElement>(id: string, type: new () => T): T {
    const element = document.getElementById(id);
    if (!(element instanceof type)) {
        throw new Error(`The page has no ${type.name} with id "${id}"`);
    }
    return element;
}

const initView = (): View => {
    // The colours of theme.css, read once.
    const theme = readTheme();
    const layout = readLayout();
    const view = {
        board: elementById('board', HTMLElement),
        canvas: elementById('canvas', HTMLCanvasElement),
        backdrop: elementById('backdrop', HTMLCanvasElement),
        theme,
        layout,
        hud: elementById('hud', GameHud),
        menu: elementById('menu', GameMenu),
        about: elementById('about', GameAbout),
        controls: elementById('controls', GameControls),
        welcome: elementById('welcome', GameWelcome),
    };
    // One canvas pixel per art pixel; CSS scales the canvas up to the board.
    view.canvas.width = layout.board.width / ART_PIXEL;
    view.canvas.height = layout.board.height / ART_PIXEL;
    view.hud.useTheme(theme, layout.lifeBall);
    keepBoardFitted(view, theme, layout);
    return view;
};

class Application {
    view: View;
    canvas: HTMLCanvasElement;
    boardDimensions: Size;
    platformGenerator: PlatformGenerator;
    sprites: Sprites;
    renderer?: Renderer;
    game?: Game;
    gameLoop?: number;
    platformGeneratorLoop?: number;

    constructor(view: View) {
        this.view = view;
        this.canvas = view.canvas;
        this.boardDimensions = view.layout.board;

        this.platformGenerator = new PlatformGenerator(this.boardDimensions);
        // Drawn once for every game, so a frame only copies images.
        this.sprites = createSprites(view.theme, view.layout.board);

        this.view.menu.addEventListener(MENU_START_EVENT, () => this.startClick());
        this.view.menu.addEventListener(MENU_ABOUT_EVENT, (event) => {
            this.view.about.open((event as CustomEvent<HTMLElement>).detail);
        });
        this.view.controls.addEventListener(CONTROLS_STEER_EVENT, (event) => {
            if (this.game) {
                this.steer((event as CustomEvent<SteerDirection>).detail, this.game);
            }
        });

        // The welcome screen lies over the whole page and takes every click until it has faded out.
        this.view.welcome.play(this.view.board.getBoundingClientRect().width);
    }

    startClick(): void {
        this.view.menu.hide();

        this.view.canvas.focus();

        const platformGenerator = new PlatformGenerator(this.boardDimensions);
        const ball = new Ball(Math.floor(this.boardDimensions.width / 2), 3 * BALL_RADIUS, BALL_RADIUS, this.boardDimensions);
        const game = new Game(ball, this.boardDimensions, platformGenerator);
        const renderer = new Renderer(this.canvas, game, this.sprites);

        window.onkeydown = (e) => this.keyDown(e.keyCode, game);
        window.onkeyup = () => this.keyUp(game);

        game.gameStatsChanged = (gs) => this.updateGameStats(gs);
        game.gameStarted(() => this.gameOver(game.gameStats));

        this.game = game;
        this.renderer = renderer;
        renderer.draw();
        this.gameLoop = window.setInterval(() => game.onGameLoopTick(), GAME_LOOP_PERIOD);
        this.platformGeneratorLoop = window.setInterval(() => game.onGeneratorLoopTick(), GENERATOR_LOOP_PERIOD);
    }

    gameOver(gameStats: GameStats): void {
        clearInterval(this.gameLoop);
        clearInterval(this.platformGeneratorLoop);
        this.renderer?.stop();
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

class Game {
    ball: Ball;
    boardDimensions: Size;
    platformGenerator: PlatformGenerator;
    platforms: Platform[] = [];
    starfield: Starfield;
    gameStats = new GameStats(0, 0);
    running = false;
    gameStatsChanged: (gameStats: GameStats) => void = () => {};

    constructor(ball: Ball, boardDimensions: Size, platformGenerator: PlatformGenerator) {
        this.ball = ball;
        this.boardDimensions = boardDimensions;
        this.platformGenerator = platformGenerator;
        this.starfield = new Starfield(boardDimensions.height);
        this.platformGenerator.platformGenerated = (p) => this.onPlatformGenerated(p);
    }

    onGeneratorLoopTick(): void {
        this.platformGenerator.randomPlatform();
    }

    onGameLoopTick(): void {
        this.starfield.move();
        for (const platform of this.platforms) {
            platform.move();
        }
        const ballYOriginal = this.ball.y;
        const livesBefore = this.gameStats.lives;
        this.ball.move(this.platforms);
        const scoreDiff = this.ball.y - ballYOriginal;
        // Losing a life at the top puts the ball back lower, which is no fall to score.
        const lifeLost = this.gameStats.lives < livesBefore;
        if (scoreDiff > 0 && !lifeLost) {
            this.gameStats.score += scoreDiff;
            this.gameStatsChanged(this.gameStats);
        }
    }

    onPlatformGenerated(platform: Platform): void {
        platform.overTop = (p) => this.onPlatformOverTop(p);
        this.platforms.push(platform);
    }

    onPlatformOverTop(platform: Platform): void {
        platform.overTop = () => {};
        this.platforms = this.platforms.filter(p => p !== platform);
    }

    gameStarted(gameOverHandler: () => void): void {
        this.gameStats.lives = 3;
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
