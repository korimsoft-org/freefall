import type { Starfield } from '../starfield/starfield';
import type { Sprites } from './sprites';
import type { BallShape, BoardElement, BoardVisitor, LifeShape, PlatformShape } from './board-visitor';
import { contextOf } from '../canvas/canvas';

export type GameState = {
    elements(): BoardElement[],
};

// The canvas has one pixel per art pixel; CSS scales it up without blurring it (image-rendering: pixelated).
export class Renderer implements BoardVisitor {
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

    visitLife(life: LifeShape): void {
        this.sprites.life.draw(this.ctx, life);
    }
}
