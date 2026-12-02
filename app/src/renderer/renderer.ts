import type { Ball } from '../ball/ball';
import type { Platform } from '../platform/platform';
import type { Starfield } from '../starfield/starfield';
import type { Sprites } from '../sprites/sprites';
import { ART_PIXEL } from '../pixel-art/pixel-art';
import { contextOf } from '../canvas/canvas';

export type GameState = {
    ball: Ball,
    platforms: Platform[],
};

// The canvas has one pixel per art pixel; CSS scales it up without blurring it (image-rendering: pixelated).
export class Renderer {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    starfield: Starfield;
    sprites: Sprites;
    gameState?: GameState;

    constructor(canvas: HTMLCanvasElement, starfield: Starfield, sprites: Sprites) {
        this.canvas = canvas;
        this.ctx = contextOf(canvas);
        this.ctx.imageSmoothingEnabled = false;
        this.starfield = starfield;
        this.sprites = sprites;
    }

    show(gameState: GameState): void {
        this.gameState = gameState;
    }

    clear(): void {
        this.gameState = undefined;
    }

    // An arrow function, so that requestAnimationFrame calls it with this bound.
    // The backdrop covers the whole canvas, so nothing needs clearing first.
    draw = (): void => {
        const [farStars, nearStars] = this.sprites.starLayers;
        this.ctx.drawImage(this.sprites.backdrop, 0, 0);
        this.drawStarLayer(farStars, this.starfield.far);
        this.drawStarLayer(nearStars, this.starfield.near);

        if (this.gameState) {
            this.gameState.ball.render(this);
            for (const platform of this.gameState.platforms) {
                platform.render(this);
            }
        }

        window.requestAnimationFrame(this.draw);
    };

    drawBall(ball: Ball): void {
        this.ctx.drawImage(this.sprites.ball, artPixels(ball.position.x - ball.radius), artPixels(ball.position.y - ball.radius));
    }

    drawPlatform(platform: Platform): void {
        this.ctx.drawImage(this.sprites.platform, artPixels(platform.position.x), artPixels(platform.position.y));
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
