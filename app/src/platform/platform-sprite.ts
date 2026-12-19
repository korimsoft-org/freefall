import type {Point} from 'korimsoft-korimath';
import {BoardSprite} from '../pixel-art/board-sprite';
import {dissolveFrames, dissolveStep} from '../pixel-art/dissolve';
import {drawImageAt} from '../pixel-art/art-pixels';
import {shareOffTheTop} from './off-the-top';

export class PlatformSprite extends BoardSprite {
  private readonly dissolving: HTMLCanvasElement[];

  constructor(canvas: HTMLCanvasElement) {
    super(canvas);
    this.dissolving = dissolveFrames(canvas);
  }

  draw(ctx: CanvasRenderingContext2D, platform: {position: Point}): void {
    const step: number = dissolveStep(
      shareOffTheTop(platform.position.y, this.canvas.height),
    );
    drawImageAt(ctx, this.dissolving[step], platform.position);
  }
}
