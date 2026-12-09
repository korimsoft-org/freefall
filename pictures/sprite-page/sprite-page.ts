import type {Size} from '../../app/src/geometry/geometry';
import {createSprites, type Sprites} from '../../app/src/renderer/sprites';
import type {Theme} from '../../app/src/theme/theme';
import {spriteImages} from './sprite-images';
import {defaultScale, spriteSheet} from './sprite-sheet';
import type {SpritePage, SpriteRequest} from './sprite-request';

function isSpriteName(sprites: Sprites, name: string): name is keyof Sprites {
  return Object.hasOwn(sprites, name);
}

export function spritePage(theme: Theme, board: Size): SpritePage {
  const sprites: Sprites = createSprites(theme, board);
  return {
    names: (): string[] => Object.keys(sprites),
    pngDataUrl: ({name, text, scale}: SpriteRequest): string => {
      if (!isSpriteName(sprites, name)) {
        throw new Error(`No sprite is named ${name}`);
      }
      const images: HTMLCanvasElement[] = spriteImages(sprites[name], text);
      return spriteSheet(images, {
        scale: scale ?? defaultScale(images, board),
        background: [theme.backgroundBands[0], theme.boardShade],
      }).toDataURL('image/png');
    },
  };
}
