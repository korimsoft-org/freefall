import type { Starfield } from '../starfield/starfield';
import type { Sprites } from './sprites';
import type { BallShape, BoardElement, BoardVisitor, FireballShape, FloatingTextShape, GlassPlatformShape, LifeShape, Moving, MovingExplosion, MovingGlassShards, PlatformShape } from './board-visitor';
import { contextOf } from '../canvas/canvas';
import { getPointBetween } from '../geometry/between';
import type { Point } from '../geometry/geometry';

export type GameState = {
    elements(): BoardElement[],
};

// How far each clock is from its last tick towards the next one, from 0 up to 1.
export type ClockSharesBetweenFrames = {
    stars: number,
    game: number,
};

// The canvas has a whole number of pixels per art pixel, which board-fit.ts sets; CSS scales it to the board.
export class Renderer implements BoardVisitor {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    starfield: Starfield;
    sprites: Sprites;
    gameState?: GameState;
    private gameShare = 0;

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

    // The backdrop covers the whole canvas, so nothing needs clearing first.
    draw(shares: ClockSharesBetweenFrames): void {
        // Resizing the canvas resets its context, so the scale and the smoothing are set again for every frame.
        const canvasScale: number = this.canvas.width / this.sprites.backdrop.width;
        this.ctx.setTransform(canvasScale, 0, 0, canvasScale, 0, 0);
        this.ctx.imageSmoothingEnabled = false;
        this.ctx.drawImage(this.sprites.backdrop, 0, 0);
        this.sprites.starLayers.draw(this.ctx, this.starfield.adjustedToFrameTime(shares.stars));
        this.gameShare = shares.game;

        if (this.gameState) {
            for (const element of this.gameState.elements()) {
                element.accept(this);
            }
        }
    }

    visitBall(ball: BallShape & Moving): void {
        this.sprites.ball.draw(
            this.ctx,
            { position: this.onItsWay(ball), radius: ball.radius, passThrough: ball.passThrough, fire: ball.fire },
            { x: ball.position.x - ball.previousPosition.x, y: ball.position.y - ball.previousPosition.y },
        );
    }

    visitPlatform(platform: PlatformShape & Moving): void {
        this.sprites.platform.draw(this.ctx, { position: this.onItsWay(platform) });
    }

    visitGlassPlatform(platform: GlassPlatformShape & Moving): void {
        this.sprites.glassPlatform.draw(this.ctx, { position: this.onItsWay(platform), crackStage: platform.crackStage });
    }

    visitStickyPlatform(platform: PlatformShape & Moving): void {
        this.sprites.stickyPlatform.draw(this.ctx, { position: this.onItsWay(platform) });
    }

    visitGlassShards(shards: MovingGlassShards): void {
        this.sprites.glassShards.draw(this.ctx, {
            pieces: shards.pieces.map(piece => ({ position: this.onItsWay(piece), variant: piece.variant })),
            alpha: shards.alpha,
        });
    }

    visitLife(life: LifeShape & Moving): void {
        this.sprites.life.draw(this.ctx, { position: this.onItsWay(life) });
    }

    visitFireball(fireball: FireballShape & Moving): void {
        this.sprites.fireball.draw(this.ctx, { position: this.onItsWay(fireball) });
    }

    visitExplosion(explosion: MovingExplosion): void {
        this.sprites.explosion.draw(this.ctx, {
            chunks: explosion.chunks.map(chunk => ({ position: this.onItsWay(chunk), variant: chunk.variant })),
            alpha: explosion.alpha,
        });
    }

    visitFloatingText(text: FloatingTextShape & Moving): void {
        this.sprites.floatingText.draw(this.ctx, { position: this.onItsWay(text), text: text.text, alpha: text.alpha });
    }

    private onItsWay(moving: Moving): Point {
        return getPointBetween(moving.previousPosition, moving.position, this.gameShare);
    }
}
