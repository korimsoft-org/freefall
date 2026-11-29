import { Ball } from '../ball/ball';
import { PlatformGenerator } from '../platform/platform';
import { BAND_COUNT, Theme } from '../theme/theme';
import { createSprites, Sprites } from '../sprites/sprites';

export type Size = {
    width: number,
    height: number,
};

export type Platform = PlatformGenerator['lastPlatform'];

export type FakeContext = {
    drawImage: jest.Mock,
    fillRect: jest.Mock,
    fillStyle: unknown,
    imageSmoothingEnabled: boolean,
    // Every fillRect with the fillStyle it was painted in.
    filled: { x: number, y: number, w: number, h: number, color: unknown }[],
};

export function givenABall(ball: { x: number, y: number, radius: number, board: Size }): Ball {
    return new Ball(ball.x, ball.y, ball.radius, ball.board);
}

// Platform is not exported yet, so this takes the motionless placeholder platform
// that a new generator holds. The TypeScript migration exports Platform and
// replaces this with `new Platform(x, y, speed)`.
export function givenAPlatform(platform: { x: number, y: number, speed: number }): Platform {
    const placeholder = new PlatformGenerator({ width: 0, height: 0 }).lastPlatform;
    placeholder.x = platform.x;
    placeholder.y = platform.y;
    placeholder.speed = platform.speed;
    return placeholder;
}

export function givenAFakeContext(): FakeContext {
    const ctx: FakeContext = {
        drawImage: jest.fn(),
        fillRect: jest.fn((x: number, y: number, w: number, h: number) => {
            ctx.filled.push({ x, y, w, h, color: ctx.fillStyle });
        }),
        fillStyle: undefined,
        imageSmoothingEnabled: true,
        filled: [],
    };
    return ctx;
}

// jsdom has no 2D context, so every canvas the code makes for itself (the sprites, the page's backdrop)
// gets a fake one, the same one each time it asks.
export function givenCanvasContexts(): Map<HTMLCanvasElement, FakeContext> {
    const contexts = new Map<HTMLCanvasElement, FakeContext>();
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
        const ctx = contexts.get(this) ?? givenAFakeContext();
        contexts.set(this, ctx);
        return ctx as unknown as CanvasRenderingContext2D;
    } as unknown as HTMLCanvasElement['getContext']);
    return contexts;
}

// jsdom does not load theme.css, so the root gets test colours that are easy to tell apart.
export function givenTheme(): Theme {
    const theme: Theme = {
        bands: Array.from({ length: BAND_COUNT }, (_, i) => `#00000${i}`),
        boardShade: 'rgba(0, 0, 0, 0.1)',
        ball: { highlight: '#ba1101', light: '#ba1102', mid: '#ba1103', shadow: '#ba1104', rimLit: '#ba1105', rimDark: '#ba1106' },
        platform: { face: '#91a701', top: '#91a702', shadow: '#91a703', glint: '#91a704' },
        star: { far: '#57a201', near: '#57a202', bright: '#57a203', glow: '#57a204' },
    };
    const variables: Record<string, string> = {
        'board-shade': theme.boardShade,
        'ball-highlight': theme.ball.highlight,
        'ball-light': theme.ball.light,
        'ball-mid': theme.ball.mid,
        'ball-shadow': theme.ball.shadow,
        'ball-rim-lit': theme.ball.rimLit,
        'ball-rim-dark': theme.ball.rimDark,
        'platform-face': theme.platform.face,
        'platform-top': theme.platform.top,
        'platform-shadow': theme.platform.shadow,
        'platform-glint': theme.platform.glint,
        'star-far': theme.star.far,
        'star-near': theme.star.near,
        'star-bright': theme.star.bright,
        'star-glow': theme.star.glow,
    };
    theme.bands.forEach((band, i) => { variables[`band-${i}`] = band; });
    for (const [name, value] of Object.entries(variables)) {
        document.documentElement.style.setProperty(`--color-${name}`, value);
    }
    return theme;
}

export function givenSprites(): Sprites {
    givenCanvasContexts();
    return createSprites(givenTheme());
}

// jsdom has neither layout nor a 2D context, so the canvas gets the size a browser
// would lay it out at and a context that records the drawing calls.
export function givenACanvasDrawingInto(
    ctx: FakeContext,
    layoutSize: Size,
    canvas: HTMLCanvasElement = document.createElement('canvas'),
): HTMLCanvasElement {
    Object.defineProperty(canvas, 'offsetWidth', { value: layoutSize.width });
    Object.defineProperty(canvas, 'offsetHeight', { value: layoutSize.height });
    jest.spyOn(canvas, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
    return canvas;
}

// Where in board units an image was drawn: its art-pixel spot times 2.
export function drawnAt(ctx: FakeContext, image: HTMLCanvasElement): { x: number, y: number }[] {
    return ctx.drawImage.mock.calls
        .filter(([drawn]) => drawn === image)
        .map(([, x, y]) => ({ x: x * 2, y: y * 2 }));
}

// Math.random gives these numbers in order and then keeps giving the last one.
export function givenRandomNumbers(...numbers: number[]): void {
    const random = jest.spyOn(Math, 'random');
    for (const number of numbers) {
        random.mockReturnValueOnce(number);
    }
    random.mockReturnValue(numbers[numbers.length - 1]);
}

export function givenGameMarkup(): string {
    return `
        <canvas id="backdrop"></canvas>
        <div class="center">
            <div class="game">
                <div class="board" id="board">
                    <canvas id="canvas" tabindex="0"></canvas>
                    <game-hud id="hud"></game-hud>
                    <game-menu id="menu"></game-menu>
                </div>
            </div>
        </div>
        <game-controls id="controls"></game-controls>
        <game-welcome id="welcome"><img class="welcome-logo" src="./resources/images/logo.svg" alt="Freefall"></game-welcome>`;
}
