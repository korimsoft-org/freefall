import type { Ball } from '../ball/ball';
import type { Platform } from '../platform/platform';
import type { Starfield } from '../starfield/starfield';
import type { Sprites } from '../sprites/sprites';
import { ART_PIXEL } from '../pixel-art/pixel-art';
import { contextOf } from '../canvas/canvas';

export type GameState = {
    ball: Ball,
    platforms: Platform[],
    starfield: Starfield,
};

// The canvas has one pixel per art pixel; CSS scales it up without blurring it (image-rendering: pixelated).
export class Renderer {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    gameState: GameState;
    sprites: Sprites;
    frameRequest = 0;

    constructor(canvas: HTMLCanvasElement, gameState: GameState, sprites: Sprites) {
        this.canvas = canvas;
        this.ctx = contextOf(canvas);
        this.ctx.imageSmoothingEnabled = false;
        this.gameState = gameState;
        this.sprites = sprites;
    }

    // An arrow function, so that requestAnimationFrame calls it with this bound.
    // The backdrop covers the whole canvas, so nothing needs clearing first.
    draw = (): void => {
        const { starfield } = this.gameState;
        const [farStars, nearStars] = this.sprites.starLayers;
        this.ctx.drawImage(this.sprites.backdrop, 0, 0);
        this.drawStarLayer(farStars, starfield.far);
        this.drawStarLayer(nearStars, starfield.near);
        this.gameState.ball.render(this);

        for (const platform of this.gameState.platforms) {
            platform.render(this);
        }

        this.frameRequest = window.requestAnimationFrame(this.draw);
    };

    stop(): void {
        window.cancelAnimationFrame(this.frameRequest);
    }

    drawBall(ball: Ball): void {
        this.ctx.drawImage(this.sprites.ball, artPixels(ball.x - ball.radius), artPixels(ball.y - ball.radius));
    }

    drawPlatform(platform: Platform): void {
        this.ctx.drawImage(this.sprites.platform, artPixels(platform.x), artPixels(platform.y));
    }

    // Twice, one copy right below the other, so the layer scrolls up without a gap.
    private drawStarLayer(layer: HTMLCanvasElement, offset: number): void {
        const y = artPixels(offset);
        this.ctx.drawImage(layer, 0, y);
        this.ctx.drawImage(layer, 0, y + layer.height);
    }
}

function artPixels(units: number): number {
    return Math.round(units / ART_PIXEL);
}
