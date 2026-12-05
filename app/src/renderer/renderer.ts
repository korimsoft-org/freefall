import type { Starfield } from '../starfield/starfield';
import type { Sprites } from './sprites';
import type { BallShape, BoardElement, BoardVisitor, GlassPlatformShape, GlassShardsShape, LifeShape, PlatformShape } from './board-visitor';
import { contextOf } from '../canvas/canvas';

export type GameState = {
    elements(): BoardElement[],
};

// The canvas has a whole number of pixels per art pixel, which board-fit.ts sets; CSS scales it to the board.
export class Renderer implements BoardVisitor {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    starfield: Starfield;
    sprites: Sprites;
    gameState?: GameState;

    constructor(canvas: HTMLCanvasElement, starfield: Starfield, sprites: Sprites) {
        this.canvas = canvas;
        this.ctx = contextOf(canvas);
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
        // Resizing the canvas resets its context, so the scale and the smoothing are set again for every frame.
        const canvasScale: number = this.canvas.width / this.sprites.backdrop.width;
        this.ctx.setTransform(canvasScale, 0, 0, canvasScale, 0, 0);
        this.ctx.imageSmoothingEnabled = false;
        this.ctx.drawImage(this.sprites.backdrop, 0, 0);
        this.sprites.starLayers.draw(this.ctx, this.starfield);

        if (this.gameState) {
            for (const element of this.gameState.elements()) {
                element.accept(this);
            }
        }

        window.requestAnimationFrame(this.draw);
    };

    visitBall(ball: BallShape): void {
        this.sprites.ball.draw(this.ctx, ball);
    }

    visitPlatform(platform: PlatformShape): void {
        this.sprites.platform.draw(this.ctx, platform);
    }

    visitGlassPlatform(platform: GlassPlatformShape): void {
        this.sprites.glassPlatform.draw(this.ctx, platform);
    }

    visitGlassShards(shards: GlassShardsShape): void {
        this.sprites.glassShards.draw(this.ctx, shards);
    }

    visitLife(life: LifeShape): void {
        this.sprites.life.draw(this.ctx, life);
    }
}
