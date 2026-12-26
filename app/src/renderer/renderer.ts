import type {Starfield} from '../starfield/starfield';
import type {Sprites} from './sprites';
import type {
  BallShape,
  BoardElement,
  BoardVisitor,
  DebrisShape,
  FireballShape,
  FloatingTextShape,
  GlassPlatformShape,
  LifeShape,
  Moving,
  MovingDebris,
  MovingWormholeGates,
  PlatformShape,
  WarpGlowShape,
  WormholeShape,
} from './board-visitor';
import {contextOf} from '../canvas/canvas';
import {aVector, getPointBetween} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';

export type GameState = {
  elements(): BoardElement[];
};

// How far each clock is from its last tick towards the next one, from 0 up to 1.
export type ClockSharesBetweenFrames = {
  stars: number;
  game: number;
};

// The canvas has a whole number of pixels per art pixel, which board-fit.ts sets; CSS scales it to the board.
export class Renderer implements BoardVisitor {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  starfield: Starfield;
  sprites: Sprites;
  gameState?: GameState;
  private gameShare = 0;

  constructor(
    canvas: HTMLCanvasElement,
    starfield: Starfield,
    sprites: Sprites,
  ) {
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
    this.sprites.starLayers.draw(
      this.ctx,
      this.starfield.adjustedToFrameTime(shares.stars),
    );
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
      {
        position: this.onItsWay(ball),
        radius: ball.radius,
        passThrough: ball.passThrough,
        fire: ball.fire,
        fast: ball.fast,
      },
      aVector(ball.previousPosition, ball.position),
    );
  }

  visitPlatform(platform: PlatformShape & Moving): void {
    this.sprites.platform.draw(this.ctx, {position: this.onItsWay(platform)});
  }

  visitGlassPlatform(platform: GlassPlatformShape & Moving): void {
    this.sprites.glassPlatform.draw(this.ctx, {
      position: this.onItsWay(platform),
      crackStage: platform.crackStage,
    });
  }

  visitStickyPlatform(platform: PlatformShape & Moving): void {
    this.sprites.stickyPlatform.draw(this.ctx, {
      position: this.onItsWay(platform),
    });
  }

  visitIcePlatform(platform: PlatformShape & Moving): void {
    this.sprites.icePlatform.draw(this.ctx, {
      position: this.onItsWay(platform),
    });
  }

  visitGlassShards(shards: MovingDebris): void {
    this.sprites.glassShards.draw(this.ctx, this.debrisOnItsWay(shards));
  }

  visitLife(life: LifeShape & Moving): void {
    this.sprites.life.draw(this.ctx, {position: this.onItsWay(life)});
  }

  visitFireball(fireball: FireballShape & Moving): void {
    this.sprites.fireball.draw(this.ctx, {position: this.onItsWay(fireball)});
  }

  visitWormhole(wormhole: WormholeShape & Moving): void {
    this.sprites.wormhole.draw(this.ctx, {position: this.onItsWay(wormhole)});
  }

  visitExplosion(explosion: MovingDebris): void {
    this.sprites.explosion.draw(this.ctx, this.debrisOnItsWay(explosion));
  }

  visitWarpGlow(glow: WarpGlowShape & Moving): void {
    this.sprites.warpGlow.draw(this.ctx, {
      position: this.onItsWay(glow),
      size: glow.size,
      alpha: glow.alpha,
    });
  }

  visitWormholeGates(gates: MovingWormholeGates): void {
    this.sprites.wormholeGates.draw(this.ctx, {
      age: gates.age,
      particles: gates.particles.map(particle => ({
        position: this.onItsWay(particle),
        variant: particle.variant,
        alpha: particle.alpha,
      })),
    });
  }

  visitFloatingText(text: FloatingTextShape & Moving): void {
    this.sprites.floatingText.draw(this.ctx, {
      position: this.onItsWay(text),
      text: text.text,
      alpha: text.alpha,
    });
  }

  private onItsWay(moving: Moving): Point {
    return getPointBetween(
      moving.previousPosition,
      moving.position,
      this.gameShare,
    );
  }

  private debrisOnItsWay(debris: MovingDebris): DebrisShape {
    return {
      pieces: debris.pieces.map(piece => ({
        position: this.onItsWay(piece),
        variant: piece.variant,
      })),
      alpha: debris.alpha,
    };
  }
}
